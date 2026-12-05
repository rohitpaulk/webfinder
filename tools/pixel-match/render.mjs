// Render web-finder like the reference: dark mode, icon view, Documents open, window 1020x627pt.
// Usage: node render.mjs OUT.png
import fs from 'node:fs';
const out = process.argv[2];
const targets = await (await fetch('http://localhost:9333/json/list')).json();
let t = targets.find((x) => x.type === 'page');
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0; const pend = new Map();
ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } });
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); }).then((d) => { if (d.error) throw new Error(JSON.stringify(d.error)); return d.result; });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result.value;
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
await send('Page.navigate', { url: 'http://localhost:30885/' }); await sleep(1200);
await ev(`indexedDB.deleteDatabase('web-finder'); localStorage.clear(); localStorage.setItem('view','"icons"'); 1`);
await send('Page.reload', { ignoreCache: true }); await sleep(1500);
const L = 210, T = 120;
await ev(`Object.assign(document.getElementById('window').style,{left:'${L}px',top:'${T}px',width:'1021px',height:'627px'}); 1`);
const c = { x: L + 510, y: T + 300 };
const data = { items: [], files: ['/tmp/finder-docs/Documents'], dragOperationsMask: 1 };
for (const type of ['dragEnter', 'dragOver', 'dragOver', 'drop']) { await send('Input.dispatchDragEvent', { type, ...c, data }); await sleep(200); }
await sleep(1200);
await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 890 });
await sleep(300);
const r = await send('Page.captureScreenshot', { format: 'png', clip: { x: L - 10.5, y: T - 7, width: 1021 + 22, height: 627 + 17, scale: 1 } });
fs.writeFileSync(out, Buffer.from(r.data, 'base64'));
console.log('items:', await ev(`document.querySelectorAll('#iconview .cell').length`), 'title:', await ev(`document.getElementById('title').textContent`));
process.exit(0);
