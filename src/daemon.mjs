import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { discoverAntigravityPort, evalInPage, listAntigravityPages } from './cdp-client.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ROOT_DIR = path.resolve(__dirname, '..');
export const CONFIG_PATH = path.join(ROOT_DIR, 'config.json');
export const LOCAL_CONFIG_PATH = path.join(ROOT_DIR, 'config.local.json');
export const PETS_DIR = path.join(ROOT_DIR, 'pets');
export const RUNTIME_PATH = path.join(__dirname, 'stage-runtime.js');
export const PID_PATH = path.join(ROOT_DIR, '.pet-daemon.pid');
export const LOG_PATH = path.join(ROOT_DIR, 'daemon.log');

function log(msg) {
  const line = `[${new Date().toISOString()}] ${msg}`;
  try { fs.appendFileSync(LOG_PATH, line + '\n', 'utf8'); } catch {}
  if (process.stdout.isTTY) console.log(line);
}

export function readJsonNoBom(filePath, fallback = null) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJsonNoBom(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

export function loadConfig() {
  return Object.assign(
    {
      enabled: true,
      activePets: ['nova', 'volt'],
      scale: 1.0,
      patrol: true,
      autoCombo: true,
      autoComboIntervalMs: 18000,
      streamingAura: true,
      cdpPort: 0,
    },
    readJsonNoBom(CONFIG_PATH, {}) || {},
    readJsonNoBom(LOCAL_CONFIG_PATH, {}) || {}
  );
}

export function listAllPets() {
  if (!fs.existsSync(PETS_DIR)) return [];
  const entries = fs.readdirSync(PETS_DIR, { withFileTypes: true });
  const pets = [];
  for (const ent of entries) {
    if (!ent.isDirectory()) continue;
    const metaPath = path.join(PETS_DIR, ent.name, 'pet.json');
    const meta = readJsonNoBom(metaPath, null);
    if (!meta) continue;
    const spriteFile = path.join(PETS_DIR, ent.name, meta.sprite || 'sprite.png');
    if (!fs.existsSync(spriteFile)) continue;
    pets.push({ ...meta, id: meta.id || ent.name, _dir: path.join(PETS_DIR, ent.name), _spritePath: spriteFile });
  }
  return pets;
}

export function buildInjectBundle() {
  const cfg = loadConfig();
  const allPets = listAllPets();
  const byId = new Map(allPets.map((p) => [p.id, p]));
  const activeSpecs = [];
  for (const id of Array.isArray(cfg.activePets) ? cfg.activePets : []) {
    const p = byId.get(id);
    if (!p) continue;
    const pngB64 = fs.readFileSync(p._spritePath).toString('base64');
    const { _dir, _spritePath, ...cleanMeta } = p;
    activeSpecs.push({ ...cleanMeta, dataUrl: `data:image/png;base64,${pngB64}` });
  }
  const runtimeSrc = fs.readFileSync(RUNTIME_PATH, 'utf8');
  const payload = { config: cfg, pets: activeSpecs };
  const payloadJson = JSON.stringify(payload);
  const bundleHash = crypto.createHash('sha1').update(runtimeSrc).update(payloadJson).digest('hex').slice(0, 12);

  const expression = `(() => {
    try {
      const targetHash = ${JSON.stringify(bundleHash)};
      if (window.__agStandalonePetHash === targetHash && window.__agStandalonePetStage) {
        return { status: 'unchanged', hash: targetHash, state: window.__agStandalonePetStage.getState() };
      }
      ${runtimeSrc}
      const api = window.__mountAgStandalonePets(${payloadJson});
      window.__agStandalonePetHash = targetHash;
      return { status: api ? 'mounted' : 'disabled', hash: targetHash, state: api ? api.getState() : null };
    } catch (e) {
      return { status: 'error', error: String(e && e.stack || e) };
    }
  })()`;

  return { cfg, bundleHash, expression, petCount: activeSpecs.length };
}

export const REMOVE_EXPRESSION = `(() => {
  try {
    if (window.__agStandalonePetStage && typeof window.__agStandalonePetStage.dispose === 'function') {
      window.__agStandalonePetStage.dispose();
    }
    delete window.__agStandalonePetHash;
    const el = document.getElementById('ag-standalone-pet-stage');
    if (el && el.parentNode) el.parentNode.removeChild(el);
    return { status: 'removed' };
  } catch (e) {
    return { status: 'error', error: String(e) };
  }
})()`;

export async function injectOnce({ remove = false, force = false } = {}) {
  const cfg = loadConfig();
  const port = discoverAntigravityPort(cfg.cdpPort);
  if (!port) {
    return { ok: false, reason: 'no-cdp-port', port: 0, results: [] };
  }
  const pages = await listAntigravityPages(port);
  const results = [];
  let bundle = null;
  if (!remove && cfg.enabled) {
    bundle = buildInjectBundle();
  }
  for (const page of pages) {
    try {
      let expr = REMOVE_EXPRESSION;
      if (!remove && cfg.enabled && bundle && bundle.petCount > 0) {
        expr = force
          ? `(() => { delete window.__agStandalonePetHash; return ${bundle.expression}; })()`
          : bundle.expression;
      }
      const res = await evalInPage(page.webSocketDebuggerUrl, expr, 6000);
      results.push({ id: page.id, title: page.title, url: page.url, res });
    } catch (err) {
      results.push({ id: page.id, title: page.title, url: page.url, error: err.message });
    }
  }
  return { ok: true, port, hash: bundle?.bundleHash || '', results };
}

async function runDaemonLoop() {
  fs.writeFileSync(PID_PATH, JSON.stringify({ pid: process.pid, startedAt: Date.now() }), 'utf8');
  log(`Standalone Antigravity Pet Daemon started (pid=${process.pid})`);

  let busy = false;
  let lastHash = '';
  let lastMountedIds = new Set();

  const syncAll = async (force = false) => {
    if (busy) return;
    busy = true;
    try {
      const cfg = loadConfig();
      const port = discoverAntigravityPort(cfg.cdpPort);
      if (!port) return;
      const pages = await listAntigravityPages(port).catch(() => []);
      if (!pages.length) return;

      if (!cfg.enabled) {
        for (const p of pages) {
          if (lastMountedIds.has(p.id) || force) {
            await evalInPage(p.webSocketDebuggerUrl, REMOVE_EXPRESSION, 4000).catch(() => {});
          }
        }
        lastMountedIds.clear();
        lastHash = '';
        return;
      }

      const bundle = buildInjectBundle();
      const hashChanged = bundle.bundleHash !== lastHash;
      for (const p of pages) {
        if (!force && !hashChanged && lastMountedIds.has(p.id)) continue;
        try {
          const res = await evalInPage(p.webSocketDebuggerUrl, bundle.expression, 6000);
          if (res && (res.status === 'mounted' || res.status === 'unchanged')) {
            lastMountedIds.add(p.id);
            if (res.status === 'mounted') {
              log(`Injected pets (${bundle.petCount}, hash=${bundle.bundleHash}) into "${p.title}"`);
            }
          } else if (res && res.status === 'error') {
            log(`[!] Inject error on "${p.title}": ${res.error}`);
          }
        } catch (err) {
          lastMountedIds.delete(p.id);
        }
      }
      // Prune closed page IDs
      const aliveIds = new Set(pages.map((p) => p.id));
      for (const id of [...lastMountedIds]) {
        if (!aliveIds.has(id)) lastMountedIds.delete(id);
      }
      lastHash = bundle.bundleHash;
    } finally {
      busy = false;
    }
  };

  let watchTimer = null;
  const triggerHotReload = (label) => {
    clearTimeout(watchTimer);
    watchTimer = setTimeout(() => {
      log(`Change detected (${label}), hot-reloading pets...`);
      void syncAll(true);
    }, 220);
  };

  const watchers = [];
  for (const target of [ROOT_DIR, PETS_DIR, RUNTIME_PATH]) {
    try {
      const isDir = fs.statSync(target).isDirectory();
      const w = fs.watch(target, { recursive: target === PETS_DIR && isDir }, (_, f) => {
        const name = String(f || '');
        if (target === ROOT_DIR && name !== 'config.json' && name !== 'config.local.json') return;
        triggerHotReload(name || path.basename(target));
      });
      watchers.push(w);
    } catch {}
  }

  const cleanup = () => {
    for (const w of watchers) try { w.close(); } catch {}
    try {
      const cur = readJsonNoBom(PID_PATH, null);
      if (cur && cur.pid === process.pid) fs.unlinkSync(PID_PATH);
    } catch {}
    log('Daemon stopped.');
    process.exit(0);
  };
  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);

  await syncAll(true);
  setInterval(() => { void syncAll(false); }, 3000);
}

// Direct invocation: `node src/daemon.mjs`
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  if (process.argv.includes('--once')) {
    const out = await injectOnce({ force: true });
    console.log(JSON.stringify(out, null, 2));
  } else if (process.argv.includes('--remove')) {
    const out = await injectOnce({ remove: true });
    console.log(JSON.stringify(out, null, 2));
  } else {
    await runDaemonLoop();
  }
}
