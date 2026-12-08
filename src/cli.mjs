#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { discoverAntigravityPort, evalInPage, listAntigravityPages } from './cdp-client.mjs';
import {
  CONFIG_PATH,
  LOCAL_CONFIG_PATH,
  PETS_DIR,
  PID_PATH,
  ROOT_DIR,
  injectOnce,
  listAllPets,
  loadConfig,
  readJsonNoBom,
  writeJsonNoBom,
} from './daemon.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const cmd = process.argv[2] || 'status';
const args = process.argv.slice(3);

function getArg(flag, fallback = null) {
  for (let i = 0; i < args.length; i++) {
    if (args[i] === flag && i + 1 < args.length) return args[i + 1];
    if (args[i].startsWith(flag + '=')) return args[i].slice(flag.length + 1);
  }
  return fallback;
}

function isPidAlive(pid) {
  if (!pid || !Number.isInteger(pid)) return false;
  try { process.kill(pid, 0); return true; } catch { return false; }
}

function readDaemonPid() {
  const rec = readJsonNoBom(PID_PATH, null);
  return rec && isPidAlive(rec.pid) ? rec.pid : 0;
}

async function main() {
  if (cmd === 'start') {
    const existing = readDaemonPid();
    if (existing) {
      console.log(`[OK] Standalone pet daemon is already running (pid=${existing}).`);
      return;
    }
    const child = spawn(process.execPath, [path.join(__dirname, 'daemon.mjs')], {
      cwd: ROOT_DIR,
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    });
    child.unref();
    console.log(`[OK] Started standalone Antigravity pet daemon (pid=${child.pid}).`);
    return;
  }

  if (cmd === 'stop') {
    const pid = readDaemonPid();
    if (pid) {
      try { process.kill(pid, 'SIGTERM'); } catch {}
      try { fs.unlinkSync(PID_PATH); } catch {}
      console.log(`[OK] Stopped daemon (pid=${pid}).`);
    } else {
      console.log('[INFO] Daemon is not running.');
    }
    const rm = await injectOnce({ remove: true });
    console.log(`[OK] Cleaned up ${rm.results.length} window(s).`);
    return;
  }

  if (cmd === 'inject') {
    const out = await injectOnce({ force: true });
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  if (cmd === 'remove') {
    const out = await injectOnce({ remove: true });
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  if (cmd === 'combo') {
    const comboType = args[0] || '';
    const cfg = loadConfig();
    const port = discoverAntigravityPort(cfg.cdpPort);
    if (!port) { console.error('[ERROR] Antigravity CDP port not found.'); process.exit(1); }
    const pages = await listAntigravityPages(port);
    const expr = `window.__agStandalonePetStage ? window.__agStandalonePetStage.triggerCombo(${JSON.stringify(comboType || null)}) : false`;
    for (const p of pages) {
      const ok = await evalInPage(p.webSocketDebuggerUrl, expr, 4000).catch(() => false);
      if (ok) console.log(`[OK] Triggered combo "${comboType || 'next'}" on "${p.title}"`);
    }
    return;
  }

  if (cmd === 'list-pets') {
    const cfg = loadConfig();
    const active = new Set(cfg.activePets || []);
    const pets = listAllPets();
    for (const p of pets) {
      console.log(`${active.has(p.id) ? '[ACTIVE]' : '[idle]  '} ${p.id} — ${p.name} (fx=${p.fxPreset || 'starlight'}, h=${p.height || 72})`);
    }
    return;
  }

  if (cmd === 'add-pet') {
    const id = getArg('--id');
    const img = getArg('--img');
    const name = getArg('--name', id);
    const mode = getArg('--mode', 'green');
    const fx = getArg('--fx', 'starlight');
    const faces = getArg('--faces', 'left');
    const height = Number(getArg('--height', '72')) || 72;
    if (!id || !img) {
      console.error('Usage: node src/cli.mjs add-pet --id <id> --img <imagePath> [--name <displayName>] [--mode green|magenta|auto] [--fx kurama|susanoo|lightning|flame|sakura|starlight|minimal]');
      process.exit(1);
    }
    const petDir = path.join(PETS_DIR, id);
    fs.mkdirSync(petDir, { recursive: true });
    const outPng = path.join(petDir, 'sprite.png');
    const previewPng = path.join(petDir, 'preview.png');
    const gridPng = path.join(petDir, 'grid.png');
    if (process.platform === 'win32') {
      execFileSync('powershell', [
        '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(ROOT_DIR, 'scripts', 'extract-sprite.ps1'),
        '-SrcPath', path.resolve(img), '-OutPngPath', outPng, '-PreviewPath', previewPng, '-GridPath', gridPng, '-Mode', mode, '-TargetHeight', '192',
      ], { stdio: 'inherit' });
    } else {
      fs.copyFileSync(path.resolve(img), outPng);
    }
    writeJsonNoBom(path.join(petDir, 'pet.json'), {
      id, name, sprite: 'sprite.png', height, faces,
      headEnd: 0.40, legsStart: 0.74, eyeL: [0.32, 0.30], eyeR: [0.56, 0.30], hand: [0.75, 0.65], fxPreset: fx,
    });
    const cfg = loadConfig();
    const nextActive = Array.isArray(cfg.activePets) ? [...cfg.activePets] : [];
    if (!nextActive.includes(id)) nextActive.push(id);
    const localCfg = readJsonNoBom(LOCAL_CONFIG_PATH, {}) || {};
    localCfg.activePets = nextActive;
    writeJsonNoBom(LOCAL_CONFIG_PATH, localCfg);
    console.log(`[OK] Added pet "${id}" (${name}) to pets/${id}/ and activated it in config.local.json.`);
    return;
  }

  if (cmd === 'install-autostart' || cmd === 'uninstall-autostart') {
    if (process.platform !== 'win32') {
      console.log('Autostart helper currently supports Windows Startup folder. On macOS/Linux, add `node src/cli.mjs start` to LaunchAgents or systemd user service.');
      return;
    }
    const startupDir = path.join(process.env.APPDATA || '', 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup');
    const vbsPath = path.join(startupDir, 'AntigravityCustomMascot.vbs');
    if (cmd === 'uninstall-autostart') {
      if (fs.existsSync(vbsPath)) {
        fs.unlinkSync(vbsPath);
        console.log(`[OK] Removed autostart launcher: ${vbsPath}`);
      } else {
        console.log('[INFO] Autostart launcher was not installed.');
      }
      return;
    }
    const nodeExe = process.execPath.replace(/"/g, '""');
    const daemonScript = path.join(__dirname, 'daemon.mjs').replace(/"/g, '""');
    const vbs = `Set sh = CreateObject("WScript.Shell")\r\nsh.Run """${nodeExe}"" ""${daemonScript}""", 0, False\r\n`;
    fs.mkdirSync(startupDir, { recursive: true });
    fs.writeFileSync(vbsPath, vbs, 'utf8');
    console.log(`[OK] Installed silent Windows autostart launcher: ${vbsPath}`);
    return;
  }

  if (cmd === 'patch-shortcut') {
    if (process.platform !== 'win32') {
      console.log('On macOS/Linux, launch Antigravity with: --remote-debugging-port=0');
      return;
    }
    const ps = `
      $wsh = New-Object -ComObject WScript.Shell
      $dirs = @([Environment]::GetFolderPath('Desktop'), "$env:APPDATA\\Microsoft\\Windows\\Start Menu\\Programs")
      foreach ($d in $dirs) {
        if (-not (Test-Path $d)) { continue }
        Get-ChildItem $d -Recurse -Filter '*Antigravity*.lnk' -ErrorAction SilentlyContinue | ForEach-Object {
          $sc = $wsh.CreateShortcut($_.FullName)
          if ($sc.Arguments -notmatch '--remote-debugging-port') {
            $sc.Arguments = ($sc.Arguments + ' --remote-debugging-port=0').Trim()
            $sc.Save()
            Write-Output ('PATCHED: ' + $_.FullName)
          } else {
            Write-Output ('ALREADY_OK: ' + $_.FullName)
          }
        }
      }
    `;
    execFileSync('powershell', ['-NoProfile', '-Command', ps], { stdio: 'inherit' });
    return;
  }

  // Default: status
  const cfg = loadConfig();
  const pid = readDaemonPid();
  const port = discoverAntigravityPort(cfg.cdpPort);
  let pages = [];
  if (port) {
    pages = await listAntigravityPages(port).catch(() => []);
  }
  const liveStates = [];
  for (const p of pages) {
    const st = await evalInPage(p.webSocketDebuggerUrl, 'window.__agStandalonePetStage ? window.__agStandalonePetStage.getState() : null', 2500).catch(() => null);
    liveStates.push({ title: p.title, mounted: Boolean(st?.mounted), pets: st?.pets?.map((x) => x.id) || [] });
  }
  console.log(JSON.stringify({
    daemonAlive: Boolean(pid),
    daemonPid: pid || null,
    cdpPort: port || null,
    activePets: cfg.activePets,
    installedPets: listAllPets().map((p) => p.id),
    windows: liveStates,
  }, null, 2));
}

main().catch((err) => {
  console.error('[ERROR]', err.message);
  process.exit(1);
});
