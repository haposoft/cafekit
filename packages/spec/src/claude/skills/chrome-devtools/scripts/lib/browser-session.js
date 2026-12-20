import fs from 'node:fs';

// Cache only the browser launched by this installation. Explicit CDP
// connections can point to a different browser, even on the same port.
export function browserSession(file, log = () => {}) {
  function read() {
    try {
      const data = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (Date.now() - data.timestamp < 3600000) return data;
    } catch (error) {
      if (error.code !== 'ENOENT') log('Failed to read session:', error.message);
    }
    return null;
  }

  function write(wsEndpoint) {
    try {
      fs.writeFileSync(file, JSON.stringify({ wsEndpoint, timestamp: Date.now() }), { mode: 0o600 });
    } catch (error) {
      log('Failed to write session:', error.message);
    }
  }

  function clear(wsEndpoint) {
    try {
      if (wsEndpoint && read()?.wsEndpoint === wsEndpoint) fs.unlinkSync(file);
    } catch (error) {
      log('Failed to clear session:', error.message);
    }
  }

  return { read, write, clear };
}
