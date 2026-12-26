// Lets the app open without a connection, from files the person chose to download (see js/offline.js). Nothing is stored until they do.
// Online, code always comes from the network, so a new version shows at once. Pictures, maps and other big files come from the download when it is up to date.
const STORE = 'trains-files', INDEX = '__index', CODE = /\.(js|css|html|webmanifest)$/, base = new URL('./', self.location).href;
let offline = false, stale = Promise.resolve(new Set());
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const kept = async path => (await caches.open(STORE)).match(base + path), within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('slow')), ms))]);
// which downloaded files have changed online since
async function changed() { const s = new Set(), i = await kept(INDEX); if (!i) return s; try { const old = await i.json(), now = await (await fetch(base + 'offline.json', { cache: 'no-store' })).json(); for (const g of Object.values(now)) for (const [p, , h] of g) if (old[p] && old[p] !== h) s.add(p); } catch { } return s; }
const NONE = '<!DOCTYPE html><meta name="viewport" content="width=device-width"><title>Offline</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#14294a;color:#fff;font:18px/1.5 system-ui,sans-serif"><div style="max-width:26em;padding:24px"><h1 style="font-size:28px;margin:0 0 8px">No connection</h1><p>No route has been downloaded to this device yet. Connect to the internet, open the app, and download one.</p></div>';
async function page(req) { try { const r = await within(fetch(req), 5000); if (!r.ok) throw Error(r.status); offline = false; stale = changed(); return r; } catch { const c = await kept('index.html'); offline = !!c; return c || fetch(req).catch(() => new Response(NONE, { status: 503, headers: { 'content-type': 'text/html' } })); } }
// video players ask for a file in pieces
async function part(res, range) { const b = await res.blob(), m = /bytes=(\d*)-(\d*)/.exec(range); if (!m) return res; let a = m[1] ? +m[1] : b.size - +m[2], z = m[1] && m[2] ? Math.min(+m[2], b.size - 1) : b.size - 1; a = Math.max(0, a); if (a > z) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${b.size}` } }); return new Response(b.slice(a, z + 1), { status: 206, headers: { 'content-type': res.headers.get('content-type') || '', 'content-range': `bytes ${a}-${z}/${b.size}`, 'content-length': String(z - a + 1), 'accept-ranges': 'bytes' } }); }
async function file(req, path) { const range = req.headers.get('range');
  if (CODE.test(path) && !offline) try { return await fetch(req); } catch (e) { const c = await kept(path); if (c) return c; throw e; }
  const c = !(await stale).has(path) || offline ? await kept(path) : null; if (c) return range ? part(c, range) : c;
  try { return await fetch(req); } catch (e) { const c = await kept(path); if (c) return range ? part(c, range) : c; throw e; } }
self.addEventListener('fetch', e => { const r = e.request, u = r.url.split(/[?#]/)[0]; if (r.method !== 'GET' || !u.startsWith(base) || r.headers.get('x-download')) return; const path = decodeURIComponent(u.slice(base.length)); if (r.mode === 'navigate') { if (path === '' || path === 'index.html') e.respondWith(page(r)); return; } if (path === 'offline.json' || path === 'sw.js') return; e.respondWith(file(r, path)); });
