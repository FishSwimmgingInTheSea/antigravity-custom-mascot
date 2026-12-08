import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

export function resolvePortFileCandidates() {
  if (process.platform === 'win32') {
    const appData = process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming');
    return [path.join(appData, 'Antigravity', 'DevToolsActivePort')];
  }
  if (process.platform === 'darwin') {
    return [path.join(os.homedir(), 'Library', 'Application Support', 'Antigravity', 'DevToolsActivePort')];
  }
  const xdg = process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config');
  return [path.join(xdg, 'Antigravity', 'DevToolsActivePort')];
}

export function discoverAntigravityPort(explicitPort = 0) {
  if (Number(explicitPort) > 0) return Number(explicitPort);
  for (const file of resolvePortFileCandidates()) {
    try {
      if (!fs.existsSync(file)) continue;
      const firstLine = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)[0].trim();
      const port = Number(firstLine);
      if (Number.isInteger(port) && port > 0 && port < 65536) return port;
    } catch {}
  }
  return 0;
}

export function fetchJson(url, timeoutMs = 2500) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, (res) => {
      let data = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch (err) { reject(err); }
      });
    });
    req.setTimeout(timeoutMs, () => {
      req.destroy(new Error(`HTTP timeout: ${url}`));
    });
    req.on('error', reject);
  });
}

export async function listAntigravityPages(port) {
  if (!port) return [];
  const targets = await fetchJson(`http://127.0.0.1:${port}/json/list`, 2500);
  if (!Array.isArray(targets)) return [];
  return targets.filter((t) => {
    if (!t || t.type !== 'page' || !t.webSocketDebuggerUrl) return false;
    const url = String(t.url || '');
    const title = String(t.title || '');
    if (url.startsWith('devtools://') || url.startsWith('chrome-extension://')) return false;
    // Match Antigravity workbench / chat renderer windows
    return (
      url.includes('workbench') ||
      url.startsWith('vscode-file://') ||
      url.startsWith('http://127.0.0.1') ||
      url.startsWith('https://127.0.0.1') ||
      url.startsWith('http://localhost') ||
      url.startsWith('https://localhost') ||
      title.includes('Antigravity')
    );
  });
}

export function evalInPage(wsUrl, expression, timeoutMs = 6000) {
  return new Promise((resolve, reject) => {
    if (typeof globalThis.WebSocket !== 'function') {
      reject(new Error('Node.js >= 20 with built-in WebSocket is required.'));
      return;
    }
    let settled = false;
    const ws = new globalThis.WebSocket(wsUrl);
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      try { ws.close(); } catch {}
      reject(new Error('CDP Runtime.evaluate timeout'));
    }, timeoutMs);

    const finish = (err, val) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { ws.close(); } catch {}
      if (err) reject(err);
      else resolve(val);
    };

    ws.addEventListener('open', () => {
      ws.send(JSON.stringify({
        id: 1,
        method: 'Runtime.evaluate',
        params: {
          expression,
          returnByValue: true,
          awaitPromise: false,
        },
      }));
    });

    ws.addEventListener('message', (evt) => {
      try {
        const msg = JSON.parse(String(evt.data));
        if (msg.id !== 1) return;
        if (msg.error) {
          finish(new Error(msg.error.message || 'CDP error'));
          return;
        }
        if (msg.result && msg.result.exceptionDetails) {
          const ex = msg.result.exceptionDetails;
          finish(new Error(ex.exception?.description || ex.text || 'JS evaluation exception'));
          return;
        }
        finish(null, msg.result?.result?.value);
      } catch (err) {
        finish(err);
      }
    });

    ws.addEventListener('error', (evt) => {
      finish(new Error(evt?.message || 'WebSocket connection error'));
    });
  });
}
