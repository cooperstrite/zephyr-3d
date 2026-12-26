// The train itself: shells, interiors, labels and walkable areas for every car.
import * as THREE from 'three';
import { Bld, assemble, rrect, sign, poster, reseed, rnd } from './kit.js';
export const FIT = {}; // restroom and shower fittings, filled in by rooms.js
import { superSide, carEnd, endSheet, tailEnd, bagSide, locoBody } from './exterior.js';
import { p42Body } from './p42.js';
export const UF = 2.65, UC = 4.70, LF = .46, LC = 2.42, HW = 1.45, OW = 1.55, HL = 12.95, EX = 12.1, LX = 7.4;
const PI = Math.PI, R = PI / 2;
const bays = [-10.83, -8.85, -6.87, -4.89, -2.91, 2.91, 4.89, 6.87, 8.85, 10.83];
const BR = [4, 3, 2, 1, 0].map(k => -2.87 - 1.9 * k); // bedroom centres A to E
const PLATE = { bg: '#55564b', fg: '#f2f0e8' };

function sideWall(b, s, o) {
  const g = s < 0 ? 'sideL' : 'sideR', top = o.lounge ? 4.12 : 4.35, wins = o.win[s < 0 ? 0 : 1], lows = o.low[s < 0 ? 0 : 1], dx = o.doorX; b.g = g;
  const holes = (sh, up, lo, door, grow = 0) => { if (up) for (const [x, w, y0 = 3.38, y1 = 4.02] of wins) sh.holes.push(rrect(x - w / 2 - grow, x + w / 2 + grow, y0 - grow, y1 + grow, .11 + grow)); if (lo) for (const [x, w] of lows) sh.holes.push(rrect(x - w / 2 - grow, x + w / 2 + grow, 1.26 - grow, 1.86 + grow, .11 + grow)); if (door) sh.holes.push(rrect(dx - .4, dx + .4, .47, 2.36, .08)); };
  // outer skin, with truck cut-outs
  const k = new THREE.Shape(); k.moveTo(-HL, .62); k.lineTo(-10.95, .62); k.lineTo(-10.8, 1.12); k.lineTo(-7.75, 1.12); k.lineTo(-7.55, .42); k.lineTo(7.55, .42); k.lineTo(7.75, 1.12); k.lineTo(10.8, 1.12); k.lineTo(10.95, .62); k.lineTo(HL, .62); k.lineTo(HL, top); k.lineTo(-HL, top); k.lineTo(-HL, .62); holes(k, 1, 1, 1, .016); // a little wider than the rubber frame, which alone shows at the edge
  b.ext('skin', k, .03, 0, 0, s > 0 ? OW - .03 : -OW);
  const zo = s > 0 ? [OW, OW + .008] : [-OW - .008, -OW];
  // roof-edge flutes, stripes and lettering; the rest of the outside is in exterior.js
  b.box('ribbed', -HL + .1, HL - .1, 4.14, top, ...zo); for (const [m, y, h] of [['sRed', 3.185, .036], ['sWhite', 3.149, .036], ['sRed', 3.113, .036], ['sWhite', 3.077, .036], ['sRed', 3.041, .036], ['sWhite', 3.005, .036], ['sBlue', 2.735, .27]]) b.box(m, -HL + .1, HL - .1, y, y + h, s > 0 ? OW : -OW - .006, s > 0 ? OW + .006 : -OW);
  const zs = s * (OW + .012), ry = s > 0 ? 0 : PI; b.plane(sign(o.num, { bg: 'none', fg: '#22262b', w: 256, h: 96, ext: 1, wt: 500 }), s * 12.2, 3.34, zs, .74, .25, ry); b.plane(sign(o.sub || 'Superliner', { bg: 'none', fg: '#e8ecf2', w: 384, h: 96, ext: 1, italic: 1 }), s * 12.15, 2.87, zs, .85, .2, ry);
  superSide(b, s, o, wins, lows, dx);
  // inner lining
  const li = new THREE.Shape(); li.moveTo(-EX, UF); li.lineTo(EX, UF); li.lineTo(EX, o.lounge ? 4.12 : UC); li.lineTo(-EX, o.lounge ? 4.12 : UC); li.lineTo(-EX, UF); holes(li, 1, 0, 0, .016); b.ext(o.lin || 'gray', li, .02, 0, 0, s > 0 ? HW : -HW - .02);
  const lo = new THREE.Shape(); lo.moveTo(-LX, LF); lo.lineTo(LX, LF); lo.lineTo(LX, LC); lo.lineTo(-LX, LC); lo.lineTo(-LX, LF); holes(lo, 0, 1, 1, .016); b.ext(o.linL || 'gray', lo, .02, 0, 0, s > 0 ? HW : -HW - .02);
  b.box(o.linL || 'gray', o.x0 - .1, o.x0 + 2.2, LC - .03, UF, s * HW, s * (HW + .02));
  // window frames, glass, mullions
  const win = (x, w, y0, y1) => {
    const ring = rrect(x - w / 2 - .045, x + w / 2 + .045, y0 - .045, y1 + .045, .14, THREE.Shape); ring.holes.push(rrect(x - w / 2, x + w / 2, y0, y1, .11)); b.ext('rubber', ring, .13, 0, 0, s > 0 ? HW - .012 : -OW - .012);
    const r2 = rrect(x - w / 2 - .07, x + w / 2 + .07, y0 - .07, y1 + .07, .16, THREE.Shape); r2.holes.push(rrect(x - w / 2 - .035, x + w / 2 + .035, y0 - .035, y1 + .035, .13)); b.ext('steel', r2, .012, 0, 0, s > 0 ? HW - .018 : -HW + .012);
    b.box('glass', x - w / 2, x + w / 2, y0, y1, s * 1.505, s * 1.511);
    if (w > .9) { b.box('rubber', x - .022, x + .022, y0, y1, s * 1.44, s * 1.54); if (Math.round(x * 10) % 2) b.plane(sign('EMERGENCY EXIT', { bg: '#e9e4d6', fg: '#b3121d', w: 512, h: 44, fs: 34, wt: 700 }), x, (y0 + y1) / 2, s * 1.4385, y1 - y0 - .1, .035, s > 0 ? PI : 0, R); }
    b.box('red', x - w / 2 + .12, x - w / 2 + .3, y1 - .035, y1 - .005, s * 1.42, s * 1.45); if (w > .9) for (const [t, e, c] of [['EMERGENCY WINDOW', .3, '#c2402a'], ['PULL HANDLE TO REMOVE', w - .5, '#c2402a']]) b.plane(sign(t, { bg: '#f0dfc4', fg: c, border: c, w: 512, h: 128, fs: 38, wt: 700 }), x - w / 2 + e + .06, y1 - .055, s * 1.437, .19, .046, s > 0 ? PI : 0);
  };
  for (const [x, w, y0 = 3.38, y1 = 4.02] of wins) { win(x, w, y0, y1); if (y0 < 3.5) { b.box('perf', x - .97, x + .97, y0 - .1, y0 - .075, s * 1.34, s * HW); b.box('gray', x - .97, x + .97, y0 - .16, y0 - .1, s * 1.35, s * HW); } }
  for (const [x, w] of lows) win(x, w, 1.26, 1.86);
  // boarding door: a group of its own, so it can open at stations
  b.g = g + '+'; b.box('steel', dx - .4, dx + .4, .47, 1.35, s * 1.5, s * 1.53); b.box('steel', dx - .4, dx + .4, 2.05, 2.36, s * 1.5, s * 1.53); b.box('steel', dx - .4, dx - .24, 1.35, 2.05, s * 1.5, s * 1.53); b.box('steel', dx + .24, dx + .4, 1.35, 2.05, s * 1.5, s * 1.53); b.box('glass', dx - .24, dx + .24, 1.35, 2.05, s * 1.51, s * 1.516); b.g = g;
  for (const x of []) b.tube('chrome', [[dx + x, 1.0, s * 1.56], [dx + x, 1.05, s * 1.62], [dx + x, 1.85, s * 1.62], [dx + x, 1.9, s * 1.56]], .014, 12);
  b.box('yellow', dx - .4, dx + .4, .45, .465, s * 1.38, s * 1.56); b.box('steel', dx - .35, dx + .35, .2, .235, s * 1.42, s * 1.62);
  // heater duct along the floor
  b.box('perf', -EX, EX, UF, UF + .13, s * 1.4, s * HW);
  // curtains
  if (o.curtains) for (const [x, w] of wins) if (w > 1 && !(o.hall && s < 0 && x < -1.5)) for (const e of [-1, 1]) b.use('curtain', x + e * (w / 2 + .06), UF + .62, s * 1.385);
  // coach racks, diner valance
  if (o.rack) for (const [a, c] of [[-EX, o.x0 - .9], [o.x0 + 2.2, EX]]) {
    b.box('rackCarpet', a, c, 4.17, 4.2, s * .93, s * HW); b.box('rackCarpet', a, c, 4.1, 4.31, s * .9, s * .945, .02); b.box('gray', a, c, 4.12, 4.16, s * .95, s * HW, .01); b.box('chrome', a, c, 4.305, 4.33, s * .912, s * .95, .006);
    for (let x = a + 1.2; x < c; x += 1.98) b.tube('steel', [[x - .22, 4.31, s * .94], [x - .16, 4.5, s * .96], [x + .16, 4.5, s * .96], [x + .22, 4.31, s * .94]], .012, 14);
    for (let x = a + .7; x < c - .6; x += 1.9 + rnd() * 1.6) b.use(['caseB', 'duffel', 'pillowStack', 'blanketStack', 'pillowStack', 'duffel'][Math.floor(rnd() * 6)], x, 4.2, s * 1.18, rnd() * .3);
    for (let x = a + .6; x < c; x += 1.24) { b.box('lamp', x - .03, x + .03, 4.158, 4.17, s * 1.05, s * 1.11); }
  }
  if (o.valance) { for (const [a, c] of [[-EX, o.x0 - .9], [o.x0 + 2.2, EX]]) { b.box('cherryHall', a, c, 4.1, 4.36, s * 1.15, s * 1.24, .042); for (let x = a + .99; x < c; x += 1.98) b.box('black', x - .004, x + .004, 4.1, 4.36, s * 1.148, s * 1.152); b.box('steel', a, c, 4.09, 4.1, s * 1.2, s * HW); b.box('steel', a, c, 4.36, 4.375, s * 1.21, s * 1.25); } }
}
function shell(b, o) {
  const x0 = o.x0 ?? -1; o.x0 = x0; o.doorX = x0 - .5; const X1 = x0 + 2.1;
  for (const s of [-1, 1]) sideWall(b, s, o);
  // roof
  b.g = 'roof';
  if (o.lounge) {
    const c = [[1.55, 4.12], [1.555, 4.28], [1.51, 4.47], [1.39, 4.64], [1.2, 4.77], [1.0, 4.85], [.82, 4.89]], inn = c.map(([z, y]) => [z - .07, y - .06]); inn[0][1] = 4.12;
    b.strip('ribbed', [[-.82, 4.89], [-.4, 4.925], [0, 4.935], [.4, 4.925], [.82, 4.89]], -HL, HL); b.box('gloss', -EX, EX, 4.74, 4.76, -.78, .78); for (let x = -11.2 + .99; x < 12; x += 1.98) b.box('black', x - .003, x + .003, 4.738, 4.741, -.7, .7);
    let last = -HL; const solid = (a, d, inside = 1) => { if (d - a < .01) return; for (const s of [-1, 1]) { const p = c.map(([z, y]) => [s * z, y]), i = inn.map(([z, y]) => [s * z, y]); b.strip('skin', s > 0 ? p.slice().reverse() : p, a, d); if (inside) b.strip('white', s > 0 ? i.slice().reverse() : i, Math.max(a, -EX), Math.min(d, EX), 1); } };
    for (const x of o.dome) { solid(last, x - .86); for (const s of [-1, 1]) { const p = c.map(([z, y]) => [s * (z - .03), y - .03]); b.strip('glass', s > 0 ? p.slice().reverse() : p, x - .86, x + .86); for (const e of [-.86, .86]) b.tube('rubber', p.map(([z, y]) => [x + e, y, z]), .022, 16); b.tube('rubber', p.map(([z, y]) => [x, y, z]), .016, 16); b.box('white', x - .88, x + .88, 4.07, 4.16, s * 1.43, s * 1.54); } last = x + .86; } solid(last, HL);
    for (const s of [-1, 1]) { b.box('charcoal', -EX, EX, 4.715, 4.75, s * .72, s * .86); for (const d of [.745, .79, .835]) b.box('steel', -EX, EX, 4.705, 4.716, s * d - .004, s * d + .004); for (let x = -11.5; x < 12; x += .5) b.box('exitGlow', x, x + .03, 4.712, 4.716, s * .765, s * .775); }
  } else {
    b.strip('ribbed', [[-1.55, 4.34], [-1.548, 4.52], [-1.505, 4.67], [-1.38, 4.79], [-1.12, 4.86], [-.7, 4.905], [0, 4.93], [.7, 4.905], [1.12, 4.86], [1.38, 4.79], [1.505, 4.67], [1.548, 4.52], [1.55, 4.34]], -HL, HL);
    if (o.rack || o.valance) { b.box('cream', -EX, EX, UC, UC + .02, -.8, .8); for (const s of [-1, 1]) { b.strip('cove', s > 0 ? [[1.45, 4.3], [1.4, 4.48], [1.25, 4.6], [1.0, 4.67], [.8, 4.7]] : [[-.8, 4.7], [-1.0, 4.67], [-1.25, 4.6], [-1.4, 4.48], [-1.45, 4.3]], -EX, EX); b.box('steel', -EX, EX, 4.685, 4.7, s * .78, s * .82); b.box('charcoal', -EX, EX, 4.69, 4.7, s * .62, s * .66); } }
    else b.box('gray', -EX, EX, UC, UC + .012, -HW + .01, HW - .01);
    for (let x = -11.9; x < 12; x += .98) b.box('charcoal', x, x + .008, UC - .002, UC + .002, -.62, .62);
  }
  const cy = o.lounge ? 4.74 : UC;
  for (let x = -11.2; x < 12; x += 1.98) { b.box('steel', x - .13, x + .13, cy - .014, cy, -.075, .075); b.box('lamp', x - .1, x + .1, cy - .02, cy - .006, -.05, .05); b.light(x, cy - .3, 0, 'up', .8); }
  for (const x of [-9, -3, 3.9, 9.8]) b.box('louver', x - .2, x + .2, cy - .01, cy + .002, -.16, .16);
  // upper floor with a stairwell opening
  b.g = 'up'; const FL = o.floor || 'carpet';
  const slab = (a, c, z0, z1, m = FL) => { b.box(m, a, c, UF - .012, UF, z0, z1); b.box('charcoal', a, c, LC, UF - .012, z0, z1); };
  slab(-EX, x0, -HW, HW); slab(X1, EX, -HW, HW); slab(x0, X1, -HW, -.32); b.box('grit', x0 - .06, x0 + .01, UF - .005, UF + .004, -.3, .57);
  for (const s of [-1, 1]) { b.box('grit', s * EX, s * (HL + .1), UF - .03, UF, -.48, .48); for (const z of [-.5, .5]) b.box('gray', s * EX, s * HL, UF, UF + 2.0, z - .02, z + .02); b.box('gray', s * EX, s * HL, UF + 2, UF + 2.03, -.52, .52);
    // outer end wall and diaphragm
    b.g = 'ends'; endSheet(b, s, HL, UF, o.lounge, true); b.box('rubber', s * HL, s * (HL + .1), UF - .1, UF + 2.12, -.62, -.49); b.box('rubber', s * HL, s * (HL + .1), UF - .1, UF + 2.12, .49, .62); b.box('rubber', s * HL, s * (HL + .1), UF + 2.0, UF + 2.12, -.62, .62); b.g = 'up';
    b.wall(o.endWall || 'charcoal', 'x', s * EX, -HW, HW, UF, o.lounge ? 4.74 : UC, 'up', [[0, .82, 2.0]]);
    b.doors.push({ proto: 'endDoor', deck: 'up', x: s * (EX - .045), y: UF, z: 0, slide: 'z', to: .74, auto: 1, w: .8, thin: 'x' });
    b.box('exitGlow', s * (EX - .03), s * (EX - .05), UF + 2.02, UF + 2.03, -.3, .3); b.plane(sign('exit', { bg: '#15120f', fg: '#ffb060', glow: 1.4, w: 256, h: 64 }), s * (EX - .03), UF + 1.99 + .05, .62, .24, .06, s > 0 ? -R : R);
    b.block(s * EX, s * (HL + .2), -HW, -.47, 'up'); b.block(s * EX, s * (HL + .2), .47, HW, 'up');
  }
  b.g = 'under'; for (const s of [-1, 1]) carEnd(b, s, HL, UF); b.g = 'up';
  // lower deck
  b.g = 'low'; b.box(o.floorL || 'brick', -LX, LX, LF - .012, LF, -HW, HW); b.box('charcoal', -LX, LX, LF - .1, LF - .012, -OW + .03, OW - .03);
  b.box('grit', x0 - .95, x0 - .02, LF, LF + .003, -HW, HW);
  b.wall(o.linL || 'gray', 'x', -LX, -HW, HW, LF, LC, 'low'); b.wall(o.linL || 'gray', 'x', LX, -HW, HW, LF, LC, 'low');
  b.g = 'up'; b.box(o.ceilL || 'white', -LX, x0, LC - .012, LC, -HW, HW); b.box(o.ceilL || 'white', X1, LX, LC - .012, LC, -HW, HW); b.box(o.ceilL || 'white', x0, X1, LC - .012, LC, -HW, -.32);
  for (const x of [-6.2, -4.2, x0 - .5, 2.4, 4.4, 6.2]) if (Math.abs(x) < 7) { b.box('steel', x - .13, x + .13, LC - .026, LC - .01, -.075, .075); b.box('lamp', x - .1, x + .1, LC - .032, LC - .02, -.05, .05); b.light(x, LC - .3, 0, 'low', .8); }
  // stairs: two flights with a landing, 11 risers in all
  b.g = 'low'; const rise = (UF - LF) / 11, run = .26, SW = o.stairWall || 'brick';
  for (let i = 0; i < 5; i++) { const y = LF + (i + 1) * rise; b.box('brick', x0 + i * run, x0 + (i + 1) * run + .02, LF, y, .6, HW - .01); b.box('nosing', x0 + i * run - .012, x0 + i * run + .05, y - .02, y + .004, .6, HW - .01, .004); }
  const ly = LF + 6 * rise * (5.5 / 6); b.box('brick', x0 + 1.3, X1, ly - .2, ly, -.3, HW - .01);
  for (let i = 0; i < 5; i++) { const y = ly + (i + 1) * (UF - ly) / 5.0001; b.box('brick', x0 + 1.3 - (i + 1) * run, x0 + 1.3 - i * run + .02, y - .24, y - (i == 4 ? .014 : 0), -.3, .56); b.box('nosing', x0 + 1.3 - i * run - .05, x0 + 1.3 - i * run + .012, y - .02, y + (i == 4 ? -.01 : .004), -.3, .56, .004); }
  b.box(SW, x0, x0 + 1.3, LF, UF - .05, .56, .6); b.box('beige', x0, X1, LF, LC, -.33, -.3); b.box(SW, X1 - .02, X1 + .02, LF, UF, -.32, HW); b.block(x0, X1, -.34, -.29, 'low'); b.block(X1 - .03, X1 + .03, -.32, HW, 'low');
  b.tube('chrome', [[x0 + .02, LF + 1.0, .66], [x0 + 1.25, ly + .9, .66], [x0 + 1.3, ly + .9, .5], [x0 + .05, UF + .85, .5]], .017, 40);
  for (const [x, z] of [[x0 + .4, 1.44], [x0 + 1.7, 1.44]]) b.box('lamp', x, x + .05, LF + .75, LF + .8, z - .01, z);
  b.g = 'up'; b.box('beige', x0, X1 + .02, UF, UF + .92, -.34, -.3); b.box('beige', X1, X1 + .04, UF, UF + (o.openStair ? .92 : 2.05), -.34, HW); b.box('beige', x0 - .02, x0 + .02, UF, UF + .92, .58, HW); b.box('steel', x0 - .03, X1 + .05, UF + .92, UF + .945, -.35, -.29, .006); b.box('steel', x0 - .03, x0 + .03, UF + .92, UF + .945, .57, HW, .006);
  b.block(x0, X1 + .03, -.35, -.29, 'up'); b.block(X1, X1 + .05, -.34, HW, 'up'); b.block(x0 - .03, x0 + .03, .57, HW, 'up');
  b.g = 'low'; b.plane(sign(['Watch your step'], { bg: '#d9b02a', fg: '#1b1b1b', w: 384, h: 96 }), x0 + .001 + .15, LC - .5, -.336, .26, .07, PI);
  // running gear
  b.g = 'under'; for (const x of [-9.21, 9.21]) b.use('truck', x, 0, 0); b.box('truck', -HL + .1, -7.6, 1.13, 1.32, -.5, .5); b.box('truck', 7.6, HL - .1, 1.13, 1.32, -.5, .5); b.box('truck', -10.9, -7.7, 1.2, 2.3, -1.3, 1.3); b.box('truck', 7.7, 10.9, 1.2, 2.3, -1.3, 1.3); b.box('truck', -HL + .05, -10.9, .75, 2.3, -1.45, 1.45); b.box('truck', 10.9, HL - .05, .75, 2.3, -1.45, 1.45);
  for (const s of [-1, 1]) { b.box('truck', s * HL, s * (HL + .32), .78, 1.02, -.12, .12, .03); b.box('truck', s * (HL + .16), s * (HL + .4), .74, 1.08, -.17, .17, .05); b.tube('rubber', [[s * HL, 1.0, .5], [s * (HL + .15), .62, .52], [s * (HL + .4), .6, .5]], .03); b.box('skin', s * (HL - .05), s * (HL - .01), .68, 2.3, -1.55, 1.55); b.cyl('marker', s * (HL + .01), 4.0, .95, .06, .03, 'x'); b.cyl('marker', s * (HL + .01), 4.0, -.95, .06, .03, 'x'); }
  b.x0 = x0;
}
const windows = (w = 1.45, hall = 1, xs = bays) => { const L = xs.map(x => [x, w]); if (hall) L.push([.05, 1.1]); return [L, xs.map(x => [x, w])]; };

// a block of roomettes either side of a central corridor
function roomettes(b, xs, deck, nums, who, H = .99, evening = 0) {
  const y = deck === 'up' ? UF : LF, h = deck === 'up' ? 2.05 : LC - LF, g = deck; const top = y + h;
  xs.forEach((x, i) => [1, -1].forEach((s, j) => {
    const n = nums[i * 2 + j]; if (n == null) return; const ev = evening && (n % 3 !== 1); b.g = ev ? g : g + 'Day'; b.use(ev ? 'roomNight' : n % 3 ? 'roomDay' : 'roomDayT', x, y, s * .385, s > 0 ? 0 : PI, H / .99); b.g = g + 'Night'; if (!ev) b.use('roomNight', x, y, s * .385, s > 0 ? 0 : PI, H / .99); b.g = g;
    b.wall('beige', 'x', x - H, s > 0 ? .36 : -HW, s > 0 ? HW : -.36, y, top, deck); b.wall('beige', 'x', x + H, s > 0 ? .36 : -HW, s > 0 ? HW : -.36, y, top, deck);
    b.wall('beige', 'z', s * .37, x - H, x + H, y, top, deck, [[x, .66, 1.97]], .035);
    for (const e of [-1, 1]) { b.block(x + e * .34, x + e * (H - .02), s * .4, s * HW, deck); }
    mirror(b, deck, x - s * .9535 * H / .99, y + 1.36, s * .56, .23, .7, s);
    b.doors.push({ proto: 'slideDoor', deck, x, y, z: s * .335, slide: 'x', to: .66, w: .66, thin: 'z', open: 1, name: (who || 'Roomette ') + n });
    b.plane(sign([who ? 'Crew' : 'Room', String(n)], { ...PLATE, w: 128, h: 192 }), x - .5, y + 1.55, s * .349, .09, .135, s > 0 ? PI : 0);
    b.seats.push({ x: x + .62, z: s * .98, deck, ry: 0, n: 'roomette ' + n, open: n % 3 === 0 }, { x: x - .62, z: s * .98, deck, ry: PI, n: 'roomette ' + n }); b.light(x, y + 1.75, s * .9, deck, .7);
    b.box('lamp', x - .09, x + .09, top - .012, top - .001, s * .95 - .04, s * .95 + .04); b.box('exitGlow', x + .42, x + .44, y + 1.8, y + 1.815, s * .352 - .004, s * .352 + .004);
  }));
}
// a mirror: centre, size, and the way it faces (sign of x)
const mirror = (b, deck, x, y, z, w, h, f) => (b.mirrors ||= []).push({ deck, x, y, z, w, h, f });
function washroom(b, a, c, s, deck, name, zin = .42, fine = 0) { // toilet room on side s, door on the corridor
  const y = deck === 'up' ? UF : LF, top = deck === 'up' ? UC : LC, x = (a + c) / 2; b.g = deck; const Z = z => s * z;
  b.wall('beige', 'x', a, Math.min(Z(zin), Z(HW)), Math.max(Z(zin), Z(HW)), y, top, deck); b.wall('beige', 'x', c, Math.min(Z(zin), Z(HW)), Math.max(Z(zin), Z(HW)), y, top, deck); b.wall('beige', 'z', Z(zin), a, c, y, top, deck, [[x - .05, .62, 1.97]]);
  if (fine) { const W = c - a - .046, D = HW - zin - .024, H = top - y, q = (p0, p1, z0, z1) => b.block(x + s * p0, x + s * p1, Z(zin + .024 + z0), Z(zin + .024 + z1), deck); b.T = new THREE.Matrix4().makeTranslation(x, y, Z(zin + .024)).multiply(new THREE.Matrix4().makeRotationY(s > 0 ? 0 : PI));
    { const zc = name.startsWith('Shower') ? D * .55 : D * .7 - .03, w = name.startsWith('Shower') ? D * .43 : D * .5; mirror(b, deck, x - s * (W / 2 - (name.startsWith('Shower') ? .022 : .035)), y + 1.42, Z(zin + .024 + zc), w, name.startsWith('Shower') ? .66 : .8, s); }
    if (name.startsWith('Shower')) { FIT.shower(b, W, D, H); q(-W / 2, -W / 2 + .4, D - .42, D); } else { FIT.restroom(b, W, D, H); q(W / 2 - .52, W / 2, D - .56, D); q(-W / 2, -W / 2 + (W < .9 ? .26 : .48), D - .6, D); } b.T = null; }
  else if (name.startsWith('Shower')) { b.box('porcelain', x, c - .03, y, y + .05, Math.min(Z(zin + .05), Z(HW - .02)), Math.max(Z(zin + .05), Z(HW - .02))); b.cyl('chrome', c - .06, y + 1.75, Z(1.0), .04, .05, 'x', .055); b.tube('chrome', [[c - .05, y + 1.75, Z(1)], [c - .1, y + 1.3, Z(1.05)], [c - .05, y + 1.05, Z(1)]], .008); b.box('curtain', x - .01, x, y + .1, y + 1.9, Math.min(Z(1.05), Z(1.42)), Math.max(Z(1.05), Z(1.42))); b.box('beige', a + .04, a + .4, y, y + .45, Math.min(Z(.95), Z(1.42)), Math.max(Z(.95), Z(1.42)), .02); b.block(a, a + .4, Z(.95), Z(1.42), deck); }
  else { b.use('toilet', c - .34, y, Z(1.02)); b.use('sink', a + .27, y, Z(1.12), PI); b.block(c - .55, c, Z(.8), Z(1.4), deck); b.block(a, a + .5, Z(.82), Z(1.42), deck); }
  b.plane(sign(name.split(' ')[0], { ...PLATE, w: 256, h: 96 }), a + .13 + (c - a) * .78, y + 1.6, Z(zin - .024), .16, .06, s > 0 ? PI : 0); b.light(x, top - .3, Z(.95), deck, .8, '#fff0cf'); b.box('lamp', x - .14, x + .14, top - .014, top - .002, Z(.95) - .1, Z(.95) + .1);
  b.doors.push({ proto: 'plainDoor', deck, x: x - .05, y, z: Z(zin + .038), slide: 'x', to: -.0, swing: 1, w: .62, thin: 'z', name, open: 0, s });
}
function luggage(b, x0, x1, z0, z1, y, deck, tiers = 3) { b.g = deck; b.block(x0, x1, z0, z1, deck); for (const x of [x0, x1]) for (const z of [z0 + .02, z1 - .02]) b.box('steel', x - .015, x + .015, y, y + 1.9, z - .015, z + .015); for (let i = 0; i < tiers; i++) { const yy = y + .05 + i * .62; b.box('steel', x0, x1, yy, yy + .02, z0, z1); for (let x = x0 + .36; x < x1 - .25; x += .74) b.use(['caseA', 'caseB', 'caseC', 'duffel'][Math.floor(rnd() * 4)], x, yy + .02, (z0 + z1) / 2, rnd() > .5 ? 0 : PI); } }
const coffee = (b, x, z, ry) => { b.g = 'up'; b.T = new THREE.Matrix4().makeTranslation(x, UF, z).multiply(new THREE.Matrix4().makeRotationY(ry)); b.box('cherry', -.36, .36, 0, .86, -.24, .24, .01); b.box('white', -.38, .38, .86, .9, -.26, .26, .01); b.box('steel', -.28, -.02, .9, 1.35, -.1, .2, .02); b.cyl('steel', .16, 1.05, .05, .1, .3); b.cyl('black', .16, 1.21, .05, .06, .03); for (let i = 0; i < 4; i++) b.cyl('white', .28, .95 + i * .012, -.12, .04, .1, 'y', .045); b.box('black', -.24, -.06, .95, 1.1, -.115, -.1); b.T = null; b.block(x - .4, x + .4, z - .28, z + .28, 'up'); };

function lowerSleeper(b, transition) {
  b.g = 'low'; const y = LF;
  if (!transition) {
    washroom(b, -3.15, -2.0, 1, 'low', 'Restroom 1', .42, 1); washroom(b, -4.3, -3.15, 1, 'low', 'Restroom 2', .42, 1); washroom(b, -3.5, -2.0, -1, 'low', 'Shower', .42, 1); washroom(b, -4.65, -3.5, -1, 'low', 'Restroom 3', .42, 1);
    luggage(b, -5.25, -4.38, .55, 1.4, y, 'low');
    roomettes(b, [2.55, 4.53], 'low', [11, 12, 13, 14]); family(b, 5.52, 7.36);
    accessible(b, -7.36, -5.35);
    b.label('Accessible bedroom H', 'Spans the full width of the car, with a sofa-bed, an open toilet and sink behind a curtain, and floor space for a wheelchair.', 'low', -6.4, 1.8, 0, { key: 1, view: [-5.62, .1, -7.1, 1.0, .5], room: 1 });
    b.label('Restrooms and shower', 'Three shared toilets and one shower room with a changing area serve the roomettes. Bedrooms have their own.', 'low', -3.1, 1.9, 0, { key: 1, view: [-1.6, 0, -4.8, 1.55, 0], room: 1, media: 'lower' });
    b.label('Roomettes 11–14', 'Quieter lower-level roomettes. You feel less sway down here, though the view is closer to the platform.', 'low', 3.5, 1.9, 0, { key: 1, view: [1.45, -.1, 5, 1.3, 0], room: 1 });
    b.label('Family bedroom 15', 'Full width of the car with a window on each side. Sleeps two adults and two children.', 'low', 6.5, 1.8, 0, { key: 1, view: [5.75, .0, 7.0, 1.0, .5], room: 1 });
  }
  b.label('Boarding vestibule', 'Everyone boards on the lower level, then climbs the stairs. The sign points to rooms A–E and 1–10 upstairs, and 11–15 down here.', 'low', b.x0 - .5, 1.9, 0, { key: 1, view: [b.x0 - .5, -.9, b.x0 - .3, 1.45, 1.4], media: transition ? null : 'lower' });
  if (!transition) { b.g = 'low'; b.box('steel', -1.96, -1.94, LF, LC, .42, HW); b.plane(sign(['←  Stairs', '↑  Rooms A–E', '↑  Rooms 1–10', '→  Rooms 11–15', '←  Restrooms'], { bg: '#5d5b4d', w: 384, h: 420, fs: 46, align: 'left', wt: 500 }), -1.935, 1.75, .95, .42, .46, R); luggage(b, -.85, .95, -1.42, -1.03, y, 'low', 3); }
}
function family(b, a, c) {
  const y = LF; b.g = 'low'; b.wall('beige', 'x', a, -HW, HW, y, LC, 'low', [[0, .62, 1.94]]); b.doors.push({ proto: 'slideDoor', deck: 'low', x: a + .05, y, z: 0, ry: R, slide: 'z', to: .64, w: .62, thin: 'x', open: 1, name: 'Family bedroom 15' });
  const x = c - .42; b.g = 'lowDay'; for (const z of [-1.02, -.39, .24]) b.use('seatFine', x, y, z); b.use('seatFine', x, y, .98, 0); b.rbox('berth', .1, .62, 1.9, .045, x + .28, y + 1.62, -.4, 0, 0, -.3); b.rbox('alum', .03, .03, 1.91, .008, x + .15, y + 1.34, -.4);
  b.g = 'lowNight'; b.use('bunkLow', x, y, -.45, -R); b.use('bunkUp', x + .04, y + 1.16, -.45, -R); b.use('seatFine', x, y, .98, 0);
  b.g = 'low'; b.box('cherryHall', a + .06, c - .8, y + .33, y + .6, -HW + .002, -HW + .012); b.box('cherryHall', a + .06, c - .8, y + .33, y + .6, HW - .012, HW - .002); b.block(x - .3, c, -1.12, 1.3, 'low'); b.light(6.4, LC - .35, 0, 'low', 1); for (const z of [-1.02, -.39, .24, .98]) b.seats.push({ x, z, deck: 'low', ry: 0, n: 'the family bedroom' }); b.rbox('plastic', .4, .025, .4, .01, a + .6, y + .68, 1.2); b.box('gray', a + .5, a + .7, y, y + .67, 1.36, 1.42);
}
function accessible(b, a, c, flip) {
  const y = LF, D = flip ? a : c, dd = flip ? .05 : -.05; b.g = 'low'; b.wall('beige', 'x', D, -HW, HW, y, LC, 'low', [[0, .8, 1.94]]); b.doors.push({ proto: 'slideDoor', deck: 'low', x: D + dd, y, z: 0, ry: R, slide: 'z', to: -.76, w: .78, thin: 'x', open: 1, name: 'Accessible bedroom' });
  b.g = 'lowDay'; b.use('seatFine', a + .4, y, 1.05, PI); b.use('seatFine', c - .4, y, 1.05);
  b.g = 'lowNight'; const m = (a + c) / 2; b.use('bunkLow', m, y, 1.05); b.use('bunkUp', m, y + 1.16, 1.07);
  b.g = 'low'; b.box('cherryHall', a + .05, c - .05, y + .33, y + .6, HW - .012, HW - .002); b.block(a, a + .72, .66, HW, 'low'); b.block(c - .72, c, .66, HW, 'low');
  b.use('toiletS', a + .36, y, -.95, PI); b.use('sinkS', c - .27, y, -1.1); mirror(b, 'low', c - .073, y + 1.42, -1.1, .5, .74, -1); b.box('mold', a + .025, a + .04, y, LC, -HW, -.36); b.box('mold', a + .03, c - .03, y, 1.17, -HW + .001, -HW + .012); for (let i = 0; i < 8; i++) b.rbox('headcloth', .02, 1.8, .03, .007, a + .06 + i * .02, y + 1.0, -.37 + (i % 2) * .02); b.block(a, a + .66, -1.4, -.6, 'low'); b.block(c - .55, c, -1.42, -.78, 'low'); b.tube('chrome', [[a + .06, y + .8, -.45], [a + .5, y + .8, -.45]], .016, 4); b.light(m, LC - .35, 0, 'low', 1); b.seats.push({ x: c - .45, z: 1.0, deck: 'low', ry: 0, n: 'the accessible bedroom' });
}

// The bedroom corridor: cherry panels, dark kick plates, wood round the windows and a curved ceiling edge
function bedroomHall(b) {
  b.g = 'up'; const z = -.782, x0 = -11.42, x1 = -1.92;
  for (const x of BR) for (const [a, c] of [[x - .945, x - .56], [x + .08, x + .945]]) { b.box('cherryHall', a, c, UF + .6, UC - .34, z - .008, z + .004, .003); b.box('kick', a, c, UF + .06, UF + .58, z - .008, z + .004, .003); b.box('steel', a, c, UF + .58, UF + .6, z - .011, z); }
  b.box('cherryHall', x0, x1, UF + 1.99, UC - .34, z - .01, z - .008); b.box('steel', x0, x1, UC - .34, UC - .32, z - .014, z);
  for (const x of BR.slice(1)) b.box('steel', x - .96, x - .94, UF, UC - .32, z - .014, z);
  b.strip('panel', [[-1.45, 4.3], [-1.42, 4.45], [-1.33, 4.58], [-1.2, 4.66], [-1.04, 4.69]], x0 - .6, x1 + .4); b.strip('panel', [[-1.45, 4.3], [-1.42, 4.45], [-1.33, 4.58], [-1.2, 4.66], [-1.04, 4.69]], x0 - .6, x1 + .4, 1);
  b.box('glowStrip', x0, x1, UF, UF + .003, -.83, -.806); b.box('glowStrip', x0, x1, UF, UF + .003, -1.392, -1.37); b.g = 'sideL';
  const k = new THREE.Shape(); k.moveTo(x0 - .6, 3.2); k.lineTo(x1 + .4, 3.2); k.lineTo(x1 + .4, 4.22); k.lineTo(x0 - .6, 4.22); k.lineTo(x0 - .6, 3.2); for (const x of BR) k.holes.push(rrect(x - .72, x + .72, 3.31, 4.09, .16)); b.ext('cherryHall', k, .012, 0, 0, -HW); b.box('kick', x0 - .6, x1 + .4, UF + .14, 3.18, -HW, -HW + .01); b.box('steel', x0 - .6, x1 + .4, 3.18, 3.2, -HW, -HW + .018);
}

// ===== cars =====
const C = {}; export const TYPES = C;
C.sleeper = o => {
  const b = new Bld(); reseed(o.seed); shell(b, { lettering: 'Sleeping Car', num: o.num, win: windows(1.3, 1, [...BR, ...bays.slice(5)]), low: [[[-6.4, .75], [2.55, 1.1], [4.53, 1.1], [6.3, .75]], [[-6.4, 1.1], [2.55, 1.1], [4.53, 1.1], [6.3, .75]]], curtains: 1, lin: 'beige', linL: 'beige', endWall: 'beige', hall: 1 });
  bedroomHall(b); roomettes(b, bays.slice(5), 'up', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], null, .99, o.evening);
  BR.forEach((x, i) => { const n = 'ABCDE'[i], z = -.76; b.g = 'upDay'; b.use('bedDay', x, UF, z, 0, .955); b.g = 'upNight'; b.use('bedNight', x, UF, z, 0, .955); b.g = 'up';
    b.wall('beige', 'x', x - .95, z, HW, UF, UC, 'up'); b.wall('beige', 'x', x + .95, z, HW, UF, UC, 'up'); b.wall('beige', 'z', z, x - .95, x + .95, UF, UC, 'up', [[x - .24, .6, 1.97]], .035);
    mirror(b, 'up', x + .833 * .955, UF + 1.42, z + 1.23, .36, .62, -1);
    b.doors.push({ proto: 'slideDoor', deck: 'up', x: x - .24, y: UF, z: z - .036, slide: 'x', to: -.58, w: .6, thin: 'z', open: 1, name: 'Bedroom ' + n });
    b.plane(sign(['Room', n], { ...PLATE, w: 128, h: 192 }), x + .32, UF + 1.55, z - .021, .09, .135, PI);
    b.block(x + .15, x + .98, z, z + .96, 'up'); b.block(x + .46, x + .98, z + .95, z + 1.42, 'up'); b.block(x - .98, x - .3, z + .5, HW, 'up'); b.block(x + .32, x + .98, .74, HW, 'up'); b.light(x - .3, UC - .35, .5, 'up', 1); b.light(x + .5, UC - .4, -.3, 'up', .4); b.box('lamp', x - .4, x - .16, UC - .013, UC - .001, .4, .6);
    b.seats.push({ x: x - .62, z: 1.08, deck: 'up', ry: PI, n: 'bedroom ' + n }, { x: x - .62, z: .3, deck: 'up', ry: PI, n: 'bedroom ' + n }, { x: x + .64, z: 1.02, deck: 'up', ry: 0, n: 'bedroom ' + n }); });
  b.g = 'up'; for (const z of [-.315, .315]) b.box('glowStrip', 1.95, 11.85, UF, UF + .003, z - .01, z + .01);
  washroom(b, 1.18, 1.9, 1, 'up', 'Restroom', .42, 1); coffee(b, 1.5, -1.17, 0);
  for (let x = -11.5; x < -1.5; x += 1.98) { b.g = 'up'; b.box('lamp', x - .07, x + .07, UC - .013, UC - .001, -1.16, -1.06); b.light(x, UC - .3, -1.1, 'up', .6); }
  lowerSleeper(b);
  b.label('Bedrooms A–E', 'Each bedroom has a sofa, an armchair, a picture window, a vanity and a private toilet with shower. The sofa becomes a wide lower berth and a second bunk folds down.', 'up', -7, 4.5, .5, { key: 1, view: [-3.1, -.42, -3.1, 3.55, 1.2], room: 1, media: 'room' });
  b.label('Bedroom corridor', 'Beside the bedrooms the corridor shifts to one side and runs along its own row of windows.', 'up', -6, 4.2, -1.1, { key: 1, view: [-1.7, -1.1, -8, 4.1, -1.1], media: 'bedroom-hall' });
  b.label('Roomettes 1–10', 'Two facing seats that slide together into a bed, with an upper berth folded into the ceiling. Each roomette is about 3 ft 6 in by 6 ft 6 in. Press N to make up the beds.', 'up', 7, 4.5, 0, { key: 1, view: [4.89, .0, 5.0, 3.55, 1.4], room: 1, media: 'roomette' });
  b.label('Coffee and juice station', 'The attendant keeps coffee, water and juice here by the stairs, next to an upper-level restroom.', 'up', 1.5, 3.9, -1.0, { key: 1, view: [1.45, .05, 1.5, 3.5, -1.2] });
  return fin(b, o, { aisleU: x => x < -1.15 && x > -11.55 ? -1.1 : 0 });
};
C.transition = o => {
  const xs = []; for (let i = 0; i < 8; i++) xs.push(-2.72 + i * 1.94); const W = xs.map(x => [x, 1.3]).concat([[-8.6, .75], [-10.4, .75]]);
  const b = new Bld(); reseed(5); shell(b, { lettering: 'Sleeping Car', num: o.num, x0: -6.4, win: [W.concat([[-5.4, 1]]), W], low: [[[-2.4, 1.1], [.4, 1.1], [2.2, 1.1], [5.6, 1]], [[-2.4, 1.1], [.4, 1.1], [2.2, 1.1], [5.6, 1.1]]], curtains: 1, lin: 'beige', linL: 'beige', endWall: 'beige', floorL: 'carpetDark' });
  roomettes(b, xs, 'up', [...Array(16)].map((_, i) => i + 1), 'Crew room ', .97); washroom(b, -9.3, -7.95, 1, 'up', 'Restroom', .42, 1); washroom(b, -10.7, -9.3, 1, 'up', 'Shower', .42, 1); washroom(b, -9.3, -7.95, -1, 'up', 'Restroom 2', .42, 1); b.g = 'up'; luggage(b, -11.9, -9.5, -1.4, -.75, UF, 'up');
  b.g = 'low'; // crew lounge and accessible bedroom
  for (const [x, z] of [[-2.4, .92], [-2.4, -.92], [.4, .92]]) { b.use('table', x, LF, z, z < 0 ? PI : 0); b.use('bench', x + .72, LF, z); b.use('bench', x - .72, LF, z, PI); b.block(x - 1, x + 1, z - .55, z + .55, 'low'); for (const q of [.6, 1.14]) b.seats.push({ x: x + .68, z: Math.sign(z) * q, deck: 'low', ry: 0, n: 'the crew lounge' }, { x: x - .68, z: Math.sign(z) * q, deck: 'low', ry: PI, n: 'the crew lounge' }); }
  b.box('steel', -.5, 1.3, LF, LF + .9, -1.42, -.85, .01); b.box('white', -.52, 1.32, LF + .9, LF + .93, -1.44, -.83, .01); b.box('steel', -.3, .1, LF + .93, LF + 1.25, -1.38, -1.0, .01); b.use('fridge', 1.85, LF, -1.06, 0); b.block(-.52, 2.25, HW * -1, -.72, 'low');
  washroom(b, 2.1, 3.3, 1, 'low', 'Restroom', .42, 1); washroom(b, 3.3, 4.5, 1, 'low', 'Shower', .42, 1); accessible(b, 4.9, 7.36, 1); 
  b.label('Crew roomettes', 'Sixteen roomettes, mostly used by the on-board crew on this two-night run. Some are sold to passengers when space is tight.', 'up', 4, 4.5, 0, { key: 1, view: [-.96, 0, 4, 3.9, 0], room: 1 });
  b.label('Forward stairs', 'This car joins the double-deck train to the single-level baggage car, so its stairs sit at the front end instead of the middle.', 'up', -6, 4.2, .4, { key: 1, view: [-6.9, -.7, -4.6, 3.0, .5], room: 1 });
  b.label('Crew lounge', 'Booths, a counter and a fridge for off-duty crew. This level’s arrangement is an approximation: published plans disagree.', 'low', -1, 1.9, 0, { key: 1, view: [-3.6, 0, 0, 1.2, -.3], room: 1 });
  lowerSleeper(b, true); return fin(b, o, { aisleU: () => 0, aisleL: () => 0, crossL: 0 });
};
C.diner = o => {
  const b = new Bld(); reseed(9); shell(b, { lettering: 'Dining Car', num: o.num, win: windows(1.55, 0), low: [[[-6, .9], [-3.4, .9], [3, .9], [5.4, .9]], [[-6, .9], [-3.4, .9], [3, .9], [5.4, .9]]], valance: 1, curtains: 1, endWall: 'cherry', lin: 'gray', floor: 'carpetDark', linL: 'gray', floorL: 'grit', stairWall: 'steel' });
  b.g = 'up'; const T = bays.filter(x => Math.abs(x + 2.91) > .1); let n = 1;
  for (const x of T) for (const s of [1, -1]) { b.use('diningTable', x, UF, s * .9, s > 0 ? 0 : PI); b.use('bench', x + .73, UF, s * .9); b.use('bench', x - .73, UF, s * .9, PI); b.block(x - .98, x + .98, s * .37, s * HW, 'up'); for (const z of [.6, 1.14]) b.seats.push({ x: x + .68, z: s * z, deck: 'up', ry: 0, n: 'table ' + n }, { x: x - .68, z: s * z, deck: 'up', ry: PI, n: 'table ' + n }); n++; b.light(x, 4.35, s * .9, 'up', .5); }
  // service area
  for (const s of [-1, 1]) { b.wall('charcoal', 'x', -3.9, s < 0 ? -HW : .5, s < 0 ? -.5 : HW, UF, UC, 'up'); b.wall('charcoal', 'x', 1.62, s < 0 ? -HW : .5, s < 0 ? -.5 : HW, UF, UC, 'up'); }
  b.box('steel', -3.8, -2.0, UF, UF + .9, .85, HW, .01); b.box('white', -3.82, -1.98, UF + .9, UF + .93, .83, HW, .01); b.block(-3.85, -1.98, .82, HW, 'up'); b.use('fridge', -3.45, UF, -1.08, PI); b.use('fridge', -2.7, UF, -1.08, PI); b.block(-3.85, -2.3, -HW, -.72, 'up');
  b.box('steel', -2.28, -1.55, UF, UC, -HW, -.95, .01); b.box('black', -2.2, -1.63, UF + .9, UF + 1.5, -.955, -.945); b.plane(sign('Dumbwaiter', { ...PLATE, w: 256, h: 64 }), -1.92, UF + 1.62, -.943, .3, .075); b.block(-2.3, -1.53, -HW, -.93, 'up');
  b.use('bottles', -3.5, UF + .93, 1.0); b.use('cans', -3.1, UF + .93, 1.0); b.cyl('steel', -2.4, UF + 1.1, 1.15, .11, .34); b.cyl('steel', -2.7, UF + 1.1, 1.15, .11, .34); for (let i = 0; i < 9; i++) b.cyl('porcelain', -2.05, UF + .94 + i * .012, 1.15, .11, .008, 'y', .125); for (let i = 0; i < 4; i++) b.box('charcoal', -3.8, -2, UF + 1.35 + i * .001, UF + 1.37, 1.2, HW);
  const art = poster((g, w, h) => { const a = g.createLinearGradient(0, 0, 0, h); a.addColorStop(0, '#e4572e'); a.addColorStop(.55, '#f3a65a'); a.addColorStop(1, '#7c2e2a'); g.fillStyle = a; g.fillRect(0, 0, w, h); for (let k = 0; k < 4; k++) { g.fillStyle = ['#b5442f', '#8a3230', '#5a2a35', '#2c2136'][k]; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * (.42 + k * .13) + Math.sin(x * .02 + k * 2) * 34 + Math.sin(x * .07 + k) * 12); g.lineTo(w, h); g.fill(); } g.fillStyle = '#fbeed2'; g.textAlign = 'center'; g.font = '700 44px "Helvetica Neue",Arial'; g.fillText('CALIFORNIA', w / 2, 62); g.fillText('ZEPHYR', w / 2, 108); }, 400, 560, 'zposter');
  for (const [x, z, r] of [[-3.927, 1.0, -R], [1.647, -1.0, R]]) { b.plane('black', x, UF + 1.45, z, .5, .68, r); b.plane(art, x + (r > 0 ? .003 : -.003), UF + 1.45, z, .46, .64, r); }
  FIT.galley(b, LF, LC, HW);
  b.label('Dining tables', 'Eighteen tables seat 72 at full capacity. Meals are served by course, and sleeping-car fares include them. Parties share tables, so you often meet other travelers.', 'up', 6.5, 4.4, 0, { key: 1, view: [2.1, 0, 8, 3.55, .15], room: 1, media: 'diner' });
  b.label('A place setting', 'Navy booths, a cream tabletop with a wood-tone edge, rolled napkins and a bud vase by the window.', 'up', 4.89, 3.7, .95, { key: 1, view: [4.6, -.05, 5.0, 3.45, 1.25], media: 'diner' });
  b.label('Service station and dumbwaiter', 'Food is cooked downstairs and rides up in this small lift, then servers plate and pour here.', 'up', -2.6, 4.3, 0, { key: 1, view: [-1.5, -.1, -3.2, 3.6, -.6], room: 1 });
  b.label('Galley', 'The whole lower level is a stainless-steel kitchen: cold storage, a prep counter, dishwashing, stacked ovens, a range and griddle under a hood, and a plating line with heat lamps. It is closed to passengers, so this layout is a reconstruction from other railroad galleys.', 'low', 3.5, 1.95, 0, { key: 1, view: [1.4, 0, 6, 1.35, .2], room: 1 });
  return fin(b, o, { aisleU: () => 0, aisleL: () => 0 });
};
C.lounge = o => {
  const b = new Bld(); reseed(13); const W = bays.concat([.05]).map(x => [x, 1.72, 3.12, 4.0]), WR = bays.concat([.05]).map(x => [x, 1.72, 3.12, 4.0]);
  shell(b, { lettering: 'Sightseer Lounge', num: o.num, lounge: 1, dome: bays.concat([.05]).sort((a, c) => a - c), win: [W, WR], low: [[[-6.3, 1.4], [-4.3, 1.4], [2.6, 1.4], [4.6, 1.4], [6.5, .8]], [[-6.3, 1.4], [-4.3, 1.4], [4.6, 1.4]]], lin: 'white', linL: 'gray', endWall: 'cherry', openStair: 1, stairWall: 'cherry', floorL: 'carpetDark', floor: 'carpet' });
  b.g = 'up'; let n = 1;
  for (const x of bays.slice(6)) for (const s of [1, -1]) { b.use('cafeTable', x, UF, s * .9, s > 0 ? 0 : PI); b.use('bench', x + .73, UF, s * .9); b.use('bench', x - .73, UF, s * .9, PI); b.block(x - .98, x + .98, s * .37, s * HW, 'up'); for (const z of [.6, 1.14]) b.seats.push({ x: x + .68, z: s * z, deck: 'up', ry: 0, n: 'a lounge table' }, { x: x - .68, z: s * z, deck: 'up', ry: PI, n: 'a lounge table' }); n++; }
  for (let i = 0; i < 12; i++) for (const s of [1, -1]) { const x = -11.45 + i * .78; if (i % 4 === 3) { b.use('cupTable', x, UF, s * .98); b.block(x - .15, x + .15, s * .82, s * 1.14, 'up'); continue; } const a = s > 0 ? R : -R; b.use('loungeChair', x, UF, s * .88, a + (rnd() - .5) * .35); b.block(x - .33, x + .33, s * .55, s * 1.2, 'up'); b.seats.push({ x, z: s * .85, deck: 'up', ry: a, n: 'a Sightseer Lounge chair' }); }
  // bar and media cabinet beside the stairs
  b.box('cherry', 1.35, 2.8, UF, UF + .98, .62, 1.3, .01); b.box('white', 1.3, 2.85, UF + .98, UF + 1.02, .57, 1.34, .012); b.box('steel', 1.5, 2.1, UF + 1.02, UF + 1.05, .8, 1.15); b.block(1.3, 2.86, .56, HW, 'up'); b.box('charcoal', 2.5, 2.8, UF + 1.02, UF + 1.75, .75, 1.25, .01); b.plane(sign(['Café', '↓ Downstairs'], { bg: '#15171b', w: 256, h: 256 }), 2.498, UF + 1.45, 1.0, .4, .4, -R);
  // café level
  b.g = 'low'; for (const x of [-6.3, -4.3]) for (const s of [1, -1]) { b.use('cafeTable', x, LF, s * .9, s > 0 ? 0 : PI); b.use('bench', x + .72, LF, s * .9); b.use('bench', x - .72, LF, s * .9, PI); b.block(x - .98, x + .98, s * .37, s * HW, 'low'); for (const z of [.6, 1.14]) b.seats.push({ x: x + .68, z: s * z, deck: 'low', ry: 0, n: 'a café table' }, { x: x - .68, z: s * z, deck: 'low', ry: PI, n: 'a café table' }); }
  for (const [x, z, r] of [[-7.374, 0, R]]) { b.box('cherry', -7.38, -7.36, LF, LC, -HW, HW); for (const y of [1.1, 1.75]) b.box('steel', -7.362, -7.352, y, y + .03, -HW, HW); }
  FIT.cafe(b, LF, LC, HW, (...a) => b.wall(...a)); washroom(b, -3.15, -2.0, 1, 'low', 'Restroom');
  b.label('Panorama seating', 'Swivel chairs face floor-to-ceiling glass that curves up into the roof. Seats are first come, first served, and fill early through the Rockies and the Sierra.', 'up', -7, 4.5, 0, { key: 1, view: [-3.0, 0, -8.5, 3.9, .7], room: 1, media: 'lounge' });
  b.label('Booth tables', 'Eight tables for four, used for cards, laptops, snacks and long conversations.', 'up', 8, 4.4, 0, { key: 1, view: [3.5, 0, 9, 3.6, -.3], room: 1, media: 'lounge-tables' });
  b.label('Upper-level bar', 'A small bar stands by the stairs. It is rarely staffed now, and food comes from the café below.', 'up', 2, 4.0, .9, { key: 1, view: [2.0, -.5, 2.1, 3.5, 1.0] });
  b.label('Café', 'Downstairs an attendant sells hot sandwiches, snacks, coffee, beer and wine through a roll-up shutter. Open to all passengers.', 'low', 3, 2.0, .3, { key: 1, view: [1.35, -.55, 3.0, 1.55, .45], room: 1, media: 'cafe' });
  b.label('Café seating', 'More booths down here, with cherry panels and a quieter ride.', 'low', -5.3, 1.9, 0, { key: 1, view: [-3.3, 0, -7, 1.3, .1], room: 1, media: 'cafe' });
  return fin(b, o, { aisleU: () => 0, aisleL: x => x > 1 ? -.75 : 0 });
};
C.coach = o => {
  const b = new Bld(); reseed(o.seed); const bag = o.bag;
  shell(b, { lettering: 'Coach', num: o.num, sub: 'Superliner', win: windows(1.6), low: bag ? [[[2.6, 1]], [[2.6, 1]]] : [[[2.2, 1.45], [4.2, 1.45], [-6.3, .8]], [[2.2, 1.45], [4.2, 1.45], [-6.3, .8]]], rack: 1, curtains: 1, lin: 'gray', linL: 'gray' });
  b.g = 'up'; let num = 1; const rowsL = [...Array(8)].map((_, i) => -11.35 + i * 1.24), rowsR = [...Array(8)].map((_, i) => 1.98 + i * 1.24);
  const row = (x, s, y, deck) => { b.use('coachSeat', x, y, s * .86); b.block(x - .28, x + .42, s * .28, s * HW, deck); for (const z of [.58, 1.14]) b.seats.push({ x: x - .02, z: s * z, deck, ry: 0, n: 'seat ' + num++ }); };
  for (const x of rowsL) for (const s of [1, -1]) row(x, s, UF, 'up'); rowsR.forEach((x, i) => [1, -1].forEach(s => { if (i === 0 && s > 0) return; row(x, s, UF, 'up'); }));
  for (const s of [-1, 1]) { const g = s < 0 ? 'sideL' : 'sideR'; b.g = g; for (const [a, c] of [[-EX, -2], [1.2, EX]]) b.box('navyWall', a, c, UF + .13, UF + .55, s * 1.435, s * HW); }
  b.g = 'up'; b.box('navyWall', 1.2, 1.24, UF, UC, .42, HW); b.box('navyWall', -EX + .03, -EX + .05, UF, UC, .45, HW); b.box('navyWall', -EX + .03, -EX + .05, UF, UC, -HW, -.45); b.box('navyWall', EX - .05, EX - .03, UF, UC, .45, HW); b.box('navyWall', EX - .05, EX - .03, UF, UC, -HW, -.45);
  for (const z of [-.3, .3]) for (const [a, c] of [[-EX, -1.95], [1.2, EX]]) b.box('glowStrip', a, c, UF, UF + .003, z - .012, z + .012);
  // lower level
  washroom(b, -3.15, -2.0, 1, 'low', 'Restroom 1'); washroom(b, -4.3, -3.15, 1, 'low', 'Restroom 2'); washroom(b, -3.15, -2.0, -1, 'low', 'Restroom 3'); washroom(b, -4.85, -3.15, -1, 'low', 'Accessible restroom'); luggage(b, -.85, .95, -1.42, -1.03, LF, 'low', 3);
  b.g = 'low';
  if (bag) { b.wall('gray', 'x', 1.78, -HW, HW, LF, LC, 'low', [[0, .8, 1.95]]); for (const s of [1, -1]) { luggage(b, 2.1, 4.4, s > 0 ? .75 : -1.42, s > 0 ? 1.42 : -.75, LF, 'low'); luggage(b, 4.6, 7.2, s > 0 ? .75 : -1.42, s > 0 ? 1.42 : -.75, LF, 'low'); } }
  else { b.box('carpet', 1.15, 5.5, LF, LF + .008, -HW, HW); for (const x of [2.0, 3.24, 4.48]) for (const s of [1, -1]) row(x, s, LF, 'low'); b.wall('navyWall', 'x', 5.3, -HW, HW, LF, LC, 'low'); for (const s of [-1, 1]) b.box('navyWall', 1.15, 5.3, LF, 1.18, s * 1.435, s * HW); }
  b.wall('gray', 'x', -5.0, -HW, HW, LF, LC, 'low', [[0, .7, 1.95]]); b.box('white', -7.3, -6.9, LF + .8, LF + .84, -1.3, 1.3, .01); b.box('beige', -7.3, -6.95, LF, LF + .8, -1.3, 1.3); b.box('mirror', -7.37, -7.36, LF + 1, LF + 1.75, -1.2, 1.2); b.block(-7.4, -6.88, -1.35, 1.35, 'low'); for (const z of [-.7, .7]) { b.cyl('steel', -7.1, LF + .845, z, .13, .02, 'y', .16); b.tube('chrome', [[-7.25, LF + .84, z], [-7.25, LF + .98, z], [-7.15, LF + .98, z]], .01); b.use('stool', -6.6, LF, z); }
  b.label('Reclining coach seats', `${bag ? 'The same two-by-two seating as the other coaches.' : 'Two-by-two reclining seats with leg and foot rests. The model shows 62 upstairs, as Superliner coaches were built.'} The refreshed seats are gray with a quilted navy headrest and red piping.`, 'up', -7, 4.5, 0, { key: 1, view: [-2.2, 0, -9, 3.5, 0], room: 1, media: 'coach-upper' });
  if (!bag) b.label('Overhead racks', 'Open racks run the length of the car. Larger bags go in the lower-level rack by the stairs.', 'up', 6, 4.35, 1.0, { key: 1, view: [5.5, -.1, 8, 4.15, 1.2] });
  if (bag) b.label('Checked baggage room', 'In a coach-baggage car, the lower-level seating is replaced by a baggage compartment.', 'low', 4.5, 1.9, 0, { key: 1, view: [2.0, 0, 6.5, 1.3, .3], room: 1 });
  else b.label('Lower-level seating', 'Twelve seats set aside for seniors and passengers with mobility needs, close to the doors and restrooms.', 'low', 3.3, 1.9, 0, { key: 1, view: [1.35, -.0, 5, 1.1, .5], room: 1, media: 'coach-lower' });
  b.label('Restrooms and dressing room', 'All coach restrooms are downstairs: four toilets, one of them accessible, with a dressing room at the end.', 'low', -4.6, 1.9, 0, { key: 1, view: [-1.75, 0, -6, 1.4, 0], room: 1 });
  b.label('Luggage rack', 'Tall shelves across from the stairs take the bags you do not want to carry up.', 'low', 0, 1.9, -1.2, { key: 1, view: [-1.35, -.55, .1, 1.2, -1.2] });
  return fin(b, o, { aisleU: () => 0, aisleL: () => 0 });
};
// Viewliner II baggage car, single level
C.baggage = o => {
  const b = new Bld(); reseed(21); const F = 1.3, T = 4.0, H = HL;
  for (const s of [-1, 1]) {
    b.g = s < 0 ? 'sideL' : 'sideR'; const k = new THREE.Shape(); k.moveTo(-H, .95); k.lineTo(H, .95); k.lineTo(H, 3.75); k.lineTo(-H, 3.75); k.lineTo(-H, .95); const D = [-6.2, 6.2]; for (const x of D) k.holes.push(rrect(x - 1.05, x + 1.05, F, 3.45, .06)); b.ext('skinBag', k, .04, 0, 0, s > 0 ? OW - .04 : -OW);
    bagSide(b, s, o, H, F, D);
    b.box('white', -12.2, 12.2, F, T, s * 1.42, s * 1.44); for (let x = -12; x < 12.1; x += 1.2) b.box('steel', x - .03, x + .03, F, T, s * 1.39, s * 1.42);
  }
  b.g = 'roof'; for (const x of [-9, -3.4, 3.4, 9]) { b.cyl('slat', x, 4.33, 0, .3, .1, 'y', .3, 28); b.cyl('slat', x, 4.4, 0, .36, .04, 'y', .33, 28); } b.strip('fluteBag', [[-1.55, 3.74], [-1.53, 3.9], [-1.4, 4.05], [-1.1, 4.17], [-.6, 4.25], [0, 4.27], [.6, 4.25], [1.1, 4.17], [1.4, 4.05], [1.53, 3.9], [1.55, 3.74]], -H, H); b.box('white', -12.2, 12.2, T, T + .02, -HW, HW); for (let x = -11; x < 12; x += 2.2) { b.box('lamp', x - .5, x + .5, T - .03, T, -.06, .06); b.light(x, T - .4, 0, 'up', 1.4, '#fff2dc'); }
  b.g = 'up'; b.box('grit', -12.2, 12.2, F - .02, F, -HW, HW); b.box('truck', -H + .05, H - .05, F - .2, F - .02, -1.5, 1.5); for (const s of [-1, 1]) { b.wall('gray', 'x', s * 12.2, -HW, HW, F, T, 'up'); b.box('skin', s * (H - .05), s * (H - .01), .95, 4.1, -1.5, 1.5); b.box('rubber', s * H, s * (H + .1), F - .1, F + 2.15, -.6, .6); b.box('steel', s * 12.17, s * 12.15, F, F + 2, -.4, .4); }
  for (const s of [-1, 1]) for (const [a, c] of [[-12, -7.6], [-4.8, -.4], [.4, 4.8], [7.6, 12]]) for (let i = 0; i < 2; i++) { const m = (a + c) / 2; luggage(b, i ? m + .05 : a, i ? c : m - .05, s > 0 ? .72 : -1.36, s > 0 ? 1.36 : -.72, F, 'up', 4); }
  b.g = 'up'; for (const x of [-6.6, -6.0]) { b.cyl('rubber', x, F + .34, 1.1, .33, .04, 'z', .33, 30); b.tube('bagB', [[x - .5, F + .34, 1.1], [x, F + .75, 1.1], [x + .5, F + .34, 1.1]], .02); }
  b.g = 'under'; for (const x of [-9, 9]) b.use('truck', x, 0, 0); b.box('truck', -6.5, 6.5, .55, 1.1, -1.1, 1.1, .05);
  b.label('Checked baggage', 'Checked bags, bicycles and skis travel here on tiered racks. Built by CAF USA, it is a single-level car at the front of a double-deck train.', 'up', 0, 3.7, 0, { key: 1, view: [-1.6, 0, 6, 2.5, .2], room: 1 });
  b.label('Loading doors', 'Two wide sliding doors on each side let station crews load straight from a cart.', 'up', 6.2, 3.4, 1.3, { key: 1, view: [5.2, -.3, 6.5, 2.4, 1.4] });
  return { ...fin(b, o, {}), single: F, X: [-12.1, 12.1] };
};
// Siemens ALC-42 locomotive
C.loco = o => {
  const b = new Bld(), L = 10.8, F = 1.9; const col = o.lead;
  locoBody(b, o);
  b.g = 'under'; for (const x of [-6.1, 6.1]) b.use('locoTruck', x, 0, 0); b.box('dark', -9.2, 10.6, 1.0, 1.14, -1.4, 1.4);
  FIT.cab(b, o, F);
  b.box('gray', -1.6, 3.4, 1.1, 1.5, -.75, .75, .04); b.box('green', -1.5, 3.3, 1.5, 2.6, -.5, .5, .06); for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) { b.rbox('green', .5, .34, .42, .04, -1.15 + i * .58, 2.75, s * .42, s * .6); b.cyl('steel', -1.15 + i * .58, 2.98, s * .58, .05, .1); } b.cyl('steel', .9, 3.05, s * .22, .1, 4.4, 'x'); } b.cyl('steel', -1.9, 2.0, 0, .62, .5, 'x'); b.cyl('blanket', -2.9, 2.0, 0, .72, 1.5, 'x', .72, 32); b.cyl('steel', 2.9, 3.35, 0, .3, .5, 'z'); b.box('gray', -5.9, -4.2, 1.1, 3.6, -1.1, 1.1, .03); for (const x of [-5.5, -5.05, -4.6]) b.box('louver', x - .18, x + .18, 1.5, 3.2, 1.1, 1.11); b.box('charcoal', 4.4, 9.6, 1.1, 3.6, -1.15, 1.15, .05); for (let i = 0; i < 12; i++) b.box('perf', 4.6 + i * .41, 4.94 + i * .41, 1.4, 3.4, 1.15, 1.16);
  b.label(col ? 'Locomotive cab' : 'Second locomotive', col ? 'The engineer sits on the right, with the throttle and dynamic brake at the left hand and the red-handled train brake at the right. The screens show this train’s real speed, track and elevation. Built from Siemens’ pictures of a Charger cab; small switches are approximate.' : 'Two locomotives share the load over the Rockies and Donner Pass. If one fails, the other keeps the train moving.', 'up', -8, 3.9, 0, { key: 1, view: [-7.0, .1, -9.6, 2.9, 0], room: 1 });
  b.label('Diesel engine room', 'A 16-cylinder, 4,200-horsepower Cummins diesel drives a generator. Electric motors turn the axles.', 'up', 3, 4.3, 0, {});
  return { ...fin(b, o, {}), single: F, X: [-8.8, -6.75] };
};
// GE P42DC, the engine that pulled this train from the 1990s into the 2020s
C.p42 = o => {
  const b = new Bld(), F = 2.35, col = o.lead; p42Body(b, o); b.g = 'under'; for (const x of [-6.585, 6.585]) b.use('p42Truck', x, 0, 0); b.box('dark', -9.3, 9.9, 1.0, 1.13, -1.3, 1.3); FIT.cab42(b, o, F);
  // engine room: 16-cylinder diesel, alternator, radiators and fans
  b.box('gray', -2.6, 2.6, 1.15, 1.6, -.72, .72, .04); b.box('btnBlue', -2.5, 2.5, 1.6, 2.6, -.5, .5, .06); for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) { b.rbox('btnBlue', .52, .36, .42, .04, -2.1 + i * .6, 2.76, s * .42, s * .6); b.cyl('steel', -2.1 + i * .6, 3.0, s * .58, .055, .12); } b.cyl('steel', 0, 3.12, s * .2, .11, 5, 'x'); } b.cyl('steel', 3.1, 3.2, 0, .34, .55, 'x', .28); b.cyl('steel', -2.95, 2.05, 0, .64, .5, 'x'); b.cyl('blanket', -3.9, 2.05, 0, .74, 1.4, 'x', .74, 32); b.box('gray', -6.6, -4.9, 1.15, 3.7, -1.1, 1.1, .03); for (const x of [-6.2, -5.75, -5.3]) b.box('louver', x - .18, x + .18, 1.5, 3.3, 1.1, 1.11); b.box('charcoal', 5.3, 8.9, 1.5, 2.7, -1.3, 1.3, .05); for (let i = 0; i < 11; i++) b.box('perf', 5.4 + i * .32, 5.66 + i * .32, 1.6, 2.6, 1.3, 1.31); for (const x of [5.95, 7.1, 8.25]) b.cyl('steel', x, 3.6, 0, .48, .3, 'y', .48, 32);
  b.label(col ? 'Locomotive cab' : 'Second locomotive', col ? 'A desk runs the width of the cab, with the engineer on the right: throttle under the left hand, pink-handled train brake beside it, two green screens ahead. Modelled from photos taken aboard number 100 while it was leading this train. The speed, elevation and milepost are this model’s own; the other readings are illustrative.' : 'P42s usually ran in pairs on the Zephyr, to share the climbs over the Rockies and Donner Pass.', 'up', -8, 4.0, 0, { key: 1, view: [-7.4, .05, -9.6, 3.6, 0], room: 1 });
  b.label('Diesel engine room', 'A 16-cylinder, 4,250-horsepower GE diesel turns an alternator, which feeds a motor on each axle. The fans at the back cool the radiators.', 'up', 1, 4.2, 0, {});
  return { ...fin(b, o, {}), single: F, X: [-8.65, -7.0], truck: 6.585 };
};
function fin(b, o, x) { const root = assemble(b); return { ...o, ...x, root, G: root.userData.G, solid: b.solid, labels: b.labels, lights: b.lights, doors: b.doors, seats: b.seats, mirrors: b.mirrors || [], x0: b.x0, two: b.x0 != null }; }

// Published figures. Superliner: 1975–81 (I) and 1991–96 (II) fleets. Where a figure covers the family and not the exact car, the note says so.
const SL = [['Length', '85 ft (25.9 m)'], ['Height', '16 ft 2 in (4.93 m)'], ['Width', '10 ft 2 in (3.10 m)']], FAST = ['Top speed', '100 mph (161 km/h)'];
const LOCO = { spec: [['Length', '71 ft 6 in (21.8 m)'], ['Height', '14 ft 8 in (4.48 m)'], ['Width', '10 ft (3.05 m)'], ['Weight', '280,000 lb'], ['Engine', '16-cylinder Cummins QSK95 diesel, 95 liters'], ['Power', '4,200 hp'], ['Fuel tank', '2,200 gallons'], ['Train power supply', '1,000 kW for lights, heat and kitchens'], ['Top speed', '125 mph (201 km/h)'], ['Passenger restrooms', 'None'], ['Built by', 'Siemens; in service since 2022'], ['Fleet', '125 ordered']], note: 'Figures are from Siemens’ ALC-42 data sheet. This train runs well below the top speed.' };
const P42 = { spec: [['Length', '69 ft (21.0 m)'], ['Height', '14 ft 4 in (4.37 m)'], ['Width', '10 ft (3.05 m)'], ['Weight', '268,240 lb'], ['Engine', '16-cylinder GE 7FDL diesel, 175 liters'], ['Power', '4,250 hp'], ['Fuel tank', '2,200 gallons'], ['Wheels', '40 in across, 8 of them'], ['Top speed', '110 mph (177 km/h)'], ['Passenger restrooms', 'None'], ['Built by', 'GE Transportation, Erie; 1996–2001'], ['Paint', 'Phase V: silver, blue and a red stripe']], note: 'Published figures for the P42DC. Body, trucks and cab were modelled from photographs; panels under the frame are approximate.' };
const SPEC = {
  baggage: { spec: [['Length', '85 ft 4 in (26.0 m)'], ['Height', '14 ft (4.27 m)'], ['Width', '10 ft 6 in (3.20 m)'], ['Levels', 'One; floor 51 in above the rail'], ['Carries', 'Checked bags, bicycles and skis'], ['Restrooms', 'None'], ['Top speed', '125 mph (201 km/h)'], ['Built by', 'CAF USA, 2015–16'], ['Fleet', '70 cars, numbered 61000–61069']], note: 'Size is published for the Viewliner family. I found no published weight for this car.' },
  transition: { spec: [...SL, ['Weight', '156,085 lb'], ['Rooms', '16 roomettes and 1 accessible bedroom'], ['Restrooms', '3 shared, plus 1 in the accessible room'], ['Showers', '2'], ['Also aboard', 'Crew lounge'], FAST, ['Built by', 'Bombardier, 1991–96'], ['Fleet', '47 built']], note: 'Restrooms and showers are counted from this model. Published sources place them on both levels but give no number.' },
  sleeper: { spec: [...SL, ['Weight', '160,275 lb'], ['Sleeps', 'Up to 44'], ['Rooms', '14 roomettes, 5 bedrooms, 1 family, 1 accessible'], ['Shared restrooms', '4: 1 upstairs, 3 downstairs'], ['Private restrooms', '6: bedrooms A–E and the accessible room'], ['Showers', '1 shared, plus 1 in each bedroom A–E'], FAST, ['Built by', 'Bombardier, 1991–96'], ['Fleet', '49 standard Superliner II sleepers']], note: 'Figures are for a standard Superliner II sleeper.' },
  diner: { spec: [...SL, ['Weight', '158,070–174,000 lb'], ['Seats', '72 at 18 tables'], ['Upstairs', 'Dining room and service station'], ['Downstairs', 'Full-length galley'], ['Restrooms', 'None for passengers in this model'], FAST, ['Built by', 'Pullman-Standard and Bombardier'], ['Fleet', '69 built']], note: 'The weight range covers Superliner II and I. The nearest restrooms are in the sleepers and the lounge.' },
  lounge: { spec: [...SL, ['Weight', '151,235–160,000 lb'], ['Seats', '73 as built'], ['Upstairs', 'Window chairs, 8 booths and a small bar'], ['Downstairs', 'Café and 4 booths'], ['Restrooms', '1, downstairs'], FAST, ['Built by', 'Pullman-Standard and Bombardier'], ['Fleet', '50 built']], note: 'The weight range covers Superliner II and I. Seat numbers have changed with refits.' },
  coach: { spec: [...SL, ['Weight', '151,235–157,000 lb'], ['Seats', '74: 62 upstairs, 12 downstairs'], ['Restrooms', '4, all downstairs, 1 of them accessible'], ['Showers', 'None'], ['Also aboard', 'Dressing room and luggage racks'], FAST, ['Built by', 'Pullman-Standard and Bombardier'], ['Fleet', '140 full coaches built']], note: 'The weight range covers Superliner II and I.' },
  bag: { spec: [...SL, ['Weight', 'Not published'], ['Seats', '62 upstairs in this model'], ['Downstairs', 'Baggage room and restrooms'], ['Restrooms', '4 in this model, all downstairs'], ['Showers', 'None'], FAST, ['Built by', 'Pullman-Standard, 1975–81'], ['Fleet', '48 built']], note: 'One source lists 78 upstairs seats for this type as first built.' },
};
export const CONSIST = [
  { type: 'loco', name: 'ALC-42 locomotive', short: 'Loco 1', num: '301', lead: 1, len: 22.0, blurb: 'Siemens Charger, 4,200 hp. Leads the train.' },
  { type: 'loco', name: 'Second ALC-42', short: 'Loco 2', num: '314', len: 22.0, blurb: 'Shares the pull over two mountain ranges.' },
  { type: 'baggage', name: 'Viewliner II baggage car', short: 'Baggage', num: '61021', blurb: 'Checked bags, bikes and skis.' },
  { type: 'transition', name: 'Transition sleeper', short: 'Transition', num: '39012', blurb: 'Crew rooms; steps the train down to single level.' },
  { type: 'sleeper', name: 'Superliner sleeper 1', short: 'Sleeper 1', num: '32081', seed: 3, blurb: '5 bedrooms, 14 roomettes, family and accessible rooms.' },
  { type: 'sleeper', name: 'Superliner sleeper 2', short: 'Sleeper 2', num: '32094', seed: 4, evening: 1, blurb: 'Same plan as sleeper 1, with half the rooms made up for the night.' },
  { type: 'diner', name: 'Dining car', short: 'Diner', num: '38022', blurb: '18 tables upstairs, full galley downstairs.' },
  { type: 'lounge', name: 'Sightseer Lounge', short: 'Lounge', num: '33038', blurb: 'Wraparound glass upstairs, café downstairs.' },
  { type: 'coach', name: 'Coach 1', short: 'Coach 1', num: '34094', seed: 6, blurb: '62 seats up, 12 down, restrooms and racks.' },
  { type: 'coach', name: 'Coach 2', short: 'Coach 2', num: '34071', seed: 7, blurb: 'Same plan as Coach 1: 62 seats up, 12 down.' },
  { type: 'coach', name: 'Coach-baggage car', short: 'Coach-bag', num: '31025', seed: 8, bag: 1, blurb: 'Coach upstairs, baggage room downstairs.' },
];
// the two engines at the front can be swapped as a pair
export const LOCOS = { alc42: CONSIST.slice(0, 2), p42: [
  { type: 'loco', kind: 'p42', name: 'P42DC locomotive', short: 'Loco 1', num: '138', lead: 1, len: 21.25, blurb: 'GE Genesis, 4,250 hp, in silver and blue. Leads the train.' },
  { type: 'loco', kind: 'p42', name: 'Second P42DC', short: 'Loco 2', num: '192', len: 21.25, blurb: 'Shares the pull over two mountain ranges.' }] };
for (const c of LOCOS.p42) Object.assign(c, P42);
for (const c of CONSIST) Object.assign(c, c.type === 'loco' ? LOCO : SPEC[c.bag ? 'bag' : c.type]);
// Signs at both ends: above the door, the car you are going into; beside it, the car you are in.
function endSigns(c, i) {
  const b = new Bld(), F = c.single || UF, put = (s, x, y) => {
    const j = i + s, n = CONSIST[j], ry = s > 0 ? -R : R, dir = s > 0 ? 'Next car, toward the rear' : 'Next car, toward the front';
    b.plane(sign([dir, n ? n.type === 'loco' ? 'Locomotive' : n.name : s > 0 ? 'End of train' : 'Front of train'], { bg: '#14294a', fg: '#ffffff', w: 768, h: 170, fs: 62, glow: .25 }), x - s * .012, y, -.93, .78, .173, ry);
    b.plane(sign([c.name, `Car ${i + 1} of ${CONSIST.length}`], { ...PLATE, w: 768, h: 170, fs: 62 }), x - s * .012, y, .93, .78, .173, ry);
  };
  if (c.two) for (const s of [-1, 1]) put(s, s * (EX - .06), F + 1.62);
  else if (c.type === 'baggage') for (const s of [-1, 1]) put(s, s * 12.17, F + 1.7);
  else { b.plane(sign(['Next car, toward the rear', CONSIST[i + 1].name], { bg: '#14294a', w: 768, h: 170, fs: 62, glow: .25 }), -6.64, F + 1.75, -.9, .8, .177, -R); }
  if (i === CONSIST.length - 1) { const t = new Bld(); tailEnd(t, HL, UF); const e = assemble(t); c.root.add(e); c.G.ends.add(e.userData.G.ends); }
  const g = assemble(b); c.root.userData.G.up.add(g);
}
export const buildCar = (c, i) => { const o = C[c.kind || c.type](c); if (!o.own) endSigns(o, i); return o; };
