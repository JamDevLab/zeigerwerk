// Builds the GitHub social preview image (1280x640) at docs/social-preview.png.
// Usage: npm run social   (looks for Chrome/Edge; otherwise set CHROME=<path>)
// No server and no npm packages: Chrome is driven over the DevTools protocol (CDP).
// Step 1 opens index.html, loads an example and copies the real diagram SVG out of the page.
// Step 2 puts that SVG into a small composite page and takes the screenshot.
// Upload: GitHub repo → Settings → General → Social preview → Edit → Upload an image.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const NAME = 'Zeigerwerk';
const TAG = 'Zeigerdiagramme für<br>Wechsel- und Drehstrom';
const SUB = 'Aus R, L, C berechnen · ΔU / δU · PNG, SVG, LaTeX';
const FOOT = '<b>Open Source</b> · Apache-2.0 · eine HTML-Datei · offline';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'docs', 'social-preview.png');
const PROFILE = path.join(ROOT, '.tools', 'chrome-social');   // .tools/ is git-ignored; no system temp folder
const BROWSERS = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium',
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
const browser = BROWSERS.find(b => b && fs.existsSync(b));
if (!browser) { console.error('No Chrome/Edge found (set the CHROME environment variable).'); process.exit(1); }

const sleep = ms => new Promise(r => setTimeout(r, ms));

// Runs inside index.html: three-phase example in the dark theme, results below the image off.
const GRAB = `(() => {
  loadExample('three');
  $('theme').value = 'dark'; $('bgMode').value = 'theme'; $('showFooter').checked = false;
  update();
  const out = sel => { const s = document.querySelector(sel + ' svg').cloneNode(true);
    s.querySelectorAll('.ui-only').forEach(el => el.remove()); s.removeAttribute('style'); return s.outerHTML; };
  return JSON.stringify({ diagram: out('#svgHost'), time: out('#timeHost') });
})()`;

const page = (diagram, time) => `<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1280px;height:640px;overflow:hidden}
body{font-family:"Noto Sans","DejaVu Sans",sans-serif;color:#e6e8ec;position:relative;
  background:radial-gradient(900px 640px at 82% 45%,#1f2a3d 0%,#12151b 72%)}
.left{position:absolute;left:64px;top:44px;width:600px}
h1{font-size:80px;font-weight:800;letter-spacing:-2px;line-height:1}
.tag{font-size:30px;font-weight:600;color:#5a9cff;margin-top:12px;line-height:1.25}
.sub{font-size:20px;line-height:1.5;color:#9aa1ad;margin-top:14px}
.time{position:absolute;left:64px;top:300px;width:520px;border-radius:12px;overflow:hidden;
  border:1px solid #2e333c;box-shadow:0 12px 30px rgba(0,0,0,.45)}
.time svg{display:block;width:100%;height:auto}
.foot{position:absolute;left:64px;bottom:34px;font-size:18px;color:#9aa1ad;letter-spacing:.3px}
.foot b{color:#ff6b6b}
.card{position:absolute;right:48px;top:50px;width:540px;height:540px;border-radius:18px;background:#1b1e24;
  border:1px solid #2e333c;box-shadow:0 20px 50px rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px}
.card svg{max-width:100%;max-height:100%;width:auto;height:auto;display:block}
</style></head><body>
<div class="left"><h1>${NAME}</h1><div class="tag">${TAG}</div><div class="sub">${SUB}</div></div>
<div class="time">${time}</div>
<div class="foot">${FOOT}</div>
<div class="card">${diagram}</div>
</body></html>`;

const CDP = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn(browser, ['--headless=new', `--remote-debugging-port=${CDP}`, `--user-data-dir=${PROFILE}`,
  '--no-first-run', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const cleanup = () => { chrome.kill(); try { fs.rmSync(PROFILE, { recursive: true, force: true }); } catch { /* ignore */ } };
process.on('exit', cleanup);

try {
  let targets;
  for (let i = 0; i < 50 && !targets; i++) { try { targets = await (await fetch(`http://127.0.0.1:${CDP}/json`)).json(); } catch { await sleep(200); } }
  const target = targets.find(t => t.type === 'page');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  let id = 0; const pending = new Map();
  ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { const [res, rej] = pending.get(d.id); pending.delete(d.id); d.error ? rej(new Error(d.error.message)) : res(d.result); } });
  const cdp = (method, params = {}) => new Promise((res, rej) => { const n = ++id; pending.set(n, [res, rej]); ws.send(JSON.stringify({ id: n, method, params })); });

  await cdp('Page.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 640, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: pathToFileURL(path.join(ROOT, 'index.html')).href });
  await sleep(1000);
  const { result, exceptionDetails } = await cdp('Runtime.evaluate', { expression: GRAB, returnByValue: true });
  if (exceptionDetails) throw new Error('index.html: ' + exceptionDetails.exception?.description);
  const { diagram, time } = JSON.parse(result.value);

  const { frameTree } = await cdp('Page.getFrameTree');
  await cdp('Page.setDocumentContent', { frameId: frameTree.frame.id, html: page(diagram, time) });
  await sleep(500);
  const shot = await cdp('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(OUT, Buffer.from(shot.data, 'base64'));
  console.log('Written:', OUT, fs.statSync(OUT).size, 'bytes');
} finally { cleanup(); }
process.exit(0);
