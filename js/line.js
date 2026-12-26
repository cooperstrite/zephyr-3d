// Which train the page shows. Set VERMONTER to false (and delete the folder "vermonter") to go back to the California Zephyr alone.
import { offlineBox, checked, isReady } from './offline.js';
const VERMONTER = true;
const LINES = {
  zephyr: { name: 'California Zephyr', d: 'Chicago to the San Francisco Bay, over the Rockies and the Sierra Nevada', n: 'Two locomotives and nine cars, 2,438 miles', pic: 'media/pick-zephyr.jpg' },
  vermonter: { name: 'Vermonter', d: 'Washington, D.C., through New York and up the Connecticut River to Vermont', n: 'One locomotive and five cars, 611 miles', ways: [['north', 'Northbound', 'to Vermont'], ['south', 'Southbound', 'to Washington']], pic: 'vermonter/media/pick.jpg' },
};
export const MANY = VERMONTER, KEY = 'amtrak-line';
export let LINE = 'zephyr', SOUTH = false, AT = 0; // SOUTH: the Vermonter runs toward Washington. AT: where to pick up again after turning round, in metres
const get = () => { try { return sessionStorage.getItem(KEY) || window.name.match(/^line:([\w.]+)$/)?.[1]; } catch { return window.name.match(/^line:([\w.]+)$/)?.[1]; } };
// go to another train: remember the choice, then start the page afresh
export function go(k) { try { sessionStorage.setItem(KEY, k); } catch { } window.name = 'line:' + k; location.reload(); }
const $ = id => document.getElementById(id); offlineBox($('off'));
const begin = c => { const [k, dir, at] = c.split('.'); LINE = k; SOUTH = dir === 'south'; AT = +at || 0; $('pick')?.remove(); const box = $('load').querySelector('div'); box.hidden = false; box.querySelector('h2').textContent = LINES[k].name + (LINES[k].ways ? SOUTH ? ', southbound' : ', northbound' : ''); return import('./main.js'); };
if (!VERMONTER) begin('zephyr'); else {
  // #vermonter-south opens the southbound train. A choice made on the page itself comes first.
  const known = c => c && LINES[c.split('.')[0]], h = location.hash.slice(1).replace('-', '.'), g = get(), k = known(g) ? g : h; try { sessionStorage.removeItem(KEY); } catch { } window.name = '';
  if (known(k)) begin(k); else {
    $('load').querySelector('div').hidden = true; const p = document.createElement('section'); p.id = 'pick'; p.innerHTML = `<h2>Choose a route</h2><div>${Object.entries(LINES).map(([k, l]) => `<div class="card"><button data-k="${k}"><img src="${l.pic}" alt="" width="640" height="360"><strong>${l.name}</strong><span>${l.d}</span><small>${l.n}</small></button>${l.ways ? `<div class="ways">${l.ways.map(([w, n, t]) => `<button data-k="${k}.${w}"><b>${n}</b> ${t}</button>`).join('')}</div>` : ''}</div>`).join('')}</div><p>An independent model, not affiliated with Amtrak.</p>`; $('load').append(p);
    for (const b of p.querySelectorAll('button')) b.onclick = () => begin(b.dataset.k);
    p.lastElementChild.before(offlineBox(document.createElement('div')));
    // without a connection, only a downloaded route can be opened
    const mark = async () => { await checked; for (const b of p.querySelectorAll('button[data-k]')) { const no = !navigator.onLine && !isReady(b.dataset.k.split('.')[0]); b.disabled = no; b.closest('.card').classList.toggle('away', no); } }; mark(); addEventListener('online', mark); addEventListener('offline', mark); }
}
