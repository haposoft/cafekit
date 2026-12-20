#!/usr/bin/env node
/**
 * Launch isolated Chrome or attach to an authorized test browser.
 * node connect-chrome.js --launch --port 9222
 * node connect-chrome.js --browser-url http://127.0.0.1:9222
 */
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { getBrowser, getPage, disconnectBrowser, parseArgs, outputJSON, outputError, resolveExecutablePath } from './lib/browser.js';

async function launchChromeWithDebugging(port) {
  // Chrome 136+ ignores remote debugging on the default profile.
  const profile = mkdtempSync(join(tmpdir(), 'cafekit-chrome-'));
  const chrome = spawn(resolveExecutablePath() || 'google-chrome', [
    `--user-data-dir=${profile}`,
    `--remote-debugging-port=${port}`,
    '--remote-debugging-address=127.0.0.1',
    '--no-first-run',
    '--no-default-browser-check'
  ], { detached: true, stdio: ['ignore', 'ignore', 'pipe'] });

  // Accept only the endpoint advertised by this process. A busy port must
  // never cause a connection to a different browser or its personal tabs.
  const lines = createInterface({ input: chrome.stderr });
  let timer;
  try {
    const wsEndpoint = await new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error('Chrome startup timed out')), 10000);
      lines.on('line', line => {
        const match = line.match(/^DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/devtools\/browser\/\S+)$/);
        if (match && Number(new URL(match[1]).port) === port) resolve(match[1]);
      });
      chrome.once('error', reject);
      chrome.once('exit', () => reject(new Error('Chrome exited before starting DevTools')));
    });
    return { wsEndpoint, profile };
  } catch (error) {
    chrome.kill();
    throw new Error(`${error.message}. Check port ${port} and the test profile at ${profile}`);
  } finally {
    clearTimeout(timer);
    lines.close();
    chrome.stderr.destroy();
    chrome.unref();
  }
}

async function connectChrome() {
  const args = parseArgs(process.argv.slice(2));
  const port = Number(args.port ?? 9222);
  if (args.launch !== undefined && args.launch !== true) throw new Error('Use --launch without a value');
  if (args['browser-url'] === true) throw new Error('--browser-url requires a test endpoint');
  if (args.port === true || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Expected --port between 1 and 65535');
  }
  if (args.launch && args['browser-url']) throw new Error('Choose --launch or --browser-url');
  const browserUrl = args['browser-url'] || `http://127.0.0.1:${port}`;
  const launched = args.launch ? await launchChromeWithDebugging(port) : null;
  try {
    const browser = await getBrowser(launched ? { wsEndpoint: launched.wsEndpoint } : { browserUrl });
    const page = await getPage(browser);
    if (args.url) {
      await page.goto(args.url, {
        waitUntil: args['wait-until'] || 'networkidle2',
        timeout: Number(args.timeout || 30000)
      });
    }
    outputJSON({
      success: true, browserUrl, connected: true,
      url: page.url(), title: await page.title(),
      testProfile: launched?.profile,
      hint: launched
        ? 'Close the test browser before removing its temporary profile.'
        : 'Connected to the specified test browser.'
    });
  } catch (error) {
    if (launched) throw new Error(`${error.message}. Close the test browser and remove ${launched.profile}`);
    throw error;
  } finally {
    await disconnectBrowser();
  }
}

connectChrome().catch(outputError);
