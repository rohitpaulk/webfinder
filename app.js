// Finder for the web, backed by the File System Access API (Chromium only).
const $ = (id) => document.getElementById(id);
const make = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
// Plausible custom events. Each is a goal in Plausible; props say which app, menu item or control.
// A function declaration, so the phone notice's Dock can count launches before the rest of the app loads.
function track(name, props) {
  window.plausible?.(name, { props });
}

// ---------- Icons ----------
const S = (body, size = 20) => `<svg viewBox="0 0 ${size} ${size}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const DOT = (cx, cy, r = 0.95) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor" stroke="none"/>`;
const FOLDER = `<svg class="ico" viewBox="0 0 64 64"><path d="M5 13.6a3.5 3.5 0 0 1 3.5-3.5h12.4a3.5 3.5 0 0 1 2.47 1.03l2.56 2.54A3.5 3.5 0 0 0 28.4 14.6h27.1A3.5 3.5 0 0 1 59 18.1v32.4a3.5 3.5 0 0 1-3.5 3.5h-47A3.5 3.5 0 0 1 5 50.5z" fill="url(#fbk)"/><rect x="5" y="18.1" width="54" height="35.9" rx="3.5" fill="url(#fgr)"/></svg>`;
// Tahoe shows a sheet of paper peeking out of folders that have contents.
const FOLDER_FULL = FOLDER.replace('<rect x="5" y="18.1"', '<rect x="6.6" y="16.2" width="50.8" height="6" rx="1" fill="#fff"/><rect x="5" y="18.1"');
const DOC = (label = '') => `<svg class="ico" viewBox="0 0 64 64"><path d="M15 4.75h23.5l12.75 12.75v39.75a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2V6.75a2 2 0 0 1 2-2z" fill="#fff" stroke="#c7c7cc" stroke-width="1.5"/><path d="M38.5 4.75v10.75a2 2 0 0 0 2 2h10.75" fill="#f1f1f3" stroke="#c7c7cc" stroke-width="1.5" stroke-linejoin="round"/>${label ? `<text x="32.1" y="51" text-anchor="middle" font-size="8.5" font-weight="700" fill="#8e8e93" font-family="-apple-system,Helvetica,Arial,sans-serif">${label}</text>` : ''}</svg>`;
const FINDER = `<svg viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="14" fill="url(#fbg)"/><path d="M35.6 2H48a14 14 0 0 1 14 14v32a14 14 0 0 1-14 14H38.8c-1.5-6.2-2.4-12.6-2.6-19.4H31c-2.3 0-3.2-1.7-2.5-3.6 2.4-6.6 4-14 4.9-21.8.4-5 1.2-10.6 2.2-15.2z" fill="url(#fface)"/><g stroke-width="3.2" stroke-linecap="round" fill="none"><path d="M19 20.5v7" stroke="var(--fi-feat-l)"/><path d="M46.5 20.5v7" stroke="var(--fi-feat-r)"/><path d="M13.5 44.5c10.5 7.6 25 8.2 37-1" stroke="var(--fi-feat-l)" clip-path="url(#fl)"/><path d="M13.5 44.5c10.5 7.6 25 8.2 37-1" stroke="var(--fi-feat-r)" clip-path="url(#fr)"/></g><rect x="2.5" y="2.5" width="59" height="59" rx="13.5" fill="none" stroke="var(--fi-rim)"/></svg>`;
const I = {
  apple: `<svg viewBox="56.3 80.3 1112.4 1112.4" fill="currentColor"><path d="M622 416C608 344 646 262 699 221C739 191 788 174 831 173C837 237 809 305 766 351C727 390 672 416 622 416Z"/><path d="M635 449C593 449 540 404 478 404C347 400 237 535 237 693C237 815 282 920 347 1009C388 1065 429 1100 479 1100C533 1100 566 1056 622 1056C682 1056 720 1100 774 1100C829 1100 868 1064 910 1008C946 960 972 906 988 854C915 835 854 764 854 684C854 607 903 540 976 511C938 444 869 404 796 404C724 404 679 449 635 449Z"/></svg>`,
  back: S('<path d="M12.5 4.5 7 10l5.5 5.5"/>'),
  forward: S('<path d="M7.5 4.5 13 10l-5.5 5.5"/>'),
  icons: S('<rect x="3.5" y="3.5" width="5.5" height="5.5" rx="1.4"/><rect x="11" y="3.5" width="5.5" height="5.5" rx="1.4"/><rect x="3.5" y="11" width="5.5" height="5.5" rx="1.4"/><rect x="11" y="11" width="5.5" height="5.5" rx="1.4"/>'),
  list: S(`<g stroke-width="1.75"><path d="M7.5 4.6h10M7.5 10h10M7.5 15.4h10"/></g>${DOT(2.85, 4.6, 1.25)}${DOT(2.85, 10, 1.25)}${DOT(2.85, 15.4, 1.25)}`),
  columns: S('<g stroke-width="1.75"><rect x="1.5" y="3.6" width="17" height="12.8" rx="2.2"/><path d="M7.17 3.6v12.8M12.83 3.6v12.8"/></g>'),
  gallery: S('<rect x="1.75" y="3.6" width="16.5" height="8.75" rx="2" stroke-width="1.75"/><g fill="currentColor" stroke="none"><rect x="0.875" y="14.5" width="2.85" height="2.75" rx=".5"/><rect x="4.725" y="14.5" width="2.85" height="2.75" rx=".5"/><rect x="8.575" y="14.5" width="2.85" height="2.75" rx=".5"/><rect x="12.425" y="14.5" width="2.85" height="2.75" rx=".5"/><rect x="16.275" y="14.5" width="2.85" height="2.75" rx=".5"/></g>'),
  share: S('<path d="M10 2.75v9.5M6.75 5.75 10 2.5l3.25 3.25"/><path d="M7 8.25H5.75a1.5 1.5 0 0 0-1.5 1.5v6a1.5 1.5 0 0 0 1.5 1.5h8.5a1.5 1.5 0 0 0 1.5-1.5v-6a1.5 1.5 0 0 0-1.5-1.5H13"/>'),
  tag: S(`<path d="M3 4.5v4.3a1.5 1.5 0 0 0 .44 1.06l6.7 6.7a1.5 1.5 0 0 0 2.12 0l4.3-4.3a1.5 1.5 0 0 0 0-2.12l-6.7-6.7A1.5 1.5 0 0 0 8.8 3H4.5A1.5 1.5 0 0 0 3 4.5z"/>${DOT(6.6, 6.6, 1.1)}`),
  more: S(`${DOT(4.5, 10, 1.4)}${DOT(10, 10, 1.4)}${DOT(15.5, 10, 1.4)}`),
  groupby: S('<path d="M3.1 1.5h16.6M3.1 11.1h16.6"/><rect x="3.1" y="4.75" width="3.6" height="3.5" rx=".7"/><rect x="9.6" y="4.75" width="3.6" height="3.5" rx=".7"/><rect x="16.1" y="4.75" width="3.6" height="3.5" rx=".7"/><rect x="3.1" y="14.35" width="3.6" height="3.4" rx=".7"/><rect x="9.6" y="14.35" width="3.6" height="3.4" rx=".7"/><rect x="16.1" y="14.35" width="3.6" height="3.4" rx=".7"/>'),
  recents: S('<circle cx="10" cy="10" r="7.25"/><path d="M10 5.6V10H6.4"/>'),
  shared: S('<g transform="translate(0 1.25)"><path d="M11 6H7.6L6.1 4.5H2.25A1.5 1.5 0 0 0 .75 6v8.5A1.5 1.5 0 0 0 2.25 16h12.75a1.5 1.5 0 0 0 1.5-1.5v-4M.75 8.25H11"/><mask id="shm"><rect x="-2" y="-2" width="25" height="25" fill="#fff"/><circle cx="16.75" cy="4.35" r="1.35" fill="#000"/><path d="M14.3 7.95a2.5 2.5 0 0 1 4.9 0z" fill="#000"/></mask><circle cx="16.75" cy="5.5" r="3.9" fill="currentColor" stroke="none" mask="url(#shm)"/></g>'),
  chev: S('<path d="M3.3 4.75 6 7.45l2.7-2.7"/>', 12),
  search: S('<g stroke-width="1.75"><circle cx="8.05" cy="8.05" r="5.43"/><path d="m11.9 11.9 4.4 4.4"/></g>'),
  folder: S('<path d="M2.75 5.75c0-.83.67-1.5 1.5-1.5h3.1l1.6 1.6h6.8c.83 0 1.5.67 1.5 1.5v7.4c0 .83-.67 1.5-1.5 1.5H4.25c-.83 0-1.5-.67-1.5-1.5z"/><path d="M2.75 8.25h14.5"/>'),
  plus: S('<circle cx="10" cy="10" r="7.25"/><path d="M10 6.75v6.5M6.75 10h6.5"/>'),
  disc: S('<path d="M5.5 3.5 9 7l-3.5 3.5"/>', 14),
  pathchev: S('<path d="M4.5 2.5 8 6 4.5 9.5"/>', 12),
  close: S('<path d="M6 6l8 8M14 6l-8 8"/>'),
  wifi: S(`<path d="M2.5 7.6a10.6 10.6 0 0 1 15 0M5 10.3a7 7 0 0 1 10 0M7.4 13a3.4 3.4 0 0 1 5.2 0"/>${DOT(10, 15.6, 1.2)}`),
  battery: '<svg viewBox="0 0 28 13"><rect x=".75" y=".75" width="23" height="11.5" rx="3.4" fill="none" stroke="currentColor" stroke-opacity=".55" stroke-width="1"/><rect x="2.5" y="2.5" width="2.2" height="8" rx="1.1" fill="#ff3b30"/><path d="M25.5 4.4v4.2a2.1 2.1 0 0 0 0-4.2z" fill="currentColor" fill-opacity=".55"/></svg>',
  cc: S('<rect x="2.5" y="3.5" width="15" height="5.5" rx="2.75"/><rect x="2.5" y="11" width="15" height="5.5" rx="2.75"/><circle cx="14.75" cy="6.25" r="1.5" fill="currentColor"/><circle cx="5.25" cy="13.75" r="1.5" fill="currentColor"/>'),
  bigfolder: FOLDER,
  finder: FINDER,
};
// Shared gradients: a <defs> inside a hidden icon would stop rendering for every copy.
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="fgr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#74d0f8"/><stop offset="1" stop-color="#42afe2"/></linearGradient><linearGradient id="fbk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#64c2f0"/><stop offset=".1" stop-color="#48afe2"/></linearGradient><linearGradient id="fbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--fi-bg1)"/><stop offset="1" style="stop-color:var(--fi-bg2)"/></linearGradient><linearGradient id="fface" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2ccbff"/><stop offset=".55" stop-color="#1590f5"/><stop offset="1" stop-color="#0a64dc"/></linearGradient><clipPath id="fr"><path d="M35.6 2H64v64H38.8c-1.5-6.2-2.4-12.6-2.6-19.4H31c-2.3 0-3.2-1.7-2.5-3.6 2.4-6.6 4-14 4.9-21.8.4-5 1.2-10.6 2.2-15.2z"/></clipPath><clipPath id="fl"><path d="M0 0h35.6c-1 4.6-1.8 10.2-2.2 15.2-.9 7.8-2.5 15.2-4.9 21.8-.7 1.9.2 3.6 2.5 3.6h5.2c.2 6.8 1.1 13.2 2.6 19.4V64H0z"/></clipPath></defs></svg>`);
document.querySelectorAll('[data-icon]').forEach((n) => { n.innerHTML = I[n.dataset.icon]; });

// ---------- Menu bar clock ----------
function tick() {
  const d = new Date();
  const date = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).replace(',', '');
  $('clock').textContent = `${date}  ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
}
tick();
setInterval(tick, 5000);

// Phones get their own notice: no phone browser can open local folders, so "use Chrome" wouldn't help.
const phone = navigator.userAgentData?.mobile || /iPhone|iPod|Android.+Mobile/.test(navigator.userAgent);
if (phone || !('showDirectoryPicker' in window)) {
  $(phone ? 'mobile' : 'unsupported').hidden = false;
  $('window').hidden = true;
  // Finder can't run here, but the Dock's apps still open.
  document.querySelectorAll('.dock-app[data-url]').forEach((app) => { app.onclick = () => launchDockApp(app); });
  throw new Error('File System Access API not supported');
}

// ---------- IndexedDB: remember opened folders across reloads ----------
const db = await new Promise((resolve, reject) => {
  const req = indexedDB.open('web-finder', 1);
  req.onupgradeneeded = () => req.result.createObjectStore('places', { keyPath: 'id' });
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});
function idb(mode, fn) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('places', mode);
    const req = fn(tx.objectStore('places'));
    tx.oncomplete = () => resolve(req?.result);
    tx.onerror = () => reject(tx.error);
  });
}

// ---------- State ----------
const pref = (k, d) => JSON.parse(localStorage.getItem(k) ?? JSON.stringify(d));
const setPref = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const TAGS = [
  { id: 'red', name: 'Red', color: '#ff453a' },
  { id: 'orange', name: 'Orange', color: '#ff9f0a' },
  { id: 'yellow', name: 'Yellow', color: '#ffd60a' },
  { id: 'green', name: 'Green', color: '#32d74b' },
  { id: 'blue', name: 'Blue', color: '#0a84ff' },
  { id: 'purple', name: 'Purple', color: '#bf5af2' },
  { id: 'gray', name: 'Gray', color: '#98989d' },
];
let places = [];            // [{ id, handle, granted }]
let place = null;           // active place
let path = [];              // directory handles from the place root to the current folder
let tagMode = null;         // tag id when the window shows a tag instead of a folder
let history = [], hIndex = -1;
let tree = [];              // entries of the current folder (or tag); loaded subfolders carry .children
let expanded = new Set();   // keys of folders expanded in list view
let selection = new Set();  // selected keys
let anchor = null;          // last clicked or keyboard-selected key
let sort = { key: 'name', asc: true };
let view = pref('view', 'list');
let showPathBar = pref('showPathBar', false), showStatusBar = pref('showStatusBar', true), showSidebar = pref('showSidebar', true);
let showHidden = false;
let active = true;
let tagDB = pref('tags', {}); // "<place id>/<path inside the place>" -> [tag ids]
let clip = null;            // { mode: 'copy' | 'cut', entries, keys, base }
let dragged = null;         // entries being dragged inside the page

// ---------- Formatting ----------
const cwd = () => path[path.length - 1];
const ext = (name) => { const i = name.lastIndexOf('.'); return i > 0 ? name.slice(i + 1).toLowerCase() : ''; };
const KINDS = { png: 'PNG image', jpg: 'JPEG image', jpeg: 'JPEG image', gif: 'GIF Image', heic: 'HEIF Image', webp: 'WebP Image', svg: 'SVG image', tif: 'TIFF image', tiff: 'TIFF image', pdf: 'PDF document', txt: 'Plain Text', md: 'Markdown Document', rtf: 'Rich Text Document', json: 'JSON', js: 'JavaScript', ts: 'TypeScript', html: 'HTML text', htm: 'HTML text', css: 'CSS', csv: 'comma-separated values', xml: 'XML text', py: 'Python script', sh: 'Shell script', zip: 'ZIP archive', gz: 'gzip compressed archive', dmg: 'Disk Image', mp4: 'MPEG-4 movie', mov: 'QuickTime movie', mp3: 'MP3 audio', m4a: 'Apple MPEG-4 audio', wav: 'Waveform audio', doc: 'Microsoft Word document', docx: 'Microsoft Word document (.docx)', xlsx: 'Microsoft Excel workbook (.xlsx)', pptx: 'PowerPoint presentation (.pptx)', key: 'Keynote Presentation', pages: 'Pages Document', numbers: 'Numbers Spreadsheet' };
const kindOf = (e) => e.kind === 'directory' ? 'Folder' : KINDS[ext(e.name)] || (e.type.startsWith('image/') ? 'Image' : e.type.startsWith('text/') ? 'Plain Text' : 'Document');
const TEXT_EXT = /\.(txt|md|markdown|json|js|mjs|cjs|ts|tsx|jsx|css|scss|html?|xml|svg|csv|tsv|ya?ml|toml|ini|cfg|conf|log|sh|bash|zsh|py|rb|go|rs|java|kt|swift|c|h|cpp|hpp|cs|php|sql|env|gitignore|lock)$/i;
const fmtSize = (n) => n == null ? '--' : n === 0 ? 'Zero bytes' : n < 1000 ? `${n} bytes` : n < 1e6 ? `${Math.round(n / 1e3)} KB` : n < 1e9 ? `${(n / 1e6).toFixed(1)} MB` : `${(n / 1e9).toFixed(2)} GB`;
// Intl formatters are expensive to build, so make them once rather than per row.
const TIME_FMT = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const DAY_FMT = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
function fmtDate(t) {
  if (t == null) return '--';
  const d = new Date(t), now = new Date();
  const time = TIME_FMT.format(d);
  const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(now) - day(d)) / 864e5);
  if (diff === 0) return `Today at ${time}`;
  if (diff === 1) return `Yesterday at ${time}`;
  return `${DAY_FMT.format(d)} at ${time}`;
}
// Image thumbnails get an object URL only once they scroll near the viewport.
const lazyThumbs = new Map();
let thumbSeq = 0;
const thumbURL = (e) => e.thumb ?? (e.file ? (e.thumb = URL.createObjectURL(e.file)) : null);
const thumbObserver = new IntersectionObserver((seen) => {
  for (const x of seen) {
    if (!x.isIntersecting) continue;
    thumbObserver.unobserve(x.target);
    const e = lazyThumbs.get(x.target.dataset.tid);
    if (e) x.target.src = thumbURL(e);
  }
}, { rootMargin: '400px' });
const observeThumbs = () => document.querySelectorAll('img.thumb[data-tid]:not([src])').forEach((i) => thumbObserver.observe(i));
// Icons are parsed once per distinct markup and cloned, instead of parsing an SVG string per item.
const iconTemplates = new Map();
function iconNode(e) {
  const html = iconHTML(e);
  if (html.includes('data-tid')) { const t = document.createElement('template'); t.innerHTML = html; return t.content; }
  let t = iconTemplates.get(html);
  if (!t) { t = document.createElement('template'); t.innerHTML = html; iconTemplates.set(html, t); }
  return t.content.cloneNode(true);
}
function iconHTML(e) {
  if (e.kind === 'directory') return e.full ? FOLDER_FULL : FOLDER;
  if (e.file) { const id = String(++thumbSeq); lazyThumbs.set(id, e); return `<img class="ico thumb" data-tid="${id}" alt="" draggable="false">`; }
  const x = ext(e.name).toUpperCase();
  return DOC(/^[A-Z0-9]{1,4}$/.test(x) ? x : '');
}
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// ---------- Alerts and errors ----------
function macAlert({ title, message, icon = FINDER, buttons = ['OK'], primary = buttons.length - 1, cancel = 0, destructive = -1 }) {
  return new Promise((resolve) => {
    const overlay = make('div', 'alert-overlay');
    const box = make('div', 'alert');
    box.innerHTML = `<div class="alert-icon">${icon}</div>`;
    box.append(make('div', 'alert-title', title));
    if (message) box.append(make('div', 'alert-msg', message));
    const bar = make('div', 'alert-buttons');
    buttons.forEach((label, i) => {
      const b = make('button', `abtn${i === primary ? ' primary' : ''}${i === destructive ? ' destructive' : ''}`, label);
      b.onclick = () => done(i);
      bar.append(b);
    });
    box.append(bar);
    overlay.append(box);
    document.body.append(overlay);
    const onKey = (ev) => {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); done(cancel); }
      else if (ev.key === 'Enter') { ev.preventDefault(); ev.stopPropagation(); done(primary); }
    };
    document.addEventListener('keydown', onKey, true);
    function done(i) {
      document.removeEventListener('keydown', onKey, true);
      overlay.remove();
      resolve(i);
    }
  });
}
function fail(err) {
  if (err?.name === 'AbortError') return;
  console.error(err);
  macAlert(err?.alertTitle
    ? { title: err.alertTitle, message: err.message }
    : { title: 'The operation can’t be completed.', message: err?.message || String(err) });
}
const finderError = (title, message) => Object.assign(new Error(message), { alertTitle: title });
const aborted = () => Object.assign(new Error('Cancelled'), { name: 'AbortError' });

// ---------- Permissions (progressive: read first, write only when editing) ----------
async function ensurePermission(handle, mode) {
  if ((await handle.queryPermission({ mode })) === 'granted') return true;
  return (await handle.requestPermission({ mode })) === 'granted';
}
async function needWrite(root = place.handle) {
  if ((await root.queryPermission({ mode: 'readwrite' })) === 'granted') return;
  let state;
  try {
    state = await root.requestPermission({ mode: 'readwrite' });
  } catch (err) {
    if (err.name !== 'SecurityError') throw err;
    // The browser only shows its prompt right after a click or key press, which a drop is not.
    // Ask first, so the click on Continue lets the browser prompt.
    const choice = await macAlert({ title: `Finder needs permission to make changes in “${root.name}”.`, message: 'Your browser will ask you to allow editing.', buttons: ['Cancel', 'Continue'] });
    if (choice !== 1) throw aborted();
    state = await root.requestPermission({ mode: 'readwrite' });
  }
  if (state !== 'granted') {
    throw finderError(`You don’t have permission to make changes in “${root.name}”.`, 'Allow this site to edit files when your browser asks, then try again.');
  }
}

// ---------- Tags (kept by the browser: web pages can't write macOS file tags) ----------
const relPath = (e) => [...e.dirPath.slice(1).map((h) => h.name), e.name].join('/');
const tagKey = (rel) => `${place.id}/${rel}`;
const tagsOf = (e) => (place && e.dirPath && tagDB[tagKey(relPath(e))]) || [];
const commonTags = (list) => TAGS.map((t) => t.id).filter((id) => list.length && list.every((e) => tagsOf(e).includes(id)));
function toggleTag(entries, id, on = !entries.every((e) => tagsOf(e).includes(id))) {
  for (const e of entries) {
    const k = tagKey(relPath(e));
    const set = new Set(tagDB[k] || []);
    if (on) set.add(id); else set.delete(id);
    if (set.size) tagDB[k] = TAGS.map((t) => t.id).filter((t) => set.has(t));
    else delete tagDB[k];
  }
  setPref('tags', tagDB);
  if (tagMode) return refresh().catch(fail);
  renderItems();
  syncSelection();
}
// Keep tags attached when items are renamed, moved, copied or deleted (newRel null drops them).
function retag(oldRel, newRel, copy = false) {
  const oldK = tagKey(oldRel);
  for (const k of Object.keys(tagDB)) {
    if (k !== oldK && !k.startsWith(`${oldK}/`)) continue;
    if (newRel != null) tagDB[tagKey(newRel) + k.slice(oldK.length)] = tagDB[k];
    if (!copy) delete tagDB[k];
  }
  setPref('tags', tagDB);
}
function tagDots(e) {
  const ids = tagsOf(e);
  if (!ids.length) return null;
  const s = make('span', 'tagdots');
  for (const id of ids) { const d = make('span'); d.style.background = TAGS.find((t) => t.id === id).color; s.append(d); }
  return s;
}

// ---------- Places (sidebar) ----------
async function loadPlaces() {
  const stored = (await idb('readonly', (s) => s.getAll())) || [];
  places = await Promise.all(stored.map(async (p) => ({ ...p, granted: (await p.handle.queryPermission({ mode: 'read' })) === 'granted' })));
  const last = places.find((p) => p.id === localStorage.getItem('lastPlace')) || places[0];
  if (last?.granted) await openPlace(last);
  else {
    if (last) $('empty-text').textContent = `Click “${last.handle.name}” in the sidebar to reconnect to it.`;
    render();
  }
}

async function addPlace(handle, method) {
  // Re-picking a folder already in the sidebar replaces its stored handle with the
  // fresh one, which carries the permission just granted.
  let p;
  for (const x of places) if (await x.handle.isSameEntry(handle)) p = x;
  if (!p) places.push(p = { id: crypto.randomUUID() });
  Object.assign(p, { handle, granted: true });
  await idb('readwrite', (s) => s.put({ id: p.id, handle }));
  track('Open folder', { method });
  await openPlace(p);
}

async function removePlace(p) {
  await idb('readwrite', (s) => s.delete(p.id));
  places = places.filter((x) => x !== p);
  if (place === p) { place = null; path = []; tagMode = null; history = []; hIndex = -1; tree = []; }
  render();
}

async function openPlace(p) {
  if (!(await ensurePermission(p.handle, 'read'))) throw finderError(`The folder “${p.handle.name}” can’t be opened because you don’t have permission to see its contents.`, '');
  p.granted = true;
  place = p;
  localStorage.setItem('lastPlace', p.id);
  history = []; hIndex = -1;
  await navigate([p.handle]);
}

async function pickFolder() {
  try {
    await addPlace(await window.showDirectoryPicker({ id: 'web-finder', mode: 'read' }), 'Picker');
  } catch (err) {
    fail(err);
  }
}

// ---------- Navigation and loading ----------
// A history target is a list of directory handles from the place root, or { tag }.
async function navigate(target, push = true) {
  if (Array.isArray(target)) { path = target; tagMode = null; }
  else { tagMode = target.tag; path = [place.handle]; }
  if (push) { history = history.slice(0, hIndex + 1); history.push(target); hIndex = history.length - 1; }
  expanded = new Set();
  selection = new Set();
  anchor = null;
  closeSearch();
  tree = [];
  await refresh();
  $('content').scrollTop = 0;
}
const goBack = () => hIndex > 0 && navigate(history[--hIndex], false);
const goForward = () => hIndex < history.length - 1 && navigate(history[++hIndex], false);
const goUp = () => !tagMode && path.length > 1 && navigate(path.slice(0, -1));

// Column view shows the children of every folder on the selection's chain.
const wantsChildren = (key) => expanded.has(key) || (view === 'columns' && !!anchor && (anchor === key || anchor.startsWith(`${key}/`)));

async function makeEntry(handle, parent, up, key, dirPath) {
  // Size, date, thumbnail and "has contents" arrive later from fillMeta, so a big folder shows its names at once.
  const e = { key, name: handle.name, kind: handle.kind, handle, parent, up, dirPath, size: null, modified: null, type: '', thumb: null, file: null, full: null, meta: false, children: null };
  if (handle.kind === 'directory' && wantsChildren(key)) {
    e.children = await readDir(handle, e, `${key}/`, [...dirPath, handle]);
    e.full = e.children.length > 0;
  }
  return e;
}
async function readMeta(e) {
  if (e.meta) return;
  e.meta = true;
  if (e.kind === 'file') {
    try {
      const f = await e.handle.getFile();
      Object.assign(e, { size: f.size, modified: f.lastModified, type: f.type });
      if (f.type.startsWith('image/') && f.size < 30e6) e.file = f;
    } catch { /* unreadable file: leave metadata empty */ }
  } else if (e.full == null) {
    e.full = false;
    try { for await (const h of e.handle.values()) if (showHidden || !h.name.startsWith('.')) { e.full = true; break; } } catch { /* unreadable folder: show it empty */ }
  }
}
// Reads metadata in batches and updates the items already on screen in place.
async function fillMeta(list, token = loadToken) {
  const todo = list.filter((e) => !e.meta);
  for (let i = 0; i < todo.length; i += 300) {
    const batch = todo.slice(i, i + 300);
    await Promise.all(batch.map(readMeta));
    if (token !== loadToken) return;
    patchMeta(batch);
  }
  // Sorting by date, size or kind, and the column and gallery panes, need the full metadata.
  if (todo.length && (sort.key !== 'name' || view === 'columns' || view === 'gallery')) renderItems();
}
function patchMeta(list) {
  const nodes = new Map();
  for (const n of $('content').querySelectorAll('[data-key]')) nodes.set(n.dataset.key, n);
  for (const e of list) {
    const n = nodes.get(e.key);
    if (!n) continue;
    const ico = n.querySelector('.cicon, .icon');
    if (ico) ico.replaceChildren(iconNode(e));
    if (n.classList.contains('row')) {
      n.querySelector('.date').textContent = fmtDate(e.modified);
      n.querySelector('.size').textContent = e.kind === 'directory' ? '--' : fmtSize(e.size);
      n.querySelector('.kind').textContent = kindOf(e);
    }
  }
  observeThumbs();
}
async function readDir(dir, up, prefix, dirPath) {
  const handles = [];
  for await (const h of dir.values()) if (showHidden || !h.name.startsWith('.')) handles.push(h);
  return Promise.all(handles.map((h) => makeEntry(h, dir, up, prefix + h.name, dirPath)));
}
async function loadChildren(e) {
  if (e.kind === 'directory' && !e.children) {
    e.children = await readDir(e.handle, e, `${e.key}/`, [...e.dirPath, e.handle]);
    e.full = e.children.length > 0;
    fillMeta(e.children).catch(fail);
  }
  return e.children || [];
}
async function childHandle(dir, name) {
  try { return await dir.getFileHandle(name); } catch (err) {
    if (err.name === 'TypeMismatchError') return dir.getDirectoryHandle(name);
    throw err;
  }
}
const childExists = (dir, name) => childHandle(dir, name).then(() => true, () => false);

// Items with a tag, found by walking each tagged path from the place root.
async function readTagged(id) {
  const prefix = `${place.id}/`;
  const out = [];
  for (const [k, ids] of Object.entries(tagDB)) {
    if (!k.startsWith(prefix) || !ids.includes(id)) continue;
    const rel = k.slice(prefix.length);
    const parts = rel.split('/');
    try {
      let dir = place.handle;
      const dirPath = [dir];
      for (const part of parts.slice(0, -1)) { dir = await dir.getDirectoryHandle(part); dirPath.push(dir); }
      out.push(await makeEntry(await childHandle(dir, parts.at(-1)), dir, null, rel, dirPath));
    } catch (err) {
      if (err.name === 'NotFoundError') { delete tagDB[k]; setPref('tags', tagDB); }
    }
  }
  return out;
}

function allEntries(list = tree, out = []) {
  for (const e of list) { out.push(e); if (e.children) allEntries(e.children, out); }
  return out;
}
const entryByKey = (key) => key == null ? undefined : allEntries().find((e) => e.key === key);
const selectedEntries = () => allEntries().filter((e) => selection.has(e.key));
const topLevel = (list) => list.filter((e) => !list.some((a) => a !== e && e.key.startsWith(`${a.key}/`)));

let loadToken = 0;
async function refresh() {
  if (!place) { tree = []; return render(); }
  const token = ++loadToken;
  const old = allEntries().map((e) => e.thumb).filter(Boolean);
  const next = tagMode ? await readTagged(tagMode) : await readDir(cwd(), null, '', path);
  if (token !== loadToken) { allEntries(next).forEach((e) => e.thumb && URL.revokeObjectURL(e.thumb)); return; }
  tree = next;
  lazyThumbs.clear();
  const keys = new Set(allEntries().map((e) => e.key));
  selection = new Set([...selection].filter((k) => keys.has(k)));
  if (!keys.has(anchor)) anchor = [...selection].at(-1) ?? null;
  render();
  old.forEach((u) => URL.revokeObjectURL(u));
  await fillMeta(allEntries(), token);
}

async function toggleExpand(e, open = !expanded.has(e.key)) {
  if (e.kind !== 'directory') return;
  if (open) { expanded.add(e.key); await loadChildren(e); }
  else expanded.delete(e.key);
  renderItems();
}

// ---------- Sorting and visible items ----------
function cmp(a, b) {
  const val = (e) => sort.key === 'kind' ? kindOf(e) : e[sort.key];
  const va = val(a), vb = val(b);
  let r;
  if (va == null && vb != null) r = -1;
  else if (vb == null && va != null) r = 1;
  else if (typeof va === 'string') r = collator.compare(va, vb);
  else r = (va ?? 0) - (vb ?? 0);
  if (r === 0 && sort.key !== 'name') r = collator.compare(a.name, b.name);
  return sort.asc ? r : -r;
}
const sorted = (list) => [...(list || [])].sort(cmp);
const query = () => $('filter').value.trim().toLowerCase();
// The items keyboard selection moves through: search results, the column holding the selection, or the visible rows.
function rows() {
  const q = query();
  if (q) return sorted(allEntries().filter((e) => e.name.toLowerCase().includes(q))).map((e) => ({ e, depth: 0 }));
  if (view === 'columns') {
    const a = entryByKey(anchor);
    return sorted(a?.up ? a.up.children : tree).map((e) => ({ e, depth: 0 }));
  }
  const out = [];
  const walk = (list, depth) => {
    for (const e of sorted(list)) {
      out.push({ e, depth });
      if (view === 'list' && e.children && expanded.has(e.key)) walk(e.children, depth + 1);
    }
  };
  walk(tree, 0);
  return out;
}
const isCut = (e) => clip?.mode === 'cut' && clip.base === (tagMode ?? path) && clip.keys.has(e.key);
function decorate(n, e) {
  n.dataset.key = e.key;
  n.draggable = true;
  if (isCut(e)) n.classList.add('cut');
  if (selection.has(e.key)) n.classList.add('selected');
  return n;
}

// ---------- Rendering ----------
function render() {
  renderItems();
  renderChrome();
  observeThumbs();
}

function renderChrome() {
  const has = !!place;
  const win = $('window');
  win.classList.toggle('inactive', !active);
  win.classList.toggle('nosidebar', !showSidebar);
  $('sidebar').hidden = !showSidebar;
  $('empty').hidden = has;
  for (const [id, v] of [['listview', 'list'], ['iconview', 'icons'], ['columnview', 'columns'], ['galleryview', 'gallery']]) $(id).hidden = !has || view !== v;
  $('back').disabled = hIndex <= 0;
  $('forward').disabled = hIndex >= history.length - 1;
  document.querySelectorAll('.viewseg [data-view]').forEach((b) => b.classList.toggle('on', b.dataset.view === view));
  const sel = selectedEntries();
  $('share').disabled = !(navigator.canShare && sel.some((e) => e.kind === 'file'));
  $('tag').disabled = !sel.length;
  $('action').disabled = !has;
  $('search-btn').disabled = !has;
  const title = !has ? 'Finder' : tagMode ? TAGS.find((t) => t.id === tagMode).name : cwd().name;
  $('title').textContent = title;
  document.title = title;
  $('pathbar').hidden = !showPathBar || !has;
  $('status').hidden = !showStatusBar;
  document.querySelectorAll('.lhead [data-sort]').forEach((th) => {
    th.classList.toggle('sorted', th.dataset.sort === sort.key);
    th.classList.toggle('asc', sort.asc);
  });
  renderPlaces();
  renderSidebarTags();
  renderPathBar();
  renderStatus();
}

function renderPlaces() {
  $('places').replaceChildren(...places.map((p) => {
    const n = make('div', `side-item${p === place && !tagMode && path.length === 1 ? ' active' : ''}${p.granted ? '' : ' locked'}`);
    n.innerHTML = `<span class="sico">${I.folder}</span>`;
    n.append(make('span', 'slabel', p.handle.name));
    if (!p.granted) n.title = 'Click to reconnect';
    n.onclick = () => openPlace(p).catch(fail);
    n.oncontextmenu = (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      showMenu([{ label: 'Open', action: () => openPlace(p) }, '-', { label: 'Remove from Sidebar', action: () => removePlace(p) }], ev.clientX, ev.clientY, finderMenuPick('Sidebar menu'));
    };
    makeDropTarget(n, () => ({ dir: p.handle, dirPath: [p.handle], node: n }));
    return n;
  }));
}

function renderSidebarTags() {
  $('tags').replaceChildren(...TAGS.map((t) => {
    const n = make('div', `side-item tag${tagMode === t.id ? ' active' : ''}`);
    const dot = make('span', 'dot');
    dot.style.background = t.color;
    n.append(dot, make('span', 'slabel', t.name));
    n.onclick = () => place ? navigate({ tag: t.id }).catch(fail) : fail(finderError('Open a folder first.', 'Tags belong to items inside the folders in your sidebar.'));
    // Dropping items on a tag adds that tag to them.
    n.addEventListener('dragover', (ev) => { if (!dragged) return; ev.preventDefault(); ev.stopPropagation(); ev.dataTransfer.dropEffect = 'copy'; setDropHi(n); });
    n.addEventListener('drop', (ev) => {
      if (!dragged) return;
      ev.preventDefault();
      ev.stopPropagation();
      setDropHi(null);
      const entries = dragged;
      dragged = null;
      toggleTag(entries, t.id, true);
    });
    return n;
  }));
}

function renderPathBar() {
  const sel = selectedEntries();
  let segs;
  if (sel.length === 1) {
    const e = sel[0];
    segs = [...e.dirPath.map((h, i) => ({ name: h.name, icon: FOLDER, dirs: e.dirPath.slice(0, i + 1) })),
      { name: e.name, icon: iconHTML(e), dirs: e.kind === 'directory' ? [...e.dirPath, e.handle] : null }];
  } else {
    segs = tagMode ? [] : path.map((h, i) => ({ name: h.name, icon: FOLDER, dirs: path.slice(0, i + 1) }));
  }
  $('pathbar').replaceChildren(...segs.flatMap((s, i) => {
    const n = make('span', 'pseg');
    n.innerHTML = s.icon;
    n.append(make('span', null, s.name));
    if (s.dirs) {
      n.ondblclick = () => navigate(s.dirs).catch(fail);
      makeDropTarget(n, () => ({ dir: s.dirs.at(-1), dirPath: s.dirs, node: n }));
    }
    if (i === 0) return [n];
    const sep = make('span', 'psep');
    sep.innerHTML = I.pathchev;
    return [sep, n];
  }));
}

function renderStatus() {
  $('iconsize').hidden = view !== 'icons' || !place;
  if (!place) return void ($('status-text').textContent = '');
  const n = view === 'columns' || query() ? rows().length : tree.length;
  const sel = selection.size;
  $('status-text').textContent = sel ? `${sel} of ${n} selected` : plural(n, 'item');
}

function renderItems() {
  if (!place) {
    for (const id of ['rows', 'iconview', 'columnview', 'galleryview']) $(id).replaceChildren();
    colCache = [];
    return renderStatus();
  }
  if (view === 'list') renderList(); else $('rows').replaceChildren();
  if (view === 'icons') renderIcons(); else $('iconview').replaceChildren();
  if (view === 'columns') renderColumns(true); else { $('columnview').replaceChildren(); colCache = []; }
  if (view === 'gallery') renderGallery(true); else $('galleryview').replaceChildren();
  renderStatus();
  observeThumbs();
}

function renderList() {
  const searching = !!query();
  $('rows').replaceChildren(...rows().map(({ e, depth }) => {
    const r = decorate(make('div', 'row'), e);
    const name = make('div', 'c name');
    name.style.paddingLeft = `${2 + depth * 18}px`;
    const disc = make('span', 'disc');
    if (e.kind === 'directory' && !searching) {
      disc.innerHTML = I.disc;
      disc.classList.toggle('open', expanded.has(e.key));
      disc.onmousedown = (ev) => { ev.stopPropagation(); toggleExpand(e).catch(fail); };
      disc.ondblclick = (ev) => ev.stopPropagation();
    }
    const icon = make('span', 'icon');
    icon.append(iconNode(e));
    name.append(...[disc, icon, make('span', 'label', e.name), tagDots(e)].filter(Boolean));
    r.append(name, make('div', 'c date', fmtDate(e.modified)), make('div', 'c size', e.kind === 'directory' ? '--' : fmtSize(e.size)), make('div', 'c kind', kindOf(e)));
    return r;
  }));
}

function renderIcons() {
  $('iconview').replaceChildren(...rows().map(({ e }) => {
    const c = decorate(make('div', 'cell'), e);
    const icon = make('div', 'cicon');
    icon.append(iconNode(e));
    const name = make('div', 'cname');
    name.append(...[tagDots(e), make('span', 'label', e.name)].filter(Boolean));
    c.append(icon, name);
    c.title = e.name;
    return c;
  }));
}

// Column view: one column per folder on the selection's chain, plus a preview of a selected file.
// Columns whose contents didn't change keep their DOM, so a click or drag isn't interrupted.
let colCache = [];
function colChain() {
  const c = [];
  for (let x = entryByKey(anchor); x; x = x.up) c.unshift(x);
  return c;
}
function buildColumn(list, dir) {
  const col = make('div', 'col');
  col.dataset.dir = dir ? dir.key : '';
  for (const e of sorted(list)) {
    const n = decorate(make('div', 'citem'), e);
    const icon = make('span', 'icon');
    icon.innerHTML = iconHTML(e);
    n.append(...[icon, make('span', 'label', e.name), tagDots(e)].filter(Boolean));
    if (e.kind === 'directory') { const ch = make('span', 'cchev'); ch.innerHTML = I.pathchev; n.append(ch); }
    col.append(n);
  }
  return col;
}
function renderColumns(force = false) {
  const cv = $('columnview');
  if (force) colCache = [];
  const q = query();
  const a = entryByKey(anchor);
  const chain = q ? (a ? [a] : []) : colChain();
  const lists = [q ? rows().map((r) => r.e) : tree];
  const dirs = [null];
  for (const x of chain) if (x.kind === 'directory') { lists.push(x.children); dirs.push(x); }
  const els = lists.map((list, i) => {
    let c = colCache[i];
    if (!c || c.list !== list) { colCache.length = i; c = colCache[i] = { list, el: buildColumn(list, dirs[i]) }; }
    return c.el;
  });
  colCache.length = lists.length;
  const onChain = new Set(chain.map((x) => x.key));
  for (const el of els) {
    el.querySelectorAll('[data-key]').forEach((n) => {
      const k = n.dataset.key;
      n.classList.toggle('selected', selection.has(k));
      n.classList.toggle('path', !selection.has(k) && onChain.has(k));
    });
  }
  const last = chain.at(-1);
  if (last?.kind === 'file' && selection.size === 1) {
    const p = make('div', 'col colpreview');
    p.append(previewPane(last));
    els.push(p);
  }
  const kids = [...cv.children];
  els.forEach((el, i) => { if (kids[i] !== el) { if (kids[i]) cv.replaceChild(el, kids[i]); else cv.append(el); } });
  for (const k of kids.slice(els.length)) k.remove();
  if (els.length > kids.length) cv.scrollLeft = cv.scrollWidth;
}
async function loadColumn() {
  const e = entryByKey(anchor);
  if (e?.kind === 'directory' && !e.children) {
    await loadChildren(e).catch(fail);
    if (view === 'columns') renderColumns();
  }
}

// Gallery view: a large preview of the selection, a strip of every item, and an info pane.
function renderGallery(full = false) {
  const gv = $('galleryview');
  const list = rows().map((r) => r.e);
  if (!list.some((e) => e.key === anchor)) {
    anchor = list[0]?.key ?? null;
    selection = anchor ? new Set([anchor]) : new Set();
  }
  if (full || !gv.firstChild) {
    gv.innerHTML = '<div class="g-main"><div class="g-stage"></div><div class="g-strip"></div></div><div class="g-pane"></div>';
    gv.querySelector('.g-strip').append(...list.map((e) => {
      const n = decorate(make('div', 'gthumb'), e);
      n.innerHTML = iconHTML(e);
      n.title = e.name;
      return n;
    }));
  }
  gv.querySelectorAll('.gthumb').forEach((n) => n.classList.toggle('selected', selection.has(n.dataset.key)));
  const e = entryByKey(anchor);
  const stage = gv.querySelector('.g-stage'), pane = gv.querySelector('.g-pane');
  stage.replaceChildren();
  pane.replaceChildren();
  if (!e) return;
  stage.innerHTML = thumbURL(e) ? `<img src="${thumbURL(e)}" alt="" draggable="false">` : iconHTML(e);
  pane.append(previewPane(e, false));
  const thumb = gv.querySelector(`.gthumb[data-key="${CSS.escape(e.key)}"]`);
  if (thumb) {
    const strip = thumb.parentElement;
    const l = thumb.offsetLeft - strip.offsetLeft;
    if (l < strip.scrollLeft || l + thumb.offsetWidth > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = l - strip.clientWidth / 2;
  }
}

function previewPane(e, withArt = true) {
  const p = make('div', 'pane');
  if (withArt) {
    const art = make('div', 'pane-art');
    art.innerHTML = thumbURL(e) ? `<img src="${thumbURL(e)}" alt="" draggable="false">` : iconHTML(e);
    p.append(art);
  }
  p.append(make('div', 'pane-name', e.name), make('div', 'pane-sub', e.kind === 'directory' ? 'Folder' : `${kindOf(e)} – ${fmtSize(e.size)}`));
  const dots = tagDots(e);
  if (dots) p.append(dots);
  const info = make('div', 'pane-info');
  info.append(make('div', 'pane-h', 'Information'));
  for (const [k, v] of [['Kind', kindOf(e)], ['Size', e.kind === 'directory' ? '--' : fmtSize(e.size)], ['Modified', fmtDate(e.modified)]]) {
    const r = make('div', 'pane-row');
    r.append(make('span', null, k), make('span', null, v));
    info.append(r);
  }
  p.append(info);
  return p;
}

function syncSelection(scroll = false) {
  if (view === 'columns') { renderColumns(); loadColumn(); }
  else if (view === 'gallery') renderGallery();
  else document.querySelectorAll('#content [data-key]').forEach((n) => n.classList.toggle('selected', selection.has(n.dataset.key)));
  if (scroll && anchor && view !== 'gallery') document.querySelector(`#content [data-key="${CSS.escape(anchor)}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  renderChrome();
  if (!$('ql').hidden && anchor) { const e = entryByKey(anchor); if (e) quickLook(e).catch(fail); }
  if (!$('info').hidden) showInfo().catch(fail);
}

function clickSelect(key, ev) {
  const toggle = ev.metaKey || ev.ctrlKey;
  if (!ev.shiftKey && !toggle && selection.size === 1 && selection.has(key)) { anchor = key; return; }
  const order = rows().map((r) => r.e.key);
  if (ev.shiftKey && anchor && order.includes(anchor) && order.includes(key)) {
    const [a, b] = [order.indexOf(anchor), order.indexOf(key)].sort((x, y) => x - y);
    selection = new Set(order.slice(a, b + 1));
  } else if (toggle) {
    if (selection.has(key)) selection.delete(key); else selection.add(key);
    anchor = key;
  } else {
    selection = new Set([key]);
    anchor = key;
  }
  syncSelection();
}
const selectKey = (key) => { selection = new Set([key]); anchor = key; syncSelection(true); };
function selectAll() {
  selection = new Set(rows().map((r) => r.e.key));
  syncSelection();
}

async function moveSelection(key) {
  if (view === 'columns') {
    const e = entryByKey(anchor);
    if (!e) { const first = sorted(tree)[0]; return first && selectKey(first.key); }
    if (key === 'ArrowRight') {
      if (e.kind === 'directory') { const first = sorted(await loadChildren(e))[0]; if (first) selectKey(first.key); }
      return;
    }
    if (key === 'ArrowLeft') return e.up && selectKey(e.up.key);
  }
  const order = rows().map((r) => r.e);
  if (!order.length) return;
  let step;
  if (view === 'icons') {
    const cols = getComputedStyle($('iconview')).gridTemplateColumns.split(' ').length;
    step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[key];
  } else if (view === 'gallery') {
    step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[key];
  } else {
    step = { ArrowUp: -1, ArrowDown: 1 }[key];
  }
  if (!step) return;
  let i = order.findIndex((e) => e.key === anchor);
  i = i < 0 ? (step > 0 ? 0 : order.length - 1) : Math.max(0, Math.min(order.length - 1, i + step));
  selectKey(order[i].key);
}

let typed = '', typedAt = 0;
function typeSelect(ch) {
  const now = Date.now();
  typed = (now - typedAt < 1000 ? typed : '') + ch.toLowerCase();
  typedAt = now;
  const e = rows().map((r) => r.e).find((x) => x.name.toLowerCase().startsWith(typed));
  if (e) selectKey(e.key);
}

async function setView(v) {
  view = v;
  setPref('view', v);
  colCache = [];
  render();
  if (v === 'columns') await loadColumn();
  if (anchor) syncSelection(true);
}

// ---------- Open / Quick Look ----------
async function openEntry(e) {
  if (!e) return;
  if (e.kind === 'directory') return navigate([...e.dirPath, e.handle]);
  return quickLook(e);
}

let qlUrl = null;
async function quickLook(e) {
  if (!e) return;
  const body = $('ql-body');
  if (qlUrl) { URL.revokeObjectURL(qlUrl); qlUrl = null; }
  $('ql-name').textContent = e.name;
  $('ql-open').hidden = e.kind !== 'file';
  let node;
  if (e.kind === 'directory') {
    node = make('div', 'ql-meta');
    node.innerHTML = FOLDER;
    node.append(make('div', 'ql-meta-name', e.name), make('div', 'ql-meta-sub', 'Folder'));
  } else {
    const file = await e.handle.getFile();
    qlUrl = URL.createObjectURL(file);
    if (file.type.startsWith('image/')) { node = make('img'); node.src = qlUrl; }
    else if (file.type.startsWith('video/')) { node = make('video'); node.src = qlUrl; node.controls = true; node.autoplay = true; }
    else if (file.type.startsWith('audio/')) { node = make('audio'); node.src = qlUrl; node.controls = true; }
    else if (file.type === 'application/pdf') { node = make('iframe'); node.src = qlUrl; }
    else if (file.type.startsWith('text/') || TEXT_EXT.test(e.name) || file.size === 0) {
      const limit = 512 * 1024;
      node = make('pre', null, await file.slice(0, limit).text() + (file.size > limit ? '\n\n…' : ''));
    } else {
      node = make('div', 'ql-meta');
      node.innerHTML = iconHTML(e);
      node.append(make('div', 'ql-meta-name', e.name), make('div', 'ql-meta-sub', `${kindOf(e)} – ${fmtSize(file.size)}`), make('div', 'ql-meta-sub', `Modified ${fmtDate(file.lastModified)}`));
    }
  }
  body.replaceChildren(node);
  $('ql').hidden = false;
}
function closeQL() {
  $('ql').hidden = true;
  $('ql-body').replaceChildren();
  if (qlUrl) { URL.revokeObjectURL(qlUrl); qlUrl = null; }
}
const toggleQL = () => $('ql').hidden ? quickLook(entryByKey(anchor) || selectedEntries()[0]) : closeQL();

async function shareSelected() {
  const files = await Promise.all(selectedEntries().filter((e) => e.kind === 'file').map((e) => e.handle.getFile()));
  if (!navigator.canShare?.({ files })) throw finderError('These items can’t be shared.', 'Your browser can’t share these files.');
  await navigator.share({ files });
}

// ---------- Get Info ----------
let infoToken = 0;
async function folderStats(dir) {
  let size = 0, count = 0;
  for await (const h of dir.values()) {
    count++;
    if (h.kind === 'file') { try { size += (await h.getFile()).size; } catch { /* unreadable */ } }
    else { const s = await folderStats(h); size += s.size; count += s.count; }
  }
  return { size, count };
}
async function showInfo() {
  const token = ++infoToken;
  const e = entryByKey(anchor) || selectedEntries()[0];
  $('info').hidden = false;
  if (!e && (!place || tagMode)) {
    $('info-title').textContent = 'Info';
    $('info-body').replaceChildren(make('div', 'info-empty', 'Select an item to see its info.'));
    return;
  }
  const t = e || { name: cwd().name, kind: 'directory', handle: cwd(), dirPath: path.slice(0, -1), modified: null, size: null, type: '', thumb: null };
  $('info-title').textContent = `${t.name} Info`;
  const top = make('div', 'info-top');
  const art = make('div', 'info-art');
  art.innerHTML = thumbURL(t) ? `<img src="${thumbURL(t)}" alt="" draggable="false">` : iconHTML(t);
  const sizeLine = make('div', 'info-size', t.kind === 'directory' ? 'Calculating size…' : fmtSize(t.size));
  const meta = make('div', 'info-meta');
  meta.append(make('div', 'info-name', t.name), sizeLine, make('div', 'info-sub', `Modified: ${fmtDate(t.modified)}`));
  top.append(art, meta);
  const parts = [top];
  if (e) {
    const tags = make('div', 'info-tags');
    for (const tg of TAGS) {
      const d = make('button', `itag${tagsOf(e).includes(tg.id) ? ' on' : ''}`);
      d.style.background = tg.color;
      d.title = tg.name;
      d.onclick = () => toggleTag([e], tg.id);
      tags.append(d);
    }
    parts.push(tags);
  }
  const sizeVal = make('span', 'v', t.kind === 'directory' ? 'Calculating…' : `${fmtSize(t.size)}`);
  const sec = make('div', 'info-sec');
  sec.append(make('div', 'info-h', 'General:'));
  for (const [k, v] of [['Kind', kindOf(t)], ['Size', sizeVal], ['Where', t.dirPath.map((h) => h.name).join(' ▸ ') || '--'], ['Modified', fmtDate(t.modified)]]) {
    const r = make('div', 'info-row');
    r.append(make('span', 'k', `${k}:`), typeof v === 'string' ? make('span', 'v', v) : v);
    sec.append(r);
  }
  parts.push(sec);
  $('info-body').replaceChildren(...parts);
  if (t.kind === 'directory') {
    const s = await folderStats(t.handle).catch(() => null);
    if (token !== infoToken || !s) return;
    sizeLine.textContent = sizeVal.textContent = `${fmtSize(s.size)} for ${plural(s.count, 'item')}`;
  }
}
const closeInfo = () => { $('info').hidden = true; infoToken++; };

// ---------- Moving and copying (clipboard, drag and drop) ----------
async function copyInto(src, destDir, name) {
  if (src.kind === 'file') {
    const out = await (await destDir.getFileHandle(name, { create: true })).createWritable();
    await (await src.getFile()).stream().pipeTo(out);
  } else {
    const dir = await destDir.getDirectoryHandle(name, { create: true });
    for await (const child of src.values()) await copyInto(child, dir, child.name);
  }
}
async function copyName(dir, name) {
  const i = name.lastIndexOf('.');
  const base = i > 0 ? name.slice(0, i) : name, x = i > 0 ? name.slice(i) : '';
  for (let n = 1; ; n++) {
    const c = `${base} copy${n > 1 ? ` ${n}` : ''}${x}`;
    if (!(await childExists(dir, c))) return c;
  }
}
async function moveEntry(e, dest, name) {
  if (typeof e.handle.move === 'function') {
    try { await e.handle.move(dest, name); return; } catch (err) { console.warn('move() failed, copying instead', err); }
  }
  await copyInto(e.handle, dest, name);
  await e.parent.removeEntry(e.name, { recursive: true });
}

// Moves or copies entries into dest, whose handles from its place root are destPath.
async function transfer(entries, dest, destPath, mode, srcPlace = place) {
  if (!entries.length) return;
  const destPlace = places.find((p) => p.handle === destPath[0]) || place;
  await needWrite(destPath[0]);
  if (mode === 'move' && srcPlace && srcPlace !== destPlace) await needWrite(srcPlace.handle);
  const keepTags = srcPlace === place && destPlace === place;
  const done = [];
  for (const e of entries) {
    const same = await e.parent.isSameEntry(dest);
    if (mode === 'move' && same) continue;
    if (e.kind === 'directory') {
      for (const d of destPath) {
        if (await d.isSameEntry(e.handle)) throw finderError(`The folder “${e.name}” can’t be ${mode === 'move' ? 'moved' : 'copied'} into itself.`, '');
      }
    }
    let name = e.name;
    if (await childExists(dest, name)) {
      if (mode === 'copy' && same) name = await copyName(dest, name);
      else {
        const c = await macAlert({
          title: `An item named “${name}” already exists in this location. Do you want to replace it with the one you’re ${mode === 'move' ? 'moving' : 'copying'}?`,
          buttons: ['Stop', 'Keep Both', 'Replace'], cancel: 0, primary: 2,
        });
        if (c === 0) break;
        if (c === 1) name = await copyName(dest, name);
        else await dest.removeEntry(name, { recursive: true });
      }
    }
    const oldRel = keepTags ? relPath(e) : null;
    if (mode === 'move') await moveEntry(e, dest, name); else await copyInto(e.handle, dest, name);
    if (keepTags) retag(oldRel, [...destPath.slice(1).map((h) => h.name), name].join('/'), mode === 'copy');
    done.push(name);
  }
  if (!tagMode && dest === cwd() && done.length) { selection = new Set(done); anchor = done.at(-1); }
  await refresh();
  syncSelection(true);
}

function copySelection(mode) {
  const sel = topLevel(selectedEntries());
  if (!sel.length) return;
  clip = { mode, entries: sel, keys: new Set(sel.map((e) => e.key)), base: tagMode ?? path, place };
  renderItems();
  syncSelection();
}
async function paste(forceMove = false) {
  if (!clip || !place || tagMode) return;
  const c = clip;
  if (c.mode === 'cut' || forceMove) clip = null;
  await transfer(c.entries, cwd(), path, c.mode === 'cut' || forceMove ? 'move' : 'copy', c.place);
}
const pasteLabel = (verb = 'Paste') => !clip ? `${verb} Item` : clip.entries.length === 1 ? `${verb} “${clip.entries[0].name}”` : `${verb} ${clip.entries.length} Items`;
async function duplicateSelected() {
  for (const e of topLevel(selectedEntries())) await transfer([e], e.parent, e.dirPath, 'copy');
}

let dropHi = null;
function setDropHi(n) {
  if (dropHi === n) return;
  dropHi?.classList.remove('drophi');
  dropHi = n;
  n?.classList.add('drophi');
}
function makeDropTarget(n, get) {
  n.addEventListener('dragover', (ev) => {
    if (!dragged) return;
    ev.preventDefault();
    ev.stopPropagation();
    ev.dataTransfer.dropEffect = ev.altKey ? 'copy' : 'move';
    setDropHi(n);
  });
  n.addEventListener('dragleave', (ev) => { if (!n.contains(ev.relatedTarget) && dropHi === n) setDropHi(null); });
  n.addEventListener('drop', (ev) => {
    if (!dragged) return;
    ev.preventDefault();
    ev.stopPropagation();
    setDropHi(null);
    const t = get(), entries = dragged;
    dragged = null;
    transfer(entries, t.dir, t.dirPath, ev.altKey ? 'copy' : 'move').catch(fail);
  });
}
// Where a drag over the content area would drop: a folder under the pointer, else the folder on screen.
function dropTargetAt(ev) {
  if (!dragged || !place) return null;
  const n = ev.target.closest('[data-key]');
  const e = n && entryByKey(n.dataset.key);
  if (e?.kind === 'directory') return dragged.includes(e) ? null : { node: n, dir: e.handle, dirPath: [...e.dirPath, e.handle] };
  if (e && view === 'list' && e.up) return { node: $('content'), dir: e.parent, dirPath: e.dirPath };
  if (tagMode) return null;
  const col = view === 'columns' ? ev.target.closest('.col[data-dir]') : null;
  if (col?.dataset.dir) { const d = entryByKey(col.dataset.dir); if (d) return { node: col, dir: d.handle, dirPath: [...d.dirPath, d.handle] }; }
  return { node: col || $('content'), dir: cwd(), dirPath: path };
}

// ---------- Changes on disk ----------
async function newFolder() {
  if (!place || tagMode) return;
  await needWrite();
  const names = new Set(tree.map((e) => e.name.toLowerCase()));
  let name = 'untitled folder';
  for (let i = 2; names.has(name); i++) name = `untitled folder ${i}`;
  await cwd().getDirectoryHandle(name, { create: true });
  closeSearch();
  selection = new Set([name]);
  anchor = name;
  await refresh();
  syncSelection(true);
  startRename(entryByKey(name), false);
}

async function renameEntry(e, newName) {
  if (newName.includes('/') || newName === '.' || newName === '..' || (newName.startsWith('.') && !e.name.startsWith('.'))) {
    throw finderError(`The name “${newName}” can’t be used.`, 'Try using a name with fewer characters, or with no punctuation marks.');
  }
  const siblings = (e.up ? e.up.children : tagMode ? [] : tree) || [];
  if (siblings.some((x) => x !== e && x.name.toLowerCase() === newName.toLowerCase()) || (newName.toLowerCase() !== e.name.toLowerCase() && await childExists(e.parent, newName))) {
    throw finderError(`The name “${newName}” is already taken.`, 'Please choose a different name.');
  }
  await needWrite();
  const oldRel = relPath(e);
  const newRel = [...e.dirPath.slice(1).map((h) => h.name), newName].join('/');
  await moveEntry(e, e.parent, newName);
  retag(oldRel, newRel);
  const newKey = tagMode ? newRel : (e.up ? `${e.up.key}/` : '') + newName;
  if (expanded.delete(e.key)) expanded.add(newKey);
  selection = new Set([newKey]);
  anchor = newKey;
  await refresh();
  syncSelection(true);
}

async function startRename(e, askWrite = true) {
  if (!e) return;
  // Ask for edit access before showing the field, while the click or key press still counts as a user action.
  if (askWrite) await needWrite();
  const node = document.querySelector(`#content [data-key=\"${CSS.escape(e.key)}\"]`);
  const label = node?.querySelector('.label');
  if (!label) return;
  const input = make('input', 'rename-input');
  input.value = e.name;
  input.spellcheck = false;
  label.replaceWith(input);
  input.focus();
  const dot = e.kind === 'file' ? e.name.lastIndexOf('.') : -1;
  input.setSelectionRange(0, dot > 0 ? dot : e.name.length);
  let done = false;
  const finish = async (commit) => {
    if (done) return;
    done = true;
    const name = input.value.trim();
    if (!commit || !name || name === e.name) { renderItems(); syncSelection(); return; }
    try { await renameEntry(e, name); } catch (err) { renderItems(); syncSelection(); fail(err); }
  };
  input.onkeydown = (ev) => {
    ev.stopPropagation();
    if (ev.key === 'Enter') { ev.preventDefault(); finish(true); }
    if (ev.key === 'Escape') finish(false);
  };
  input.onblur = () => finish(true);
  input.onmousedown = input.ondblclick = (ev) => ev.stopPropagation();
  input.draggable = false;
  node.draggable = false;
}

async function deleteSelected() {
  const sel = topLevel(selectedEntries());
  if (!sel.length) return;
  const one = sel.length === 1;
  const choice = await macAlert({
    title: one ? `Are you sure you want to delete “${sel[0].name}”?` : `Are you sure you want to delete these ${sel.length} items?`,
    message: `${one ? 'This item' : 'These items'} will be deleted immediately. You can’t undo this action.`,
    buttons: ['Cancel', 'Delete'], cancel: 0, primary: 0, destructive: 1,
  });
  if (choice !== 1) return;
  await needWrite();
  for (const e of sel) {
    await e.parent.removeEntry(e.name, { recursive: true });
    retag(relPath(e), null);
  }
  selection = new Set();
  anchor = null;
  await refresh();
}

// ---------- Menus ----------
let menuEl = null, menuBarOpen = null;
function closeMenu() {
  menuEl?.remove();
  menuEl = null;
  menuBarOpen?.classList.remove('open');
  menuBarOpen = null;
}
// onPick, when given, is told the name of the item chosen, without file names or counts.
function showMenu(items, x, y, onPick) {
  closeMenu();
  const m = make('div', 'menu');
  for (const it of items) {
    if (it === '-') { m.append(make('div', 'menu-sep')); continue; }
    if (it.tags) {
      const row = make('div', 'menu-tags');
      for (const t of TAGS) {
        const d = make('span', `mtag${it.tags.includes(t.id) ? ' on' : ''}`);
        d.style.background = t.color;
        d.title = t.name;
        d.onclick = () => { closeMenu(); onPick?.(`Tag ${t.name}`); it.onTag(t.id); };
        row.append(d);
      }
      m.append(row);
      continue;
    }
    const row = make('div', `menu-item${it.disabled ? ' disabled' : ''}`);
    const label = make('span', 'menu-label', it.label);
    if (it.dot) { const d = make('span', 'menu-dot'); d.style.background = it.dot; label.prepend(d); }
    row.append(make('span', 'menu-check', it.checked ? '✓' : ''), label, make('span', 'menu-key', it.key || ''));
    if (!it.disabled) row.onclick = () => { closeMenu(); onPick?.(it.name || it.label.replace(/ (“.*”|\d+ Items?|Items?)$/, '')); Promise.resolve().then(it.action).catch(fail); };
    m.append(row);
  }
  document.body.append(m);
  const r = m.getBoundingClientRect();
  m.style.left = `${Math.max(4, Math.min(x, innerWidth - r.width - 4))}px`;
  m.style.top = `${y + r.height > innerHeight - 4 ? Math.max(28, y - r.height) : y}px`;
  menuEl = m;
}
function openBarMenu(t) {
  const r = t.getBoundingClientRect();
  const menu = t.textContent || 'Apple';
  showMenu(MENUS[t.dataset.menu](), r.left, r.bottom + 1, (item) => track('Click in menubar', { menu, item }));
  t.classList.add('open');
  menuBarOpen = t;
}

const tagRow = () => { const sel = selectedEntries(); return { tags: commonTags(sel), onTag: (id) => toggleTag(sel, id) }; };
function itemMenu(e) {
  const sel = selectedEntries();
  const one = sel.length === 1;
  return [
    { label: 'Open', action: () => openEntry(e) },
    '-',
    { label: 'Delete Immediately…', action: deleteSelected },
    '-',
    { label: 'Get Info', action: showInfo },
    { label: 'Rename', disabled: !one, action: () => startRename(e) },
    { label: 'Duplicate', action: duplicateSelected },
    { label: one ? `Quick Look “${e.name}”` : `Quick Look ${sel.length} Items`, action: () => quickLook(e) },
    '-',
    { label: one ? `Copy “${e.name}”` : `Copy ${sel.length} Items`, action: () => copySelection('copy') },
    { label: 'Share…', disabled: $('share').disabled, action: shareSelected },
    '-',
    tagRow(),
  ];
}
const viewItems = () => [
  { label: 'as Icons', key: '⌘1', checked: view === 'icons', action: () => setView('icons') },
  { label: 'as List', key: '⌘2', checked: view === 'list', action: () => setView('list') },
  { label: 'as Columns', key: '⌘3', checked: view === 'columns', action: () => setView('columns') },
  { label: 'as Gallery', key: '⌘4', checked: view === 'gallery', action: () => setView('gallery') },
];
const backgroundMenu = () => [
  { label: 'New Folder', disabled: !!tagMode, action: newFolder },
  '-',
  { label: 'Get Info', action: showInfo },
  '-',
  { label: pasteLabel(), disabled: !clip || !!tagMode, action: () => paste() },
  '-',
  ...viewItems(),
];
const actionMenu = () => {
  const sel = selectedEntries();
  return [
    { label: 'New Folder', key: '⇧⌘N', disabled: !!tagMode, action: newFolder },
    '-',
    { label: 'Open', disabled: !sel.length, action: () => openEntry(sel[0]) },
    { label: 'Get Info', key: '⌘I', action: showInfo },
    { label: 'Rename', disabled: sel.length !== 1, action: () => startRename(sel[0]) },
    { label: 'Duplicate', key: '⌘D', disabled: !sel.length, action: duplicateSelected },
    { label: 'Quick Look', key: 'Space', disabled: !sel.length, action: () => quickLook(sel[0]) },
    '-',
    { label: 'Copy', key: '⌘C', disabled: !sel.length, action: () => copySelection('copy') },
    { label: pasteLabel(), key: '⌘V', disabled: !clip || !!tagMode, action: () => paste() },
    '-',
    { label: 'Delete Immediately…', key: '⌥⌘⌫', disabled: !sel.length, action: deleteSelected },
    ...(sel.length ? ['-', tagRow()] : []),
  ];
};
const tagButtonMenu = () => {
  const sel = selectedEntries(), on = commonTags(sel);
  return TAGS.map((t) => ({ label: t.name, dot: t.color, checked: on.includes(t.id), action: () => toggleTag(sel, t.id) }));
};
const showHide = (name, get, set) => ({ label: `${get() ? 'Hide' : 'Show'} ${name}`, action: () => { set(!get()); render(); } });
const MENUS = {
  apple: () => [{ label: 'About This Mac', disabled: true }, '-', { label: 'System Settings…', disabled: true }, { label: 'App Store…', disabled: true }, '-', { label: 'Sleep', disabled: true }, { label: 'Restart…', disabled: true }, { label: 'Shut Down…', disabled: true }],
  finder: () => [{ label: 'About Finder', disabled: true }, '-', { label: 'Settings…', key: '⌘,', disabled: true }, '-', { label: 'Empty Trash…', key: '⇧⌘⌫', disabled: true }, '-', { label: 'Hide Finder', key: '⌘H', action: hideWindow }],
  file: () => {
    const sel = selectedEntries();
    return [
      { label: 'New Finder Window', key: '⌘N', action: showWindow },
      { label: 'New Folder', key: '⇧⌘N', disabled: !place || !!tagMode, action: newFolder },
      { label: 'Add Folder to Sidebar…', action: pickFolder },
      { label: 'Open', key: '⌘O', disabled: !sel.length, action: () => openEntry(sel[0]) },
      { label: 'Close Window', key: '⌘W', action: hideWindow },
      '-',
      { label: 'Get Info', key: '⌘I', disabled: !place, action: showInfo },
      { label: 'Rename', disabled: sel.length !== 1, action: () => startRename(sel[0]) },
      { label: 'Duplicate', key: '⌘D', disabled: !sel.length, action: duplicateSelected },
      '-',
      { label: 'Delete Immediately…', key: '⌥⌘⌫', disabled: !sel.length, action: deleteSelected },
      '-',
      { label: 'Share…', disabled: $('share').disabled, action: shareSelected },
      { label: 'Quick Look', key: '⌘Y', disabled: !sel.length, action: () => quickLook(sel[0]) },
      ...(sel.length ? ['-', tagRow()] : []),
    ];
  },
  edit: () => {
    const sel = selectedEntries();
    return [
      { label: 'Undo', key: '⌘Z', disabled: true }, { label: 'Redo', key: '⇧⌘Z', disabled: true },
      '-',
      { label: 'Cut', key: '⌘X', disabled: !sel.length, action: () => copySelection('cut') },
      { label: 'Copy', key: '⌘C', disabled: !sel.length, action: () => copySelection('copy') },
      { label: pasteLabel(), key: '⌘V', disabled: !clip || !place || !!tagMode, action: () => paste() },
      ...(clip?.mode === 'copy' ? [{ label: clip.entries.length === 1 ? 'Move Item Here' : 'Move Items Here', key: '⌥⌘V', disabled: !place || !!tagMode, action: () => paste(true) }] : []),
      { label: 'Select All', key: '⌘A', disabled: !place, action: selectAll },
    ];
  },
  view: () => [
    ...viewItems(),
    '-',
    { ...showHide('Sidebar', () => showSidebar, (v) => setPref('showSidebar', showSidebar = v)), key: '⌃⌘S' },
    { ...showHide('Path Bar', () => showPathBar, (v) => setPref('showPathBar', showPathBar = v)), key: '⌥⌘P' },
    { ...showHide('Status Bar', () => showStatusBar, (v) => setPref('showStatusBar', showStatusBar = v)), key: '⌘/' },
  ],
  go: () => [
    { label: 'Back', key: '⌘[', disabled: hIndex <= 0, action: goBack },
    { label: 'Forward', key: '⌘]', disabled: hIndex >= history.length - 1, action: goForward },
    { label: 'Enclosing Folder', key: '⌘↑', disabled: !!tagMode || path.length <= 1, action: goUp },
    '-',
    ...places.map((p) => ({ label: p.handle.name, name: 'Favorite folder', action: () => openPlace(p) })),
  ],
  window: () => [{ label: 'Minimize', key: '⌘M', action: minimizeWindow }, { label: 'Zoom', action: zoomWindow }, '-', { label: $('title').textContent, name: 'Finder window', checked: !$('window').hidden, action: showWindow }],
  help: () => [{ label: 'macOS Help', disabled: true }],
};

document.querySelectorAll('[data-menu]').forEach((t) => {
  t.onmousedown = (ev) => {
    ev.preventDefault();
    if (menuBarOpen === t) return closeMenu();
    openBarMenu(t);
    track('Click in menubar', { menu: t.textContent || 'Apple' });
  };
  t.onmouseenter = () => { if (menuBarOpen && menuBarOpen !== t) openBarMenu(t); };
});

// ---------- Window management ----------
function setActive(v) {
  active = v;
  $('window').classList.toggle('inactive', !v);
}
function hideWindow() { closeQL(); closeInfo(); $('window').hidden = true; }
function showWindow() { if (minTile) return restoreWindow(); $('window').hidden = false; setActive(true); }
let savedRect = null;
function zoomWindow() {
  const w = $('window');
  if (savedRect) { Object.assign(w.style, savedRect); savedRect = null; return; }
  savedRect = { left: w.style.left, top: w.style.top, width: w.style.width, height: w.style.height };
  Object.assign(w.style, { left: '0px', top: '25px', width: `${innerWidth}px`, height: `${innerHeight - 25}px` });
}
function placeWindow() {
  const w = $('window');
  const W = Math.min(1020, innerWidth - 80), H = Math.min(640, innerHeight - 25 - 110);
  Object.assign(w.style, { width: `${W}px`, height: `${H}px`, left: `${Math.round((innerWidth - W) / 2)}px`, top: `${Math.max(40, Math.round(25 + (innerHeight - 25 - 90 - H) / 2))}px` });
}
function dragWith(ev, onMove) {
  ev.preventDefault();
  const move = (e) => onMove(e);
  const up = () => { removeEventListener('mousemove', move); removeEventListener('mouseup', up); };
  addEventListener('mousemove', move);
  addEventListener('mouseup', up);
}
document.querySelectorAll('#window .drag').forEach((d) => {
  d.addEventListener('mousedown', (ev) => {
    if (ev.button !== 0 || ev.target.closest('button, input')) return;
    const w = $('window'), r = w.getBoundingClientRect();
    const dx = ev.clientX - r.left, dy = ev.clientY - r.top;
    savedRect = null;
    dragWith(ev, (e) => { w.style.left = `${e.clientX - dx}px`; w.style.top = `${Math.max(25, e.clientY - dy)}px`; });
  });
  d.addEventListener('dblclick', (ev) => { if (!ev.target.closest('button, input')) zoomWindow(); });
});
$('resize').addEventListener('mousedown', (ev) => {
  const w = $('window'), r = w.getBoundingClientRect();
  dragWith(ev, (e) => {
    w.style.width = `${Math.max(620, e.clientX - r.left)}px`;
    w.style.height = `${Math.max(360, e.clientY - r.top)}px`;
  });
});
for (const [panelId, headSel] of [['ql', '.ql-head'], ['info', '.info-head']]) {
  document.querySelector(headSel).addEventListener('mousedown', (ev) => {
    if (ev.target.closest('button')) return;
    const q = $(panelId), r = q.getBoundingClientRect();
    const dx = ev.clientX - r.left, dy = ev.clientY - r.top;
    dragWith(ev, (e) => Object.assign(q.style, { left: `${e.clientX - dx}px`, top: `${Math.max(25, e.clientY - dy)}px`, right: 'auto', transform: 'none' }));
  });
}

// ---------- Events ----------
// One "Click in finder" per click on a window control or a menu item chosen in the window. Clicks on files
// only select them, so they aren't counted; double-clicks count as "Open item".
const finderMenuPick = (area) => (control) => track('Click in finder', { area, control });
$('window').addEventListener('click', (ev) => {
  const n = ev.target.closest('.traffic .tl, #toolbar .tb, .side-item, .lhead [data-sort], #open-folder-2');
  if (!n) return;
  const area = n.closest('.traffic') ? 'Window controls' : n.closest('#toolbar') ? 'Toolbar' : n.closest('#sidebar') ? 'Sidebar' : n.closest('.lhead') ? 'List header' : 'Empty window';
  const control = n.dataset.soon || n.dataset.sort || (n.id.startsWith('open-folder') ? 'Open Folder…' : null)
    || (n.classList.contains('tag') ? `Tag ${n.textContent}` : n.classList.contains('side-item') ? 'Favorite folder' : n.title);
  track('Click in finder', { area, control });
});
$('open-folder').onclick = $('open-folder-2').onclick = pickFolder;
$('back').onclick = () => goBack()?.catch?.(fail);
$('forward').onclick = () => goForward()?.catch?.(fail);
$('tl-close').onclick = hideWindow;
$('tl-min').onclick = minimizeWindow;
$('tl-zoom').onclick = zoomWindow;
$('dock-finder').onclick = () => { track('Click dock icon', { app: 'Finder' }); showWindow(); };
// ---------- Dock ----------
const dock = document.querySelector('.dock');
const dockApps = () => [...dock.querySelectorAll('.dock-app[data-url]')];
// Apps keep the order they were dragged into, as in the real Dock. Removed apps come back on reload.
{
  const order = pref('dockOrder', []), sep = dock.querySelector('.dock-sep');
  const rank = (a) => { const i = order.indexOf(a.dataset.name); return i < 0 ? order.length : i; };
  dockApps().sort((a, b) => rank(a) - rank(b)).forEach((a) => sep.before(a));
}
// Clips a glass layer to a path and gives it a 1pt rim, brighter on its outer half.
function glassShape(el, d, w, h) {
  const rim = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" fill="none" stroke="#000"><path d="${d}" stroke-width="2" stroke-opacity=".6"/><path d="${d}"/></svg>`;
  el.style.setProperty('--shape', `path('${d}')`);
  el.style.setProperty('--rim', `url("data:image/svg+xml,${encodeURIComponent(rim)}")`);
}
// Name tooltips: one shape for capsule and pointer, so the glass has no seam where they meet.
function addDockTip(app) {
  const tip = app.appendChild(make('span', 'dock-tip', app.dataset.name));
  const w = tip.offsetWidth, c = w / 2;
  glassShape(tip, `M13 0H${w - 13}A13 13 0 0 1 ${w - 13} 26H${c + 13}C${c + 9.5} 26 ${c + 8.5} 26.4 ${c + 7.5} 27L${c + 1.25} 32Q${c} 33.2 ${c - 1.25} 32L${c - 7.5} 27C${c - 8.5} 26.4 ${c - 9.5} 26 ${c - 13} 26H13A13 13 0 0 1 13 0Z`, w, 33);
}
dock.querySelectorAll('.dock-app').forEach(addDockTip);

// Apps opened this session, and apps set to open at login, keep their running dot until they're quit.
const dockRunning = new Set(JSON.parse(sessionStorage.getItem('dockRunning') || JSON.stringify(pref('dockLogin', []))));
dockApps().forEach((a) => a.classList.toggle('running', dockRunning.has(a.dataset.name)));
// setRunning and launchDockApp are function declarations that use no module state, so the phone and
// unsupported-browser notices can wire up the Dock before the rest of the app stops loading.
function setRunning(app, on) {
  app.classList.toggle('running', on);
  const names = [...document.querySelectorAll('.dock-app.running[data-url]')].map((a) => a.dataset.name);
  sessionStorage.setItem('dockRunning', JSON.stringify(names));
}
// Opening a Dock app launches it: one bounce, starting 35ms after the click, and its running dot appears
// 0.18s after the click. A running app just opens again, without bouncing. The apps aren't links, so Chrome
// shows no URL bubble on hover; every app opens in this tab once its bounce lands.
let dockDragEnd = 0;
dockApps().forEach((app) => app.addEventListener('click', () => { if (Date.now() - dockDragEnd >= 100) launchDockApp(app); }));
dock.querySelector('.dock-app[data-name="Trash"]').addEventListener('click', () => track('Click dock icon', { app: 'Trash' }));
function launchDockApp(app) {
  track('Click dock icon', { app: app.dataset.name });
  const launch = !app.classList.contains('running');
  if (launch) {
    app.classList.add('launching');
    app.addEventListener('animationend', () => app.classList.remove('launching'), { once: true });
    setTimeout(() => setRunning(app, true), 180);
  }
  setTimeout(() => { location.href = app.dataset.url; }, launch ? 745 : 0);
}

// Dragging an app along the Dock moves it; the others slide out of its way.
dock.addEventListener('mousedown', (ev) => {
  const app = ev.target.closest('.dock-app[data-url]');
  if (!app || ev.button) return;
  const x0 = ev.clientX, y0 = ev.clientY, r0 = app.getBoundingClientRect(), gx = x0 - r0.left, gy = y0 - r0.top;
  let dragging = false;
  const move = (e) => {
    if (!dragging && Math.hypot(e.clientX - x0, e.clientY - y0) < 4) return;
    dragging = true;
    app.classList.add('dragging');
    const others = dockApps().filter((a) => a !== app);
    const next = others.find((a) => { const r = a.getBoundingClientRect(); return e.clientX < r.left + r.width / 2; }) || dock.querySelector('.dock-sep');
    if (app.nextElementSibling !== next) {
      const was = new Map(others.map((a) => [a, a.getBoundingClientRect().left]));
      next.before(app);
      for (const [a, x] of was) {
        const dx = x - a.getBoundingClientRect().left;
        if (dx) a.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 250, easing: 'ease-out' });
      }
    }
    const d = dock.getBoundingClientRect();
    app.style.transform = `translate(${e.clientX - gx - d.left - app.offsetLeft}px, ${e.clientY - gy - d.top - app.offsetTop}px)`;
  };
  const up = () => {
    removeEventListener('mousemove', move);
    removeEventListener('mouseup', up);
    if (!dragging) return;
    dockDragEnd = Date.now();
    app.classList.remove('dragging');
    const from = app.style.transform;
    app.style.transform = '';
    app.animate([{ transform: from }, { transform: 'none' }], { duration: 250, easing: 'ease-out' });
    localStorage.setItem('dockOrder', JSON.stringify(dockApps().map((a) => a.dataset.name)));
  };
  addEventListener('mousemove', move);
  addEventListener('mouseup', up);
});

function removeFromDock(app) {
  app.animate([{ opacity: 1, width: '56px' }, { opacity: 0, width: '0px', padding: '10px 0' }], { duration: 250, easing: 'ease-in' }).finished.then(() => app.remove());
}

// Right-click (or Control-click) menus: the real Dock's items, in a glass bubble whose pointer ends 15pt above
// the Dock, 27.5pt in from the menu's left edge. The pressed icon stays dark while its menu is open.
const find = () => { showWindow(); openSearch(); };
function dockMenu(app) {
  if (app.id === 'dock-finder') return [
    { label: 'New Finder Window', action: showWindow }, { label: 'New Smart Folder', action: find }, { label: 'Find…', action: find }, '-',
    { label: 'Go to Folder…', action: pickFolder }, { label: 'Connect to Server…', action: () => macAlert({ title: 'Connecting to servers isn’t available in the browser.', message: 'Use Go to Folder to open a folder on your computer.' }) }, '-',
    { label: 'Show All Windows', action: showWindow }, { label: 'Hide', disabled: $('window').hidden, action: hideWindow }];
  if (app.dataset.name === 'Trash') return [{ label: 'Open', action: showWindow }, '-', { label: 'Empty Trash', disabled: true }];
  if (!app.dataset.url) return null;
  const login = pref('dockLogin', []), atLogin = login.includes(app.dataset.name);
  const toggleLogin = () => localStorage.setItem('dockLogin', JSON.stringify(atLogin ? login.filter((n) => n !== app.dataset.name) : [...login, app.dataset.name]));
  const options = { label: 'Options', sub: [{ label: 'Remove from Dock', action: () => removeFromDock(app) }, { label: 'Open at Login', checked: atLogin, action: toggleLogin }, { label: 'Show in Finder', action: showWindow }] };
  return app.classList.contains('running')
    ? [options, '-', { label: 'Show Recents', action: () => {} }, { label: 'Hide', disabled: true }, { label: 'Quit', action: () => setRunning(app, false) }]
    : [options, '-', { label: 'Show Recents', action: () => {} }, { label: 'Open', action: () => app.click() }];
}
// Rounded 12pt body; with a pointer at x = c, a 10pt neck below it.
function shapeDockMenu(m, c) {
  const w = m.offsetWidth, h = m.offsetHeight, r = 12;
  const neck = c == null ? '' : `H${c + 14}C${c + 11} ${h} ${c + 10} ${h + 1} ${c + 9} ${h + 2.5}L${c + 2} ${h + 9}Q${c} ${h + 10.6} ${c - 2} ${h + 9}L${c - 9} ${h + 2.5}C${c - 10} ${h + 1} ${c - 11} ${h} ${c - 14} ${h}`;
  m.firstChild.style.height = `${h + 11}px`;
  glassShape(m.firstChild, `M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}${neck}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z`, w, h + 11);
}
function dockMenuEl(items) {
  const m = make('div', 'menu dock-menu');
  m.append(make('div', 'dock-glass'));
  let sub = null;
  for (const it of items) {
    if (it === '-') { m.append(make('div', 'menu-sep')); continue; }
    const row = m.appendChild(make('div', `menu-item${it.disabled ? ' disabled' : ''}`));
    row.append(make('span', 'menu-label', it.label));
    if (it.checked) row.prepend(make('span', 'dock-check', '✓'));
    row.onmouseenter = () => {
      if (sub && sub.owner !== row) { sub.owner.classList.remove('open'); sub.remove(); sub = null; }
      if (!it.sub || sub) return;
      sub = m.appendChild(dockMenuEl(it.sub));
      sub.owner = row;
      sub.classList.add('sub');
      sub.style.left = `${m.offsetWidth - 5}px`;
      shapeDockMenu(sub);
      row.classList.add('open');
    };
    if (it.sub) { m.classList.add('has-sub'); row.append(make('span', 'dock-chev')); row.lastChild.innerHTML = I.forward; }
    else if (!it.disabled) row.onclick = () => { closeMenu(); Promise.resolve().then(it.action).catch(fail); };
  }
  return m;
}
dock.addEventListener('contextmenu', (ev) => {
  const app = ev.target.closest('.dock-app'), items = app && dockMenu(app);
  if (!items) return;
  closeMenu();
  const m = document.body.appendChild(dockMenuEl(items));
  const a = app.getBoundingClientRect(), w = m.offsetWidth, cx = a.left + a.width / 2;
  const left = Math.max(4, Math.min(cx - 27.5, innerWidth - w - 4));
  Object.assign(m.style, { left: `${left}px`, top: `${dock.getBoundingClientRect().top - 15.25 - 9.8 - m.offsetHeight}px` });
  shapeDockMenu(m, cx - left);
  app.classList.add('menu-open');
  // closeMenu() removes the menu wherever it was opened from; that's when the icon is released.
  m.remove = () => { app.classList.remove('menu-open'); Element.prototype.remove.call(m); };
  menuEl = m;
});

// Minimise: the window pours into a thumbnail of itself, badged with Finder, between the separator and
// Trash, in about half a second; clicking the thumbnail (or Finder) pours it back out.
let minTile = null;
function genie(wr, t) {
  const W = wr.width, H = wr.height, l = t.left - wr.left, r = t.right - wr.left;
  const poly = (bl, br) => `polygon(0px 0px, ${W}px 0px, ${br}px ${H}px, ${bl}px ${H}px)`;
  return [
    { offset: 0, clipPath: poly(0, W), transform: 'none', easing: 'ease-in-out' },
    { offset: 0.33, clipPath: poly(l, r), transform: 'none', easing: 'cubic-bezier(.4, 0, .7, 1)' },
    { offset: 1, clipPath: poly(0, W), transform: `translate(${t.left - wr.left}px, ${t.top - wr.top}px) scale(${t.width / W}, ${t.height / H})` },
  ];
}
function minimizeWindow() {
  const win = $('window');
  if (win.hidden || minTile) return;
  closeQL();
  closeInfo();
  const wr = win.getBoundingClientRect(), s = Math.min(52 / wr.width, 52 / wr.height);
  const snap = win.cloneNode(true);
  snap.removeAttribute('id');
  snap.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
  snap.inert = true;
  Object.assign(snap.style, { left: '0', top: '0', transform: `scale(${s})`, transformOrigin: '0 0' });
  const thumb = make('div', 'dock-thumb');
  Object.assign(thumb.style, { width: `${wr.width * s}px`, height: `${wr.height * s}px` });
  thumb.append(snap);
  const tile = minTile = make('div', 'dock-app dock-min');
  tile.dataset.name = $('title').textContent;
  tile.append(thumb, Object.assign(make('img', 'dock-badge'), { src: 'dock/finder.png', alt: '' }));
  tile.onclick = () => { track('Click dock icon', { app: 'Minimized window' }); restoreWindow(); };
  dock.lastElementChild.before(tile);
  addDockTip(tile);
  const t = thumb.getBoundingClientRect();
  tile.animate([{ width: '0px', padding: '10px 0' }, { width: '56px' }], { duration: 300, easing: 'ease-out' });
  win.style.transformOrigin = '0 0';
  const anim = win.animate(genie(wr, t), { duration: 600, fill: 'forwards' });
  anim.finished.then(() => { win.hidden = true; anim.cancel(); });
}
function restoreWindow() {
  const win = $('window'), tile = minTile;
  minTile = null;
  const t = tile.querySelector('.dock-thumb').getBoundingClientRect();
  win.hidden = false;
  setActive(true);
  const back = genie(win.getBoundingClientRect(), t).reverse().map(({ easing, ...k }) => ({ ...k, offset: 1 - k.offset }));
  win.animate(back, { duration: 600, easing: 'ease-out' });
  tile.animate([{ width: '56px' }, { width: '0px', padding: '10px 0' }], { duration: 300, delay: 230, easing: 'ease-in' }).finished.then(() => tile.remove());
}
document.querySelectorAll('.viewseg [data-view]').forEach((b) => { b.onclick = () => setView(b.dataset.view).catch(fail); });
// Icon size slider in the status bar, like Finder's: scales icon view and is remembered.
function setIconSize(px) {
  const z = $('iconsize');
  z.value = px;
  z.style.setProperty('--p', `${((px - z.min) / (z.max - z.min)) * 100}%`);
  $('iconview').style.setProperty('--isz', `${px}px`);
  localStorage.setItem('iconSize', JSON.stringify(+px));
}
setIconSize(pref('iconSize', 69));
$('iconsize').oninput = (e) => setIconSize(+e.target.value);
$('share').onclick = () => shareSelected().catch(fail);
$('tag').onclick = () => { const r = $('tag').getBoundingClientRect(); showMenu(tagButtonMenu(), r.left, r.bottom + 4, finderMenuPick('Tags menu')); };
$('group').onclick = () => {
  const r = $('group').getBoundingClientRect();
  const by = (key, label) => ({ label, checked: sort.key === key, action: () => { sort = { key, asc: key === 'name' || key === 'kind' ? true : false }; render(); } });
  showMenu([{ label: 'Sort By', disabled: true }, by('name', 'Name'), by('kind', 'Kind'), by('modified', 'Date Modified'), by('size', 'Size')], r.left, r.bottom + 6, finderMenuPick('Sort menu'));
};
document.querySelectorAll('[data-soon]').forEach((n) => {
  n.onclick = () => macAlert({ title: `${n.dataset.soon} isn’t available in the browser.`, message: 'Web pages can only see the folders you open. Use Open Folder… to add one to the sidebar.' });
});
$('action').onclick = () => { const r = $('action').getBoundingClientRect(); showMenu(actionMenu(), r.left, r.bottom + 6, finderMenuPick('Action menu')); };
$('ql-close').onclick = closeQL;
$('ql-open').onclick = () => qlUrl && window.open(qlUrl, '_blank');
$('info-close').onclick = closeInfo;

// Easter egg: the menu-bar battery is at 1%, and clicking it warns you like macOS's low-battery alert.
const LOW_BATTERY = '<svg viewBox="0 0 64 64"><rect x="5" y="19" width="48" height="26" rx="8" fill="none" stroke="currentColor" stroke-width="3"/><rect x="9.5" y="23.5" width="5" height="17" rx="3" fill="#ff3b30"/><path d="M56.5 27v10a5 5 0 0 0 0-10z" fill="currentColor"/></svg>';
const battery = document.querySelector('.mb-icon.battery');
battery.onclick = async () => {
  if (battery.classList.contains('open')) return;
  track('Click in menubar', { menu: 'Battery' });
  battery.classList.add('open');
  await macAlert({ icon: LOW_BATTERY, title: 'if you dont get a charger NOW this webpage will DIE', message: 'Battery Level: 1%' });
  battery.classList.remove('open');
};
const STATUS_ITEMS = { wifi: 'Wi-Fi', search: 'Spotlight', cc: 'Control Center' };
document.querySelectorAll('.mb-right [data-icon]').forEach((n) => {
  if (STATUS_ITEMS[n.dataset.icon]) n.addEventListener('click', () => track('Click in menubar', { menu: STATUS_ITEMS[n.dataset.icon] }));
});
$('clock').addEventListener('click', () => track('Click in menubar', { menu: 'Clock' }));

function openSearch() {
  $('search').classList.add('open');
  $('filter').hidden = false;
  $('filter').focus();
}
function closeSearch() {
  $('filter').value = '';
  $('filter').hidden = true;
  $('search').classList.remove('open');
}
$('search-btn').onclick = openSearch;
$('filter').oninput = () => { renderItems(); syncSelection(); };
$('filter').onblur = () => { if (!$('filter').value) closeSearch(); };

document.querySelectorAll('.lhead [data-sort]').forEach((th) => {
  th.onclick = () => {
    sort = { key: th.dataset.sort, asc: sort.key === th.dataset.sort ? !sort.asc : true };
    render();
  };
});

const content = $('content');
let pendingSingle = null;
content.addEventListener('mousedown', (ev) => {
  pendingSingle = null;
  if (ev.target.closest('.disc, input, .lhead, .empty, .g-stage, .g-pane, .colpreview')) return;
  let n = ev.target.closest('[data-key]');
  // In icon view only the icon and its name are hits; the space around them starts a selection rectangle.
  if (n && view === 'icons' && !ev.target.closest('.cicon, .cname')) n = null;
  // In list view a drag from a row's blank area draws a rectangle too, but a plain click still selects the row.
  if (n && view === 'list' && ev.button === 0 && !ev.shiftKey && !ev.metaKey && !ev.ctrlKey && !ev.target.closest('.icon, .label') && !selection.has(n.dataset.key)) return startMarquee(ev, n.dataset.key);
  if (!n) {
    if (ev.button !== 0) return;
    const col = view === 'columns' ? ev.target.closest('.col[data-dir]') : null;
    if (col?.dataset.dir) return selectKey(col.dataset.dir);
    if (place && (view === 'icons' || view === 'list')) return startMarquee(ev);
    if (selection.size) { selection = new Set(); anchor = null; syncSelection(); }
    return;
  }
  const key = n.dataset.key;
  if (ev.button === 2 && selection.has(key)) return;
  // Pressing on part of a multiple selection keeps it, so the whole selection can be dragged.
  if (ev.button === 0 && selection.has(key) && selection.size > 1 && !ev.shiftKey && !ev.metaKey && !ev.ctrlKey) { pendingSingle = key; return; }
  clickSelect(key, ev);
});
// Drag-to-select, as in Finder: items under the rectangle are selected while it is drawn.
// Shift adds to the selection and ⌘ toggles; the content scrolls when the pointer leaves it.
function startMarquee(ev, clickKey = null) {
  ev.preventDefault();
  content.focus({ preventScroll: true });
  const base = ev.shiftKey || ev.metaKey || ev.ctrlKey ? new Set(selection) : new Set();
  const toggle = ev.metaKey || ev.ctrlKey;
  const origin = () => content.getBoundingClientRect();
  const toContent = (x, y) => { const o = origin(); return [x - o.left + content.scrollLeft, y - o.top + content.scrollTop]; };
  const [sx, sy] = toContent(ev.clientX, ev.clientY);
  const o0 = origin();
  // Item boxes in content coordinates, measured once; icon cells are refined to their icon and name below.
  const items = [...content.querySelectorAll(view === 'list' ? '#rows .row' : '#iconview .cell')].map((node) => {
    const r = node.getBoundingClientRect();
    return { node, key: node.dataset.key, l: r.left - o0.left + content.scrollLeft, t: r.top - o0.top + content.scrollTop, r: r.right - o0.left + content.scrollLeft, b: r.bottom - o0.top + content.scrollTop };
  });
  const box = make('div', 'marquee');
  let cx = ev.clientX, cy = ev.clientY, shown = false, frame = 0, done = false;
  if (!base.size && selection.size && !clickKey) { selection = new Set(); anchor = null; syncSelection(); }
  const hit = (it, l, t, r, b) => {
    if (it.r < l || it.l > r || it.b < t || it.t > b) return false;
    if (view === 'list') return true;
    const o = origin();
    return [...it.node.querySelectorAll('.cicon, .cname')].some((p) => {
      const q = p.getBoundingClientRect();
      const pl = q.left - o.left + content.scrollLeft, pt = q.top - o.top + content.scrollTop;
      return pl <= r && pl + q.width >= l && pt <= b && pt + q.height >= t;
    });
  };
  const update = () => {
    frame = 0;
    if (done) return;
    // Scroll while the pointer is above or below the content, faster the further out it is.
    const o = origin();
    const over = cy < o.top ? cy - o.top : cy > o.bottom ? cy - o.bottom : 0;
    if (over) content.scrollTop += Math.max(-40, Math.min(40, over / 2));
    const [x, y] = toContent(cx, cy);
    const l = Math.max(0, Math.min(sx, x)), t = Math.max(0, Math.min(sy, y));
    const r = Math.min(content.scrollWidth, Math.max(sx, x)), b = Math.min(content.scrollHeight, Math.max(sy, y));
    if (!shown) {
      if (Math.abs(x - sx) < 3 && Math.abs(y - sy) < 3) return;
      shown = true;
      if (clickKey && selection.size) { selection = new Set(); syncSelection(); }
      content.append(box);
    }
    Object.assign(box.style, { left: `${l}px`, top: `${t}px`, width: `${r - l}px`, height: `${b - t}px` });
    const next = new Set(base);
    let last = null;
    for (const it of items) {
      if (!hit(it, l, t, r, b)) continue;
      last = it.key;
      if (toggle && base.has(it.key)) next.delete(it.key); else next.add(it.key);
    }
    for (const it of items) {
      const on = next.has(it.key);
      if (on !== selection.has(it.key)) it.node.classList.toggle('selected', on);
    }
    selection = next;
    if (last) anchor = last;
    renderStatus();
    if (over) frame = requestAnimationFrame(update);
  };
  const move = (e) => { cx = e.clientX; cy = e.clientY; if (!frame) frame = requestAnimationFrame(update); };
  const scroll = () => { if (!frame) frame = requestAnimationFrame(update); };
  const up = () => {
    done = true;
    cancelAnimationFrame(frame);
    removeEventListener('mousemove', move);
    removeEventListener('mouseup', up);
    content.removeEventListener('scroll', scroll);
    box.remove();
    if (!shown && clickKey) return clickSelect(clickKey, ev);
    if (!selection.has(anchor)) anchor = [...selection].at(-1) ?? null;
    syncSelection();
  };
  addEventListener('mousemove', move);
  addEventListener('mouseup', up);
  content.addEventListener('scroll', scroll);
}
content.addEventListener('click', (ev) => {
  const n = ev.target.closest('[data-key]');
  if (pendingSingle && n?.dataset.key === pendingSingle) clickSelect(pendingSingle, {});
  pendingSingle = null;
});
content.addEventListener('dblclick', (ev) => {
  const n = ev.target.closest('[data-key]');
  if (!n || ev.target.closest('.disc, input')) return;
  const e = entryByKey(n.dataset.key);
  if (e) track('Open item', { kind: e.kind === 'directory' ? 'Folder' : 'File', view });
  openEntry(e).catch(fail);
});
content.addEventListener('contextmenu', (ev) => {
  ev.preventDefault();
  if (!place || ev.target.closest('input')) return;
  const n = ev.target.closest('[data-key]');
  if (n) {
    if (!selection.has(n.dataset.key)) clickSelect(n.dataset.key, {});
    showMenu(itemMenu(entryByKey(n.dataset.key)), ev.clientX, ev.clientY, finderMenuPick('Item menu'));
  } else {
    if (selection.size) { selection = new Set(); syncSelection(); }
    showMenu(backgroundMenu(), ev.clientX, ev.clientY, finderMenuPick('Background menu'));
  }
});

content.addEventListener('dragstart', (ev) => {
  pendingSingle = null;
  const n = ev.target.closest?.('[data-key]');
  if (!n) return;
  if (!selection.has(n.dataset.key)) clickSelect(n.dataset.key, {});
  dragged = topLevel(selectedEntries());
  ev.dataTransfer.effectAllowed = 'copyMove';
  ev.dataTransfer.setData('text/plain', dragged.map((e) => e.name).join('\n'));
});
content.addEventListener('dragover', (ev) => {
  if (!dragged) return;
  ev.stopPropagation();
  const t = dropTargetAt(ev);
  const copy = ev.altKey;
  if (!t || (!copy && dragged.every((e) => e.parent === t.dir))) { setDropHi(null); return; }
  ev.preventDefault();
  ev.dataTransfer.dropEffect = copy ? 'copy' : 'move';
  setDropHi(t.node);
});
content.addEventListener('drop', (ev) => {
  if (!dragged) return;
  ev.preventDefault();
  ev.stopPropagation();
  setDropHi(null);
  const t = dropTargetAt(ev), entries = dragged;
  dragged = null;
  if (t) transfer(entries, t.dir, t.dirPath, ev.altKey ? 'copy' : 'move').catch(fail);
});
document.addEventListener('dragend', () => { dragged = null; setDropHi(null); });
document.addEventListener('contextmenu', (ev) => { if (!ev.target.closest('input, pre')) ev.preventDefault(); });

document.addEventListener('mousedown', (ev) => {
  if (menuEl && !menuEl.contains(ev.target) && !ev.target.closest('[data-menu]')) closeMenu();
  if (ev.target.closest('#window')) setActive(true);
  else if (!ev.target.closest('.menu, .alert-overlay, .ql, .info, .menubar, .dock')) setActive(false);
}, true);
addEventListener('blur', closeMenu);
addEventListener('resize', closeMenu);

document.addEventListener('keydown', (ev) => {
  if (document.querySelector('.alert-overlay')) return;
  if (menuEl) {
    if (ev.key === 'Escape') { ev.preventDefault(); closeMenu(); }
    return;
  }
  if (ev.target.matches('input')) {
    if (ev.target.id === 'filter' && ev.key === 'Escape') { closeSearch(); renderItems(); syncSelection(); }
    return;
  }
  const mod = ev.metaKey || ev.ctrlKey;
  const k = ev.key, code = ev.code;
  const run = (fn) => { ev.preventDefault(); Promise.resolve().then(fn).catch(fail); };
  const arrows = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
  if (!$('ql').hidden) {
    if (k === 'Escape' || k === ' ' || (mod && code === 'KeyY')) run(closeQL);
    else if (arrows.includes(k) && !mod) run(() => moveSelection(k));
    return;
  }
  if (!place || $('window').hidden) {
    if (mod && code === 'KeyO') run(pickFolder);
    return;
  }
  if (mod && !ev.shiftKey && ['1', '2', '3', '4'].includes(k)) run(() => setView(['icons', 'list', 'columns', 'gallery'][+k - 1]));
  else if (mod && code === 'KeyA') run(selectAll);
  else if (mod && code === 'KeyC') run(() => copySelection('copy'));
  else if (mod && code === 'KeyX') run(() => copySelection('cut'));
  else if (mod && code === 'KeyV') run(() => paste(ev.altKey));
  else if (mod && code === 'KeyI') run(showInfo);
  else if (mod && code === 'KeyD') run(duplicateSelected);
  else if (mod && code === 'KeyF') run(openSearch);
  else if (mod && ev.altKey && code === 'KeyP') run(() => { setPref('showPathBar', showPathBar = !showPathBar); render(); });
  else if (mod && code === 'Slash') run(() => { setPref('showStatusBar', showStatusBar = !showStatusBar); render(); });
  else if (mod && ev.shiftKey && code === 'Period') run(() => { showHidden = !showHidden; return refresh(); });
  else if (mod && ev.shiftKey && code === 'KeyN') run(newFolder);
  else if (mod && k === 'ArrowUp') run(goUp);
  else if (mod && (k === 'ArrowDown' || code === 'KeyO')) run(() => openEntry(entryByKey(anchor) || selectedEntries()[0]));
  else if (mod && code === 'KeyY') run(toggleQL);
  else if ((mod && (k === 'Backspace' || k === 'Delete')) || k === 'Delete') run(deleteSelected);
  else if (mod && code === 'BracketLeft') run(goBack);
  else if (mod && code === 'BracketRight') run(goForward);
  else if (k === 'Escape' && !$('info').hidden) run(closeInfo);
  else if (k === 'Escape' && clip?.mode === 'cut') run(() => { clip = null; renderItems(); syncSelection(); });
  else if (view === 'list' && !mod && (k === 'ArrowRight' || k === 'ArrowLeft')) run(async () => { for (const e of selectedEntries()) await toggleExpand(e, k === 'ArrowRight'); syncSelection(); });
  else if (arrows.includes(k) && !mod) run(() => moveSelection(k));
  else if (k === 'Enter' && selection.size === 1) run(() => startRename(selectedEntries()[0]));
  else if (k === ' ' && Date.now() - typedAt > 1000 && selection.size) run(toggleQL);
  else if (k.length === 1 && !mod && !ev.altKey) run(() => typeSelect(k));
});

// Pick up changes made outside the app when the tab regains focus.
addEventListener('focus', () => place && !dragged && !document.querySelector('.rename-input') && refresh().catch(fail));

// Files dragged in from the computer: a folder dropped on the sidebar (or with nothing open) is added
// to the sidebar; anything dropped on an open folder is copied into it.
const win = $('window');
win.addEventListener('dragover', (ev) => { if (dragged) return; ev.preventDefault(); win.classList.add('dragover'); });
win.addEventListener('dragleave', (ev) => { if (!win.contains(ev.relatedTarget)) win.classList.remove('dragover'); });
win.addEventListener('drop', async (ev) => {
  ev.preventDefault();
  win.classList.remove('dragover');
  if (dragged) { dragged = null; setDropHi(null); return; }
  // Chrome refuses system folders (the home folder, Downloads, /Applications…): it shows its own
  // "can't open this folder" dialog and then rejects with AbortError. A drop has no picker to cancel,
  // so that AbortError always means a blocked folder; say so instead of failing silently.
  const pending = [...ev.dataTransfer.items].filter((i) => i.kind === 'file').map((i) => {
    const name = i.getAsFile()?.name;
    return i.getAsFileSystemHandle?.().catch((err) => {
      throw err.name !== 'AbortError' ? err : finderError(
        `The folder “${name}” can’t be opened because your browser doesn’t allow websites to open system folders.`,
        `Choose a folder inside “${name}” instead.`);
    });
  });
  const onSidebar = !!ev.target.closest('#sidebar');
  try {
    const handles = (await Promise.all(pending)).filter(Boolean);
    if (!handles.length) return;
    if (!place || onSidebar) {
      const dir = handles.find((h) => h.kind === 'directory');
      if (dir) return await addPlace(dir, 'Drop');
      throw finderError('Drop a folder to add it to the sidebar.', 'Only folders can be added to the sidebar.');
    }
    if (tagMode) throw finderError('Items can’t be copied here.', 'Open a folder, then drop items onto it.');
    await needWrite();
    for (const h of handles) await copyInto(h, cwd(), (await childExists(cwd(), h.name)) ? await copyName(cwd(), h.name) : h.name);
    await refresh();
  } catch (err) {
    fail(err);
  }
});

placeWindow();
render();
loadPlaces().catch(fail);
