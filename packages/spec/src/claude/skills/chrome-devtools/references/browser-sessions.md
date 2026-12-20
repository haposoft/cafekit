# Browser sessions

Set `SKILL_DIR` to the absolute scripts directory as shown in [Quick start](../SKILL.md).

## Chrome/Chromium Configuration

By default, chrome-devtools bundles Chromium via puppeteer (~300MB download on first install). To use your existing Chrome installation instead:

### Auto-Detection

chrome-devtools auto-detects Chrome at standard OS paths and uses it automatically:

| OS | Checked Paths |
|----|---------------|
| macOS | `/Applications/Google Chrome.app/...`, `/Applications/Chromium.app/...` |
| Windows | `%PROGRAMFILES%\Google\Chrome\...`, `%PROGRAMFILES(X86)%\...`, `%LOCALAPPDATA%\...` |
| Linux | `/usr/bin/google-chrome*`, `/usr/bin/chromium*`, `/snap/bin/chromium` |

### Manual Configuration

To force a specific Chrome installation, export `CHROME_EXECUTABLE_PATH` (or `PUPPETEER_EXECUTABLE_PATH`) in the shell that runs the scripts; they read the environment, not a `.env` file:

```bash
export CHROME_EXECUTABLE_PATH="/path/to/chrome"
```

### Skip Chromium Download

To skip the ~300MB download during `npm install` when Chrome is already available:

```bash
PUPPETEER_SKIP_DOWNLOAD=true npm install --prefix "$SKILL_DIR"
```

If no system Chrome is found, puppeteer's bundled Chromium is used as a fallback.

## Remote debugging

[Chrome 136 and later](https://developer.chrome.com/blog/remote-debugging-port)
ignore remote debugging switches on the default data directory. Use only a
dedicated test profile. Keep the endpoint on loopback and never expose it to
the network. Use an available port for your own test instance.

```bash
node "$SKILL_DIR/connect-chrome.js" --launch --port 9222 --url https://example.com
```

`--launch` starts a separate visible Chrome process. Save the returned
`testProfile` path privately. The script disconnects after the command. Use the
returned endpoint explicitly to reconnect to that test instance.

```bash
node "$SKILL_DIR/connect-chrome.js" --browser-url http://127.0.0.1:9222
```

For manual launch on Linux, create a fresh directory and keep its path for
cleanup. The same flags apply to the Chrome executable on macOS or Windows.

```bash
TEST_PROFILE="$(mktemp -d)"
google-chrome --user-data-dir="$TEST_PROFILE" --remote-debugging-port=9222 --remote-debugging-address=127.0.0.1
```

Close the test browser first, then remove only that run's temporary profile.
Ordinary scripts without an explicit endpoint can reuse a different cached
browser. Check the target before interacting with a page.

## Interactive sign-in

For OAuth or SSO, start with a fresh test session. Use a dedicated test
account and complete the login manually in the headed window.

```bash
node "$SKILL_DIR/navigate.js" --url https://app.example.com/login \
  --wait-for-login "/dashboard" --login-timeout 300000
```

Check `loginCompleted` in the JSON result. Login can save test cookies in
`.auth-session.json`, which the auth reader accepts for 24 hours. Expiry does
not delete the file. Keep it and `.browser-session.json` private. Clear your
test auth data and close the test browser after the session.
