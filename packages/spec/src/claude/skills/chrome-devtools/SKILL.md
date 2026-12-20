---
name: cf:chrome-devtools
description: Automate browsers with Puppeteer CLI scripts and persistent sessions. Use for screenshots, performance analysis, network monitoring, web scraping, form automation, JavaScript debugging.
license: Apache-2.0
user-invocable: true
when_to_use: "Invoke to inspect, debug, or profile a page via Chrome DevTools."
category: dev-tools
keywords: [devtools, chrome, debug, profiling]
argument-hint: "[url or task]"
metadata:
  author: haposoft
  version: "1.1.0"
---
# Chrome DevTools Agent Skill

Browser automation via Puppeteer scripts with persistent sessions. All scripts output JSON.

## Start a test session

Set `SKILL_DIR` to the absolute path of the `scripts` directory beside this
file. Prefer the project installation. From the skill directory, run:

```bash
SKILL_DIR="$(pwd)/scripts"
npm install --prefix "$SKILL_DIR"  # first use only
node "$SKILL_DIR/navigate.js" --url https://example.com
node "$SKILL_DIR/aria-snapshot.js"
node "$SKILL_DIR/screenshot.js" --output ./page.png
```

On Linux/WSL see [installation and script options](./scripts/README.md) for
system libraries. Use an authorized test account and a dedicated test browser.
Keep session files, console output, network traces and screenshots private.
Redact secrets before sharing evidence.

## Choosing Your Approach

| Scenario | Approach |
|----------|----------|
| **Source-available sites** | Read source code first, write selectors directly |
| **Unknown layouts** | Use `aria-snapshot.js` for semantic discovery |
| **Visual inspection** | Take screenshots to verify rendering |
| **Debug issues** | Collect console logs, analyze with session storage |
| **Accessibility audit** | Use ARIA snapshot for semantic structure analysis |

## Automation Browsing Running Mode

Browser visibility is resolved automatically by `resolveHeadless()` in `lib/browser.js`:

| Environment | Default | Why |
|-------------|---------|-----|
| **macOS / Windows** | **Headed** (visible) | Better debugging, OAuth login support |
| **Linux / WSL** | **Headless** | Servers typically have no display |
| **CI** (`CI`, `GITHUB_ACTIONS`, `GITLAB_CI`, `JENKINS_URL` env vars) | **Headless** | No display available |

Override automatic launches with `--headless true` or `--headless false`.
The explicit `connect-chrome.js --launch` command opens a visible window.

Run ordinary scripts one at a time. They share the first tab of the browser
recorded in `.browser-session.json`.

For an unknown layout, read the snapshot, select a current ref such as
`[ref=e5]`, then run `node "$SKILL_DIR/select-ref.js" --ref e5 --action click`.
Verify the result with a new snapshot or screenshot. Refresh refs after DOM
changes. Report the actual output paths.

Use HTTP for local HTML so modules and fetch work. Run the project's dev
server, or serve the intended directory with
`python3 -m http.server 3000 --bind 127.0.0.1 --directory ./dist`.
Check the owner of a busy port. Stop only servers you started.

## Session and profile safety

Regular scripts reuse the first tab of their saved session. End your own
session with `node "$SKILL_DIR/navigate.js" --url about:blank --close true`.
Closing a browser does not erase saved authentication files.

Chrome 136+ requires a separate data directory for remote debugging.
`connect-chrome.js --launch` creates a unique temporary test profile with
`--user-data-dir`. Never connect to a personal browser, copy its profile or
export its cookies. [Launch, reconnect and clean up](./references/browser-sessions.md).

## Available Scripts

Run each script as `node "$SKILL_DIR/<script>"`.

| Script | Purpose |
|--------|---------|
| `navigate.js` | Navigate to URLs |
| `screenshot.js` | Capture screenshots (auto-compress >5MB via Sharp) |
| `click.js` | Click elements |
| `fill.js` | Fill form fields |
| `evaluate.js` | Execute JS in page context |
| `snapshot.js` | Extract interactive elements (JSON format) |
| `aria-snapshot.js` | Get ARIA accessibility tree (YAML format with refs) |
| `select-ref.js` | Interact with elements by ref from ARIA snapshot |
| `console.js` | Monitor console messages/errors |
| `network.js` | Track HTTP requests/responses |
| `performance.js` | Measure Core Web Vitals |
| `ws-debug.js` | Debug WebSocket connections (basic) |
| `ws-full-debug.js` | Debug WebSocket with full events/frames |
| `inject-auth.js` | Inject cookies/tokens for authentication |
| `import-cookies.js` | Import cookies from JSON/Netscape file |
| `connect-chrome.js` | Connect to Chrome with remote debugging |

## References

- [Browser setup, isolated Chrome and test sign-in](./references/browser-sessions.md)
- [Snapshots, selectors, screenshots and troubleshooting](./references/browser-inspection.md)
- `./references/cdp-domains.md` - Chrome DevTools Protocol domains
- `./references/puppeteer-reference.md` - Puppeteer API patterns
- `./references/performance-guide.md` - Core Web Vitals optimization
- `./scripts/README.md` - Detailed script options
