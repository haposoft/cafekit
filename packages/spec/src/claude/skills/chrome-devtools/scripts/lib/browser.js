/**
 * Shared browser utilities for Chrome DevTools scripts
 * Supports persistent browser sessions via WebSocket endpoint file
 */
import puppeteer from 'puppeteer';
import { browserSession } from './browser-session.js';
import debug from 'debug';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const log = debug('chrome-devtools:browser');

// Session file stores WebSocket endpoint for browser reuse across processes
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sessionCache = browserSession(path.join(__dirname, '..', '.browser-session.json'), log);
const AUTH_SESSION_FILE = path.join(__dirname, '..', '.auth-session.json');

let browserInstance = null;
let pageInstance = null;

/**
 * Resolve headless mode based on explicit value or OS auto-detection.
 * - Explicit 'true'/'false' or boolean always wins
 * - CI environments (CI, GITHUB_ACTIONS, GITLAB_CI, JENKINS_URL) → headless
 * - Linux → headless (servers/WSL typically have no display)
 * - macOS/Windows → headed for better debugging
 * @param {string|boolean|undefined} value - CLI arg value or boolean
 * @returns {boolean} - true for headless, false for headed
 */
export function resolveHeadless(value) {
  if (value === false || value === 'false') return false;
  if (value === true || value === 'true') return true;

  // Auto-detect: CI → headless
  if (process.env.CI || process.env.GITHUB_ACTIONS || process.env.GITLAB_CI || process.env.JENKINS_URL) {
    log('Auto-detected CI environment → headless');
    return true;
  }

  // Linux → headless (includes WSL, remote servers)
  if (process.platform === 'linux') {
    log('Auto-detected Linux → headless');
    return true;
  }

  // macOS/Windows → headed for debugging
  log(`Auto-detected ${process.platform} → headed`);
  return false;
}

/**
 * Resolve Chrome/Chromium executable path.
 * Fallback chain: CHROME_EXECUTABLE_PATH → PUPPETEER_EXECUTABLE_PATH →
 * OS auto-detect → undefined (puppeteer bundled Chromium).
 * @returns {string|undefined}
 */
export function resolveExecutablePath() {
  // 1. Env-var overrides (CafeKit + Puppeteer conventions)
  for (const key of ['CHROME_EXECUTABLE_PATH', 'PUPPETEER_EXECUTABLE_PATH']) {
    const p = process.env[key];
    if (!p) continue;
    try {
      if (fs.existsSync(p)) { log(`Chrome (${key}): ${p}`); return p; }
      log(`${key} set but not found: ${p}`);
    } catch { /* permission error — skip */ }
  }

  // 2. OS auto-detection
  const candidates = (() => {
    switch (process.platform) {
      case 'darwin':
        return [
          '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
          '/Applications/Chromium.app/Contents/MacOS/Chromium',
        ];
      case 'win32': {
        const pf = process.env.PROGRAMFILES;
        const pf86 = process.env['PROGRAMFILES(X86)'];
        const local = process.env.LOCALAPPDATA;
        return [
          pf && `${pf}\\Google\\Chrome\\Application\\chrome.exe`,
          pf86 && `${pf86}\\Google\\Chrome\\Application\\chrome.exe`,
          local && `${local}\\Google\\Chrome\\Application\\chrome.exe`,
        ].filter(Boolean);
      }
      default: // Linux & others
        return [
          '/usr/bin/google-chrome-stable',
          '/usr/bin/google-chrome',
          '/usr/bin/chromium-browser',
          '/usr/bin/chromium',
          '/snap/bin/chromium',
        ];
    }
  })();

  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) { log(`Chrome auto-detected: ${p}`); return p; }
    } catch { /* skip */ }
  }

  // 3. Bundled Chromium fallback
  log('No system Chrome found, using bundled Chromium');
  return undefined;
}

/**
 * Save auth session (cookies, storage) for persistence
 * @param {Object} authData - Auth data to save
 */
export function saveAuthSession(authData) {
  try {
    const existing = readAuthSession() || {};
    const merged = { ...existing, ...authData, timestamp: Date.now() };
    fs.writeFileSync(AUTH_SESSION_FILE, JSON.stringify(merged, null, 2));
    log('Auth session saved');
  } catch (e) {
    log('Failed to save auth session:', e.message);
  }
}

/**
 * Read auth session from file
 * @returns {Object|null} - Auth session data or null
 */
export function readAuthSession() {
  try {
    if (fs.existsSync(AUTH_SESSION_FILE)) {
      const data = JSON.parse(fs.readFileSync(AUTH_SESSION_FILE, 'utf8'));
      // Auth sessions valid for 24 hours
      if (Date.now() - data.timestamp < 86400000) {
        return data;
      }
    }
  } catch (e) {
    log('Failed to read auth session:', e.message);
  }
  return null;
}

/**
 * Clear auth session file
 */
export function clearAuthSession() {
  try {
    if (fs.existsSync(AUTH_SESSION_FILE)) {
      fs.unlinkSync(AUTH_SESSION_FILE);
      log('Auth session cleared');
    }
  } catch (e) {
    log('Failed to clear auth session:', e.message);
  }
}

/**
 * Apply saved auth session to page
 * @param {Object} page - Puppeteer page instance
 * @param {string} url - Target URL for domain context
 */
export async function applyAuthSession(page, url) {
  const authData = readAuthSession();
  if (!authData) {
    log('No auth session found');
    return false;
  }

  try {
    // Apply cookies
    if (authData.cookies && authData.cookies.length > 0) {
      await page.setCookie(...authData.cookies);
      log(`Applied ${authData.cookies.length} cookies`);
    }

    // Apply localStorage (requires navigation first)
    if (authData.localStorage && Object.keys(authData.localStorage).length > 0) {
      await page.evaluate((data) => {
        Object.entries(data).forEach(([key, value]) => {
          localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
        });
      }, authData.localStorage);
      log('Applied localStorage data');
    }

    // Apply sessionStorage
    if (authData.sessionStorage && Object.keys(authData.sessionStorage).length > 0) {
      await page.evaluate((data) => {
        Object.entries(data).forEach(([key, value]) => {
          sessionStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
        });
      }, authData.sessionStorage);
      log('Applied sessionStorage data');
    }

    // Apply extra headers
    if (authData.headers) {
      await page.setExtraHTTPHeaders(authData.headers);
      log('Applied HTTP headers');
    }

    return true;
  } catch (e) {
    log('Failed to apply auth session:', e.message);
    return false;
  }
}

/**
 * Launch or connect to browser
 * If a session file exists with valid wsEndpoint, connects to existing browser
 * Otherwise launches new browser and saves wsEndpoint for future connections
 */
export async function getBrowser(options = {}) {
  if (options.useDefaultProfile) {
    throw new Error('Use a separate test profile. Chrome 136+ excludes the default profile from remote debugging.');
  }
  // Explicit targets must never be redirected to the cached browser.
  if (options.wsEndpoint || options.browserUrl) {
    log('Connecting to browser via provided endpoint');
    pageInstance = null;
    browserInstance = await puppeteer.connect({
      browserWSEndpoint: options.wsEndpoint,
      browserURL: options.browserUrl
    });
    return browserInstance;
  }

  // If we already have a connected browser in this process, reuse it
  if (browserInstance && browserInstance.isConnected()) {
    log('Reusing existing browser instance from process');
    return browserInstance;
  }

  // Try to connect to existing browser from session file
  const session = options.profile || options.userDataDir ? null : sessionCache.read();
  if (session && session.wsEndpoint) {
    try {
      log('Attempting to connect to existing browser session');
      browserInstance = await puppeteer.connect({
        browserWSEndpoint: session.wsEndpoint
      });
      log('Connected to existing browser');
      return browserInstance;
    } catch (e) {
      log('Failed to connect to existing browser:', e.message);
      sessionCache.clear(session.wsEndpoint);
    }
  }

  const userDataDir = options.userDataDir || options.profile;

  // Resolve Chrome executable — env var or OS auto-detect (fallback: bundled Chromium)
  const executablePath = resolveExecutablePath();

  // Destructure known properties — only pass Puppeteer-valid options to launch()
  const { headless, args: extraArgs, viewport, useDefaultProfile, profile, browserUrl, wsEndpoint: _ws, userDataDir: _udd, ...restOptions } = options;

  // Launch new browser
  const launchOptions = {
    headless: resolveHeadless(headless),
    ...(executablePath && { executablePath }),
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      ...(extraArgs || [])
    ],
    defaultViewport: viewport || {
      width: 1920,
      height: 1080
    },
    ...(userDataDir && { userDataDir }),
    ...restOptions
  };

  log('Launching new browser');
  browserInstance = await puppeteer.launch(launchOptions);

  // Save wsEndpoint for future connections
  const wsEndpoint = browserInstance.wsEndpoint();
  sessionCache.write(wsEndpoint);
  log('Browser launched, session saved');

  return browserInstance;
}

/**
 * Get current page or create new one
 */
export async function getPage(browser) {
  if (pageInstance && !pageInstance.isClosed()) {
    log('Reusing existing page');
    return pageInstance;
  }

  const pages = await browser.pages();
  if (pages.length > 0) {
    pageInstance = pages[0];
  } else {
    pageInstance = await browser.newPage();
  }

  return pageInstance;
}

/**
 * Close browser and clear session
 */
export async function closeBrowser() {
  if (browserInstance) {
    const wsEndpoint = browserInstance.wsEndpoint();
    await browserInstance.close();
    browserInstance = null;
    pageInstance = null;
    sessionCache.clear(wsEndpoint);
    log('Browser closed');
  }
}

/**
 * Disconnect from browser without closing it
 * Use this to keep browser running for future script executions
 */
export async function disconnectBrowser() {
  if (browserInstance) {
    browserInstance.disconnect();
    browserInstance = null;
    pageInstance = null;
    log('Disconnected from browser (browser still running)');
  }
}

/**
 * Parse command line arguments
 */
export function parseArgs(argv, options = {}) {
  const args = {};

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];

    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const nextArg = argv[i + 1];

      if (nextArg && !nextArg.startsWith('--')) {
        args[key] = nextArg;
        i++;
      } else {
        args[key] = true;
      }
    }
  }

  return args;
}

/**
 * Output JSON result
 */
export function outputJSON(data) {
  console.log(JSON.stringify(data, null, 2));
}

/**
 * Output error
 */
export function outputError(error) {
  console.error(JSON.stringify({
    success: false,
    error: error.message,
    stack: error.stack
  }, null, 2));
  process.exit(1);
}
