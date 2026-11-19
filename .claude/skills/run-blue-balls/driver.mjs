// BLUE BALLS driver: serves the repo over http, opens the game in Chrome, and runs commands against it over the DevTools protocol.
// No npm dependencies (Node 22+ for the global WebSocket).
// Usage: node .claude/skills/run-blue-balls/driver.mjs [options] [command ...]
//   options: --dist     load dist/Blue Balls.html (the packed single file) instead of index.html
//            --headed   show the window (default headless)
//            --gpu      use the real GPU (default SwiftShader software GL; ultra FX only appears with --gpu --headed)
//            --mobile   390x844 touch viewport
//            --repl     after the argv commands, read more commands from stdin (one per line) until `quit` or EOF
//   commands (each argv item is one command; quote it if it has spaces):
//     ready                     wait until blueballs.ready (implicit before the first command)
//     start [difficulty]        pick beginner|intermediate|hard|expert (optional) and click Start
//     click <element-id>        click a DOM element by id (real mouse event at its centre)
//     fire [ms]                 aim at the nearest unresolved enemy on screen and hold the mouse button (default 400 ms)
//     key <key> [ms]            hold a key (Space, w, a, s, d, e, p, Escape, ArrowLeft...) for ms (default 100)
//     wait <ms>                 sleep
//     state                     print mode, level, score, shield, shots/hits, fxTier, live enemies, wallet
//     eval <js>                 evaluate an expression in the page (awaited) and print it as JSON
//     shot [name]               save a PNG to .claude/skills/run-blue-balls/shots/<name>.png
//     quit                      close Chrome
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import { spawn, execFileSync } from 'node:child_process';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const shots = path.join(here, 'shots');
const argv = process.argv.slice(2);
const flag = f => { const i = argv.indexOf(f); if (i < 0) return false; argv.splice(i, 1); return true; };
const baseline=flag('--baseline');
const baselineHtml=baseline?execFileSync('git',['show','914bf1b:index.html'],{cwd:root,encoding:'utf8'}):null;
const opt = { dist: flag('--dist'), headed: flag('--headed'), gpu: flag('--gpu'), mobile: flag('--mobile'), repl: flag('--repl') };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const chrome = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => fs.existsSync(p));
if (!chrome) { console.error('Chrome not found (set CHROME=<path>)'); process.exit(1); }
const page = opt.dist ? 'dist/Blue Balls.html' : 'index.html';
if (!fs.existsSync(path.join(root, page))) { console.error(`${page} missing${opt.dist ? ' (run python pack.py)' : ''}`); process.exit(1); }

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]), file = path.join(root, url === '/' ? 'index.html' : url);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  if(baseline&&url==='/index.html')res.end(baselineHtml);else fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port, profile = fs.mkdtempSync(path.join(os.tmpdir(), 'bb-drive-'));
const [w, h] = opt.mobile ? [390, 844] : [1300, 760];
const args = [`--user-data-dir=${profile}`, '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check',
  '--autoplay-policy=no-user-gesture-required', `--window-size=${w},${h}`];
if (!opt.headed) args.push('--headless=new');
if (!opt.gpu) args.push('--use-angle=swiftshader', '--enable-unsafe-swiftshader');
args.push(`http://127.0.0.1:${port}/${encodeURI(page)}?debug`);
const child = spawn(chrome, args, { stdio: 'ignore' });

let ws, seq = 0;
const pending = new Map(), consoleErrors = [];
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++seq; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params }));
});
async function evaluate(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text);
  return r.result.value;
}
let cleaned = false;
function cleanup(code) {
  if (cleaned) return; cleaned = true;
  try { ws && ws.close(); } catch {}
  try { child.kill(); } catch {}
  server.close();
  setTimeout(() => { try { fs.rmSync(profile, { recursive: true, force: true }); } catch {} process.exit(code); }, 500);
}

async function connect() {
  let devPort = null;
  for (let i = 0; i < 200 && !devPort; i++) { await sleep(100); try { devPort = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {} }
  if (!devPort) throw new Error('Chrome never opened its DevTools port');
  let target = null;
  for (let i = 0; i < 100 && !target; i++) {
    await sleep(100);
    const list = await (await fetch(`http://127.0.0.1:${devPort}/json/list`)).json();
    target = list.find(t => t.type === 'page' && t.url.includes(`127.0.0.1:${port}`));
  }
  if (!target) throw new Error('game page not found');
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = m => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) { const p = pending.get(d.id); pending.delete(d.id); d.error ? p.reject(new Error(d.error.message)) : p.resolve(d.result); }
    else if (d.method === 'Runtime.exceptionThrown') consoleErrors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
    else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') consoleErrors.push(d.params.args.map(a => a.value ?? a.description).join(' '));
  };
  await send('Runtime.enable');
  await send('Page.enable');
  if (opt.mobile) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
    await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await send('Page.reload'); await sleep(500);
  }
}

async function ready() {
  for (let i = 0; i < 600; i++) { if (await evaluate('!!(window.blueballs && blueballs.ready)').catch(() => false)) return; await sleep(50); }
  throw new Error('game never became ready (30 s)');
}
const mouse = (type, x, y) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
async function clickAt(x, y) { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await mouse('mousePressed', x, y); await sleep(40); await mouse('mouseReleased', x, y); }
const keyInfo = k => {
  const named = { Space: [' ', 'Space', 32], Escape: ['Escape', 'Escape', 27], Enter: ['Enter', 'Enter', 13], Tab: ['Tab', 'Tab', 9],
    ArrowLeft: ['ArrowLeft', 'ArrowLeft', 37], ArrowUp: ['ArrowUp', 'ArrowUp', 38], ArrowRight: ['ArrowRight', 'ArrowRight', 39], ArrowDown: ['ArrowDown', 'ArrowDown', 40] };
  if (named[k]) return named[k];
  return [k, 'Key' + k.toUpperCase(), k.toUpperCase().charCodeAt(0)];
};

const commands = {
  ready,
  async start(diff) {
    if (diff) await evaluate(`blueballs.setDifficulty(${JSON.stringify(diff)})`);
    await commands.click('start-run');
    for (let i = 0; i < 40; i++) { if (await evaluate('blueballs.state.mode') === 'playing') return; await sleep(50); }
    throw new Error('run did not start (mode ' + await evaluate('blueballs.state.mode') + ')');
  },
  async click(id) {
    const r = await evaluate(`(()=>{const e=document.getElementById(${JSON.stringify(id)});if(!e)return null;const b=e.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2,hidden:e.hidden,disabled:!!e.disabled};})()`);
    if (!r) throw new Error(`no element #${id}`);
    if (r.hidden || r.disabled) throw new Error(`#${id} is ${r.hidden ? 'hidden' : 'disabled'}`);
    await clickAt(r.x, r.y);
  },
  async fire(ms = 400) {
    const t = await evaluate(`(()=>{const a=document.getElementById('arena').getBoundingClientRect();const ts=blueballs.targets.filter(t=>!t.resolved&&t.kind!=='ALPHA'&&t.x>0&&t.y>0&&t.x<a.width&&t.y<a.height).sort((p,q)=>q.z-p.z);return ts[0]?{x:a.left+ts[0].x,y:a.top+ts[0].y,kind:ts[0].kind}:null;})()`);
    if (!t) { console.log('fire: no on-screen enemy'); return; }
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: t.x, y: t.y });
    await mouse('mousePressed', t.x, t.y); await sleep(Number(ms)); await mouse('mouseReleased', t.x, t.y);
    console.log(`fire: held ${ms} ms on ${t.kind} at ${Math.round(t.x)},${Math.round(t.y)}`);
  },
  async key(k, ms = 100) {
    const [key, code, vk] = keyInfo(k);
    const base = { key, code, windowsVirtualKeyCode: vk, text: key.length === 1 ? key : undefined };
    await send('Input.dispatchKeyEvent', { type: key.length === 1 ? 'keyDown' : 'rawKeyDown', ...base });
    await sleep(Number(ms));
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk });
  },
  wait: ms => sleep(Number(ms)),
  async state() {
    console.log(JSON.stringify(await evaluate(`(()=>{const b=blueballs,s=b.state;return {mode:s.mode,level:b.level,score:s.score,shield:s.shield,shots:s.shots,hits:s.hits,
      weaponRank:b.weaponRank,difficulty:b.difficulty,fxTier:b.fxTier,
      liveEnemies:b.targets.filter(t=>!t.resolved&&t.kind!=='ALPHA').length,wallet:b.bank.wallet};})()`)));
  },
  async script(file) { const source=fs.readFileSync(path.resolve(root,file),'utf8');console.log(JSON.stringify(await evaluate(source))); },
  async eval(...js) { console.log(JSON.stringify(await evaluate(js.join(' ')))); },
  async shot(name = 'shot-' + Date.now()) {
    fs.mkdirSync(shots, { recursive: true });
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    const file = path.join(shots, name.endsWith('.png') ? name : name + '.png');
    fs.writeFileSync(file, Buffer.from(data, 'base64'));
    console.log('shot: ' + path.relative(root, file));
  },
  quit() { cleanup(consoleErrors.length ? 1 : 0); }
};

async function run(line) {
  const parts = line.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return;
  const [cmd, ...rest] = parts, fn = commands[cmd];
  if (!fn) { console.log(`unknown command: ${cmd} (${Object.keys(commands).join(', ')})`); return; }
  await fn(...rest);
}

try {
  await connect();
  await ready();
  console.log(`ready: ${page} (${opt.headed ? 'headed' : 'headless'}, ${opt.gpu ? 'GPU' : 'SwiftShader'}${opt.mobile ? ', mobile' : ''})`);
  for (const c of argv) await run(c);
  if (opt.repl) {
    const rl = readline.createInterface({ input: process.stdin });
    for await (const line of rl) {
      if (line.trim() === 'quit') break;
      try { await run(line); } catch (e) { console.log('error: ' + e.message); }
    }
  }
  if (consoleErrors.length) { console.log(`console errors (${consoleErrors.length}):`); for (const e of consoleErrors.slice(0, 8)) console.log('  ' + e); }
  cleanup(consoleErrors.length ? 1 : 0);
} catch (e) {
  console.error('driver: ' + e.message);
  cleanup(1);
}
