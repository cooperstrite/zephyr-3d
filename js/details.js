// Small things people leave around a train: cups, papers, phones, jackets, seat checks, safety gear.
import * as THREE from 'three';
import { Bld, M, assemble, canvasTex, interiorMats, poster, proto, sign, addWear } from './kit.js';
import { UF, UC, LF, LC, EX, HW } from './cars.js';
const PI = Math.PI, R = PI / 2;
const page = (key, w, h, fn) => poster((g, W, H) => { g.fillStyle = '#f3f0e8'; g.fillRect(0, 0, W, H); fn(g, W, H); }, w, h, key);
const lines = (g, x, y, w, n, dy, c = '#55565a') => { g.fillStyle = c; for (let i = 0; i < n; i++) g.fillRect(x, y + i * dy, w * (i % 4 === 3 ? .6 : .94 + .05 * Math.sin(i * 7)), dy * .36); };
export function makeDetails() {
  const color = (n, c, o = {}) => { const m = M[n] = new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o }); m.name = n; interiorMats.push(m); addWear(m, 'soft'); };
  color('denim', '#3d4f68'); color('wool', '#7d3b36'); color('olive', '#5b5e43'); color('kraft', '#a9825a'); color('coffee', '#22130b', { roughness: .15 }); color('salad', '#56712f'); color('meat', '#6d3f26'); color('potato', '#d9b56b'); color('paper', '#efebe1');
  const water = M.water = new THREE.MeshPhysicalMaterial({ color: '#dfeef5', roughness: .06, transparent: true, opacity: .32 }); water.name = 'water'; interiorMats.push(water);
  const mag = page('mag', 256, 340, (g, W, H) => { const a = g.createLinearGradient(0, 0, 0, H); a.addColorStop(0, '#7fb0cf'); a.addColorStop(.5, '#e4b98c'); a.addColorStop(.52, '#7a4a37'); a.addColorStop(1, '#2d2a2e'); g.fillStyle = a; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = '700 46px Georgia'; g.textAlign = 'center'; g.fillText('WESTWARD', W / 2, 56); g.font = '18px Georgia'; g.fillText('Canyons by rail', W / 2, H - 40); });
  const news = page('news', 300, 400, (g, W, H) => { g.fillStyle = '#26262a'; g.font = '700 34px Georgia'; g.textAlign = 'center'; g.fillText('The Daily Plainsman', W / 2, 40); lines(g, 14, 62, 128, 36, 9); lines(g, 156, 180, 128, 23, 9); g.fillStyle = '#8b8d90'; g.fillRect(156, 62, 128, 104); });
  const book = page('book', 300, 220, (g, W, H) => { lines(g, 16, 18, 118, 20, 9.4); lines(g, 166, 18, 118, 20, 9.4); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(W / 2 - 3, 0, 6, H); });
  const map = page('map', 420, 200, (g, W, H) => { g.fillStyle = '#14294a'; g.fillRect(0, 0, W, 38); g.fillStyle = '#fff'; g.font = '700 22px Arial'; g.fillText('California Zephyr route guide', 12, 27); g.strokeStyle = '#b3243a'; g.lineWidth = 4; g.beginPath(); g.moveTo(400, 84); for (const [x, y] of [[330, 100], [262, 112], [200, 108], [150, 128], [96, 112], [48, 126], [18, 132]]) g.lineTo(x, y); g.stroke(); g.fillStyle = '#26364d'; for (const [x, y] of [[400, 84], [262, 112], [200, 108], [150, 128], [96, 112], [18, 132]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } lines(g, 12, 160, 390, 4, 9); });
  const flat = (b, m, w, d) => { const g = new THREE.BoxGeometry(w, .004, d); b.put(g.translate(0, .003, 0), m, true); };
  proto('mag', b => flat(b, mag, .2, .27)); proto('news', b => { flat(b, news, .29, .38); b.box('paper', -.14, .13, .005, .012, -.18, .0); }); proto('book', b => { b.box('wool', -.115, .115, 0, .006, -.085, .085); flat(b, book, .22, .16); }); proto('map', b => flat(b, map, .36, .17));
  proto('coffeeCup', b => { b.cyl('paper', 0, .055, 0, .029, .11, 'y', .041); b.cyl('kraft', 0, .055, 0, .0345, .05, 'y', .0385); b.cyl('white', 0, .114, 0, .043, .01, 'y', .04); });
  proto('mug', b => { b.cyl('porcelain', 0, .045, 0, .034, .09, 'y', .04); b.cyl('coffee', 0, .0885, 0, .035, .004, 'y', .035); b.tube('porcelain', [[.036, .07, 0], [.062, .06, 0], [.06, .03, 0], [.034, .02, 0]], .006, 12); });
  proto('bottle', b => { b.cyl('water', 0, .08, 0, .032, .16); b.cyl('water', 0, .18, 0, .032, .04, 'y', .014); b.cyl('white', 0, .205, 0, .015, .02); b.cyl('blanket', 0, .09, 0, .0328, .05); });
  proto('phone', b => { b.box('black', -.036, .036, 0, .008, -.074, .074, .004); b.box('screen', -.033, .033, .008, .0085, -.068, .068); });
  proto('laptop', b => { b.box('steel', -.16, .16, 0, .014, -.11, .11, .005); b.box('black', -.14, .14, .0142, .015, -.09, .02); b.rbox('steel', .32, .215, .008, .003, 0, .115, -.145, -.3); b.rbox('screen', .3, .19, .002, 0, 0, .117, -.139, -.3); });
  proto('tote', b => { b.rbox('kraft', .34, .3, .13, .04, 0, .15, 0); b.tube('kraft', [[-.09, .28, .05], [-.06, .46, .05], [.06, .46, .05], [.09, .28, .05]], .01); });
  proto('backpack', b => { b.rbox('olive', .3, .42, .16, .07, 0, .21, 0); b.rbox('bagA', .24, .2, .07, .03, 0, .13, .1); b.tube('black', [[-.04, .41, 0], [0, .46, 0], [.04, .41, 0]], .008); });
  proto('jacket', b => { b.rbox('denim', .34, .5, .08, .035, 0, -.3, .05); b.rbox('denim', .1, .46, .07, .03, -.2, -.3, .05, 0, 0, -.1); b.rbox('denim', .1, .46, .07, .03, .2, -.3, .05, 0, 0, .1); b.rbox('wool', .16, .05, .06, .02, 0, -.05, .05); b.box('chrome', -.01, .01, -.03, .02, 0, .04, .004); });
  proto('throw', b => { b.rbox('wool', .42, .05, .44, .02, 0, 0, 0, .05, .2, 0); b.rbox('wool', .3, .04, .4, .015, .05, .04, .02, 0, -.12, .06); });
  proto('extinguisher', b => { b.cyl('red', 0, .2, .09, .06, .36); b.ball('red', 0, .38, .09, .06, .6); b.cyl('black', 0, .43, .09, .018, .06); b.box('black', -.05, .03, .45, .465, .075, .105, .004); b.tube('rubber', [[.02, .44, .09], [.08, .36, .12], [.07, .18, .14]], .008); b.box('steel', -.03, .03, .1, .4, 0, .04); b.box('white', -.045, .045, .14, .27, .148, .151); });
  proto('outlet', b => { b.box('white', -.035, .035, -.057, .057, 0, .006, .003); for (const y of [-.026, .026]) { b.box('black', -.012, -.008, y - .008, y + .008, .006, .0065); b.box('black', .008, .012, y - .008, y + .008, .006, .0065); } });
  proto('thermo', b => { b.box('white', -.045, .045, -.06, .06, 0, .022, .006); b.box('screen', -.028, .028, .01, .038, .022, .0225); b.box('charcoal', -.02, .02, -.035, -.022, .022, .026); });
  proto('sanitizer', b => { b.box('white', -.06, .06, -.13, .13, 0, .1, .02); b.box('charcoal', -.045, .045, -.15, -.12, .02, .1, .01); b.box('water', -.025, .025, -.06, .03, .1, .102); });
  proto('meal', b => { b.cyl('porcelain', 0, .008, 0, .09, .012, 'y', .13, 28); b.rbox('meat', .11, .028, .075, .013, -.03, .03, .01, 0, .4); for (let i = 0; i < 9; i++) b.ball('salad', .05 + Math.sin(i * 2.4) * .025, .027 + (i % 3) * .008, -.03 + Math.cos(i * 2.4) * .028, .014); for (let i = 0; i < 6; i++) b.ball('potato', -.02 + Math.sin(i * 1.7) * .03, .026 + (i % 2) * .008, -.055 + Math.cos(i * 1.7) * .012, .016); b.box('steel', -.17, -.163, .002, .005, -.09, .09); b.box('steel', .163, .17, .002, .005, -.09, .09); });
  proto('glassW', b => { b.cyl('water', 0, .055, 0, .028, .11, 'y', .034); b.cyl('water', 0, .035, 0, .026, .06, 'y', .029); });
  proto('crumple', b => { b.rbox('linen', .13, .03, .1, .012, 0, .015, 0, .1, .4, .15); b.rbox('linen', .08, .03, .09, .012, .03, .03, .01, .3, 1.1, -.2); });
  proto('check', b => { b.box('paper', -.03, .03, -.055, .055, 0, .001); b.box('navyTrim', -.022, .022, .028, .034, .001, .0014); b.box('wool', -.018, .012, -.01, -.004, .001, .0014); });
  proto('cards', b => { for (let i = 0; i < 7; i++) b.rbox('paper', .06, .001, .088, 0, Math.sin(i * 5) * .13, .002 + i * .001, Math.cos(i * 3) * .1, 0, i * 1.3); b.box('red', -.03, .03, 0, .018, -.044, .044, .003); });
}
export function dress(c, i) {
  const b = new Bld(); let s = 31 + i * 97; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)]; rnd(); rnd();
  if (c.type === 'loco' || c.type === 'baggage' || c.own) return;
  const Y = d => d === 'up' ? UF : LF;
  for (const [n, q] of c.seats.entries()) {
    const y = Y(q.deck), sd = Math.sign(q.z), side = q.ry === 0 ? -1 : 1; b.g = q.deck;
    if (/^table/.test(q.n)) { // dining: some places served, some being cleared
      if (n % 8 < 4 ? rnd() < .75 : rnd() < .3) { const x = q.x + side * .46, zz = sd * (Math.abs(q.z) < .9 ? .63 : 1.1); q.meal = true; b.use('meal', x, y + .772, zz, q.ry + R); if (rnd() < .7) b.use('glassW', x + side * .06, y + .754, zz + .16 * sd); if (rnd() < .5) b.use('crumple', x, y + .76, zz - .17 * sd, rnd() * 6); }
    } else if (/lounge table|café table|crew lounge/.test(q.n)) { if (Math.abs(q.z) < .9) continue; // once for each bench
      const x = q.x + side * .5, z = sd * (.78 + rnd() * .3), k = pick(['news', 'laptop', 'mag', 'map', 'cards', 'book', null]); if (k) b.use(k, x, y + .754, z, k === 'laptop' ? q.ry + R : q.ry - R + (rnd() - .5) * .7); if (rnd() < .75) b.use(pick(['coffeeCup', 'bottle', 'mug', 'coffeeCup']), x + side * .06, y + .754, sd * (1.27 + rnd() * .06)); if (rnd() < .4) b.use('phone', x - side * .08, y + .754, sd * .53, rnd() * 6); if (rnd() < .3) b.use('tote', q.x + side * .02, y, sd * .62, rnd());
    } else if (/^roomette/.test(q.n) && q.ry === 0) {
      const x = q.x - .62; b.g = q.deck + (c.evening ? '' : 'Day'); if (!c.evening && q.open) { if (rnd() < .7) b.use(pick(['mag', 'book', 'map', 'phone']), x + .06, y + .68, sd * 1.2, rnd() * 6); if (rnd() < .5) b.use('coffeeCup', x - .12, y + .68, sd * 1.31); } b.g = q.deck; if (rnd() < .5) b.use('jacket', x + .955 * (rnd() < .5 ? 1 : -1), y + 1.62, sd * .62, 0); if (rnd() < .45) b.use('backpack', x, y, sd * 1.28, sd > 0 ? PI : 0);
    } else if (/^bedroom/.test(q.n) && q.ry === 0) { const x = q.x - .1; b.g = 'upDay'; b.use(pick(['book', 'mag', 'news']), q.x - 1.26, y + .468, .12, rnd() * 6); b.g = 'up'; if (rnd() < .6) b.use('tote', q.x - .2, y, .6, R); }
    else if (/^seat/.test(q.n)) { // seat checks clipped over the seats show each passenger's stop
      if (q.deck === 'up' && rnd() < .62) b.use('check', q.x + .05, UF + 1.5, sd * .9185, sd > 0 ? PI : 0); if (rnd() < .16) b.use('throw', q.x - .06, y + .5, q.z, rnd() * 6); if (rnd() < .2) b.use('backpack', q.x - .52, y, q.z, R + rnd() * .4); if (rnd() < .1) b.use('mag', q.x - .05, y + .497, q.z, rnd() * 6); }
    else if (/Sightseer/.test(q.n) && rnd() < .12) b.use(pick(['mag', 'throw', 'map']), q.x, y + .5, q.z, rnd() * 6);
  }
  if (c.type === 'lounge') for (let k = 3; k < 12; k += 4) for (const sd of [1, -1]) if (rnd() < .8) b.use(pick(['coffeeCup', 'bottle', 'mug']), -11.45 + k * .78 + .03, UF + .505, sd * .98);
  // fixed equipment on the end walls, stairwell and lower hall
  b.g = 'up'; const out = -EX + .024; b.use('extinguisher', out, UF + .45, 1.22, R); b.use('sanitizer', EX - .024, UF + 1.25, -1.27, -R); b.use('outlet', EX - .024, UF + .32, 1.2, -R); b.use('thermo', out, UF + 1.42, -1.28, R);
  if (c.type === 'coach' || c.type === 'lounge') for (const sd of [-1, 1]) for (let x = -10.9; x < 11.6; x += 1.98) if (Math.abs(x + .2) > 1.6) b.use('outlet', x, UF + .34, sd * (c.type === 'coach' ? 1.434 : 1.449), sd > 0 ? PI : 0);
  // panel joints and fixings along the ceiling and corridor walls
  if (!c.dome) for (let x = -11.41; x < 12; x += .98) for (const z of [-.55, .55]) b.cyl('steel', x, (c.type === 'lounge' ? 4.74 : UC) - .001, z, .006, .003, 'y', .006, 8);
  const poster_ = sign(['In an emergency', 'Pull the red handle, remove the rubber strip,', 'then pull the window in. Crew will direct you.'], { bg: '#f2efe4', fg: '#8c1c22', w: 640, h: 220, fs: 27 }); b.plane(poster_, EX - .023, UF + 1.36, -.9, .5, .172, -R);
  c.root.userData.G.up.add(assembleInto(c, b));
}
// hang each piece on the matching deck so the split view and bed switch still work
function assembleInto(c, b) { const r = assemble(b), g = r.userData.G, t = c.root.userData.G; for (const k of ['up', 'low', 'upDay', 'upNight', 'lowDay', 'lowNight']) for (const o of [...g[k].children]) if (o.isMesh) t[k].add(o); return new THREE.Group(); }
