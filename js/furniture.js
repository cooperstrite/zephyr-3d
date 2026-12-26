// Reusable furniture. Everything faces -x (the front of the train); origin is on the floor.
import * as THREE from 'three';
import { poster, proto, rrect, sign, rnd } from './kit.js';
const PI = Math.PI, R = PI / 2;
const S = () => new THREE.Shape();
const arch = (w, h, r = w * .42, sh = .13) => { const s = S(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - sh); s.bezierCurveTo(-w / 2, h - sh * .2, -w / 2 + r * .5, h, 0, h); s.bezierCurveTo(w / 2 - r * .5, h, w / 2, h - sh * .2, w / 2, h - sh); s.lineTo(w / 2, 0); s.lineTo(-w / 2, 0); return s; };
const tilt = (b, x, y, z, a, fn) => { b.T = new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationZ(-a)); fn(); b.T = null; };

const mats = {};
export function makeFurniture() {
  mats.placemat = poster((g, w, h) => { g.fillStyle = '#efe9da'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a4a72'; g.lineWidth = 5; g.strokeRect(16, 16, w - 32, h - 32); g.lineWidth = 2; g.strokeRect(26, 26, w - 52, h - 52); g.fillStyle = '#23406a'; g.textAlign = 'center'; g.font = '600 26px Georgia'; g.fillText('California Zephyr', w / 2, h / 2 - 4); g.font = 'italic 17px Georgia'; g.fillText('Chicago to the Pacific', w / 2, h / 2 + 24); }, 560, 392, 'placemat');
  proto('coachSeat', b => {
    b.box('steel', -.16, .16, 0, .05, -.42, .42); b.box('charcoal', -.1, .12, .05, .3, -.36, .36, .02);
    for (const z of [-.285, .285]) {
      b.rbox('shell', .56, .1, .53, .03, -.03, .335, z); b.rbox('leather', .54, .13, .5, .05, -.06, .425, z, 0, 0, -.05); b.rbox('leather', .1, .16, .5, .045, -.3, .385, z);
      tilt(b, .2, .4, z, .24, () => {
        b.ext('shell', arch(.5, .8), .06, .0, 0, 0, { ry: R, bevel: .025 });
        b.ext('leather', rrect(-.225, .225, .04, .5, .04, THREE.Shape), .035, -.055, 0, 0, { ry: R, bevel: .018 });
        for (const y of [.36, .4, .44]) b.box('shell', -.075, -.07, y, y + .004, -.2, .2);
        b.ext('quilt', arch(.44, .27, .2, .1), .03, -.06, .51, 0, { ry: R, bevel: .015 }); b.box('piping', -.078, -.06, .5, .508, -.225, .225);
        b.ext('quilt', arch(.44, .27, .2, .1), .012, .078, .51, 0, { ry: R, bevel: .01 }); b.box('piping', .08, .101, .5, .508, -.225, .225);
        b.rbox('shell', .014, .25, .4, .006, .098, .375, 0); b.rbox('chrome', .012, .012, .09, .004, .11, .47, 0); b.box('black', .104, .108, .455, .485, -.055, .055, .002); b.rbox('mesh', .022, .15, .36, .006, .104, .13, 0); b.box('cardRed', .094, .099, .13, .27, -.12, -.02); b.box('paper2', .096, .101, .14, .25, .0, .11); b.tube('chrome', [[.118, .205, -.18], [.122, .2, 0], [.118, .205, .18]], .004, 8);
      });
      b.rbox('plastic', .16, .03, .4, .012, .3, .2, z, 0, 0, .4);
    }
    for (const z of [-.565, 0, .565]) { const w = z ? .055 : .045; b.rbox('plastic', .46, .2, w, .022, -.02, .5, z); b.rbox('navyTrim', .42, .035, w + .012, .016, -.04, .612, z); if (z) b.cyl('steel', -.17, .52, z + Math.sign(z) * .03, .022, .01, 'z'); }
  });
  // bench for dining and lounge tables (seats two, faces -x)
  proto('bench', b => {
    b.box('steel', -.2, .16, 0, .04, -.4, .4); b.box('gray', -.14, .2, .04, .3, -.46, .46, .03);
    b.rbox('plastic', .52, .07, 1.02, .03, -.02, .33, 0); b.rbox('vinyl', .5, .13, .505, .05, -.03, .42, -.253); b.rbox('vinyl', .5, .13, .505, .05, -.03, .42, .253);
    tilt(b, .2, .36, 0, .13, () => {
      b.ext('plastic', arch(1.04, .68, .4, .16), .05, .03, 0, 0, { ry: R, bevel: .015 });
      b.ext('vinyl', arch(1.0, .64, .4, .16), .06, -.045, .03, 0, { ry: R, bevel: .025 }); b.ext('vinyl', arch(.99, .63, .4, .16), .02, .085, .02, 0, { ry: R, bevel: .012 });
      for (const y of [.24, .42]) b.box('navyTrim', -.0745, -.071, y, y + .004, -.47, .47); b.box('navyTrim', -.0745, -.071, .07, .58, -.002, .002);
    });
  });
  const table = (b, w = 1.06) => { b.rbox('top', .76, .032, w, .012, 0, .735, 0); b.box('bullnose', -.392, -.375, .717, .753, -w / 2, w / 2, .007); b.box('bullnose', .375, .392, .717, .753, -w / 2, w / 2, .007); b.box('bullnose', -.385, .385, .717, .753, -w / 2 - .01, -w / 2 + .008, .007); b.box('steel', -.05, .05, 0, .72, -w / 2 + .18, -w / 2 + .25, .01); b.box('steel', -.17, .17, 0, .02, -w / 2 + .1, -w / 2 + .33, .008); };
  proto('table', b => table(b));
  proto('pillowStack', b => { b.rbox('pillow', .46, .13, .36, .06, 0, .075, 0); b.rbox('pillow', .45, .13, .36, .06, .02, .19, .01, .05, .12); }); proto('blanketStack', b => { for (let i = 0; i < 4; i++) b.rbox('blanket', .36, .055, .3, .022, 0, .03 + i * .054, 0, 0, i * .05); });
  proto('placemat', b => { const g = new THREE.BoxGeometry(.4, .0015, .28); b.put(g.translate(0, .001, 0), b.placemat ||= mats.placemat, true); });
  proto('cafeTable', b => { table(b); b.box('chrome', -.05, .05, .752, .84, .36, .42, .005); b.box('linen', -.045, .045, .76, .86, .37, .41); });
  // laid dining table. -z is the aisle edge, +z the window
  proto('diningTable', b => {
    table(b); for (const [x, z] of [[-.2, -.27], [.2, -.27], [-.2, .2], [.2, .2]]) { const g = new THREE.BoxGeometry(.28, .0015, .4); if (x < 0) g.rotateY(PI); b.put(g.translate(x, .7525, z), mats.placemat, true); }
    for (const [x, z] of [[-.22, -.27], [.22, -.27], [-.22, .2], [.22, .2]]) {
      b.cyl('navyTrim', x, .7585, z, .1, .005, 'y', .13, 28); b.cyl('porcelain', x, .763, z, .1, .008, 'y', .122, 28); b.cyl('white', x, .767, z, .075, .004, 'y', .09, 28);
      b.cyl('linen', x, .785, z + .165, .019, .19, 'x', .019, 12); b.cyl('navyTrim', x, .785, z + .165, .0205, .035, 'x', .0205, 12);
      b.cyl('porcelain', x + (x > 0 ? .1 : -.1), .79, z - .14, .032, .075, 'y', .038);
    }
    b.cyl('chrome', 0, .84, .43, .013, .17, 'y', .018); for (let i = 0; i < 3; i++) { const a = i * 2.1, x = Math.sin(a) * .035, z = .43 + Math.cos(a) * .03; b.tube('leaf', [[0, .9, .43], [x * .7, .99, z], [x, 1.03 + i * .02, z]], .003, 6); b.ball(i ? 'white' : 'rose', x, 1.05 + i * .02, z, .024, .9); b.ball(i ? 'linen' : 'red', x, 1.056 + i * .02, z, .017, 1.1); }
    b.cyl('chrome', .1, .795, .42, .035, .08); b.box('black', -.12, -.07, .756, .81, .39, .44, .005); b.box('blanket', -.06, .09, .756, .8, .23, .33, .012);
    for (let i = 0; i < 6; i++) b.rbox(['red', 'yellow', 'linen'][i % 3], .035, .012, .06, .003, -.035 + i * .02, .805, .28 + (i % 2) * .02, .3, i, 0);
  });
  // Sightseer Lounge swivel chair
  proto('loungeChair', b => {
    b.cyl('steel', 0, .015, 0, .2, .03); b.cyl('steel', 0, .16, 0, .045, .28);
    b.rbox('white', .56, .1, .6, .04, 0, .32, 0); b.rbox('fabric', .52, .14, .48, .05, -.03, .42, 0);
    tilt(b, .2, .34, 0, .26, () => { b.ext('white', arch(.56, .62, .24, .12), .04, .035, 0, 0, { ry: R, bevel: .015 }); b.ext('fabric', arch(.5, .72, .22, .14), .07, -.05, .06, 0, { ry: R, bevel: .03 }); });
    for (const z of [-.285, .285]) { const s = S(); s.moveTo(-.27, 0); s.lineTo(.27, 0); s.lineTo(.33, .26); s.lineTo(-.2, .26); s.lineTo(-.27, .18); b.ext('white', s, .03, 0, .31, z - .015, { bevel: .01 }); b.rbox('navyTrim', .38, .025, .05, .01, .03, .59, z); }
  });
  proto('cupTable', b => { b.cyl('steel', 0, .24, 0, .025, .48); b.cyl('steel', 0, .01, 0, .13, .02); b.cyl('plastic', 0, .49, 0, .15, .03, 'y', .15, 28); });
  proto('curtain', b => {
    const s = S(), n = 40; const w = .2; for (let i = 0; i <= n; i++) { const x = -w / 2 + w * i / n, y = Math.sin(i * 1.15) * .017; i ? s.lineTo(x, y) : s.moveTo(x, y); } for (let i = n; i >= 0; i--) s.lineTo(-w / 2 + w * i / n, Math.sin(i * 1.15) * .017 + .006);
    b.ext('curtain', s, .8, 0, 0, 0, { rx: -R }); b.rbox('curtain', .15, .04, .05, .015, 0, .3, 0);
  });
  // Roomette, 1.98 long x 1.06 deep. z=0 is the aisle wall, +z the window. Walls are built by the car.
  const roomSeat = b => {
    b.box('charcoal', -.25, .27, 0, .27, -.32, .32, .02); b.rbox('fabric', .6, .16, .66, .06, -.03, .37, 0);
    tilt(b, .24, .4, 0, .16, () => { b.rbox('fabric', .13, .72, .66, .055, 0, .36, 0); b.rbox('linen', .012, .3, .4, .005, -.068, .58, 0); });
  };
  const pillow = (b, x, y, z, rz = 0, ry = 0) => { b.rbox('pillow', .14, .36, .5, .068, x, y, z, 0, ry, rz); };
  proto('roomDay', b => {
    for (const s of [1, -1]) { b.T = new THREE.Matrix4().makeTranslation(s * .59, 0, .6).multiply(new THREE.Matrix4().makeRotationY(s > 0 ? 0 : PI)); const T = b.T; roomSeatT(b, T); b.T = T; pillow(b, .1, .66, .05, -.25, .15); b.T = null; }
    // folded-away upper berth
    b.rbox('green', 1.86, .07, .68, .03, 0, 1.63, .72, -.55); b.rbox('steel', 1.88, .02, .02, .005, 0, 1.45, .43); b.rbox('steel', .16, .05, .02, .008, 0, 1.56, .52, -.55);
    // fold-down table and centre console
    b.box('gray', -.16, .16, .3, .66, .98, 1.05, .015); b.rbox('plastic', .34, .025, .4, .01, 0, .665, .84); b.box('plastic', -.3, .3, .62, .66, .97, 1.05, .01);
    b.cyl('white', 0.08, .75, .92, .028, .16); b.cyl('white', .08, .84, .92, .013, .02); b.box('charcoal', -.12, .0, .68, .684, .72, .88);
  });
  const roomSeatT = (b, T) => { // nested transform: seat back tilt inside the mirrored seat
    b.box('charcoal', -.25, .27, 0, .27, -.32, .32, .02); b.rbox('fabric', .58, .16, .66, .06, -.03, .37, 0);
    b.T = T.clone().multiply(new THREE.Matrix4().makeTranslation(.24, .4, 0)).multiply(new THREE.Matrix4().makeRotationZ(-.1)); b.rbox('fabric', .12, .74, .66, .055, 0, .37, 0); b.rbox('linen', .012, .28, .4, .005, -.064, .6, 0); b.T = T;
  };
  const bed = (b, L, W, y, z) => { b.rbox('charcoal', L, .06, W, .02, 0, y, z); b.rbox('linen', L - .02, .11, W - .02, .045, 0, y + .08, z); b.rbox('blanket', L * .66, .035, W + .012, .015, L * .16, y + .135, z); b.rbox('linen', .16, .03, W + .014, .012, -L * .2, y + .147, z); b.rbox('linen', .36, .12, W * .72, .055, -L / 2 + .22, y + .185, z, 0, 0, .12); };
  proto('roomNight', b => { b.box('charcoal', -.93, .93, 0, .34, .28, .92, .02); bed(b, 1.9, .7, .36, .64); bed(b, 1.86, .62, 1.27, .7); for (const x of [-.6, .6]) for (const d of [0, .06]) b.box('rubber', x - .02, x + .02, 1.3, 2.02, .4 + d, .404 + d); });
  // Bedroom, 1.98 long x 2.2 deep; z=0 is the corridor wall, z=2.2 the window.
  const bedShared = b => {
    // toilet/shower module
    const x0 = .1, x1 = .97; b.box('beige', x0, x0 + .035, 0, 2.03, .02, .28); b.box('beige', x0, x0 + .035, 0, 2.03, .8, .98); b.box('beige', x0, x0 + .035, 1.9, 2.03, .28, .8); b.box('beige', x0, x1, 0, 2.03, .96, 1.0);
    b.box('porcelain', x0 + .03, x1, .0, .04, .03, .96); b.cyl('porcelain', .72, .22, .32, .15, .4, 'y', .19); b.rbox('porcelain', .4, .035, .38, .015, .7, .44, .32); b.box('white', .88, .96, .4, 1.0, .1, .55, .02);
    b.cyl('chrome', .94, 1.5, .8, .035, .05, 'x', .05); b.tube('chrome', [[.95, 1.5, .8], [.9, 1.1, .84], [.93, .95, .8]], .008); b.box('steel', .945, .965, .9, 1.02, .75, .85, .005);
    b.box('steel', x0 - .006, x0 + .04, .0, 1.9, .272, .29); b.box('steel', x0 - .006, x0 + .04, .0, 1.9, .79, .808);
    // vanity
    b.box('beige', -.97, -.62, 0, .8, .62, 1.12, .01); b.rbox('white', .4, .035, .54, .012, -.79, .815, .87); b.cyl('steel', -.78, .826, .87, .12, .02, 'y', .15); b.tube('chrome', [[-.93, .83, .87], [-.93, .95, .87], [-.85, .96, .87]], .009); b.box('mirror', -.968, -.96, 1.0, 1.75, .64, 1.1); b.box('lamp', -.965, -.93, 1.79, 1.83, .66, 1.08);
  };
  const armchair = b => { b.box('charcoal', .42, .92, 0, .28, 1.5, 2.06, .02); b.rbox('fabric', .56, .15, .56, .055, .64, .38, 1.78); b.rbox('fabric', .13, .68, .56, .055, .89, .76, 1.78, 0, 0, -.1); for (const z of [1.48, 2.08]) b.rbox('fabric', .5, .1, .07, .03, .68, .54, z); };
  proto('bedDay', b => {
    bedShared(b); b.box('charcoal', -.9, -.36, 0, .28, 1.18, 2.12, .02); for (const z of [1.42, 1.9]) b.rbox('fabric', .62, .16, .475, .055, -.64, .38, z); for (const z of [1.42, 1.9]) { b.rbox('fabric', .13, .72, .475, .055, -.9, .76, z, 0, 0, .1); b.rbox('linen', .012, .26, .34, .005, -.832, .98, z, 0, 0, .1); }
    pillow(b, -.72, .64, 1.96, .3, .2); b.rbox('green', .07, .66, 1.0, .03, -.7, 1.64, 1.66, 0, 0, -.6); b.rbox('steel', .02, .02, 1.0, .005, -.46, 1.42, 1.66); armchair(b);
    b.rbox('plastic', .3, .025, .3, .01, .15, .665, 2.04); b.box('gray', .08, .22, .3, .65, 2.12, 2.18, .01);
  });
  proto('bedNight', b => {
    bedShared(b); b.T = new THREE.Matrix4().makeTranslation(-.46, 0, 1.64).multiply(new THREE.Matrix4().makeRotationY(-R)); b.box('charcoal', -.52, .52, 0, .34, -.46, .46, .02); bed(b, 1.06, .98, .36, 0); bed(b, 1.04, .7, 1.3, .13); b.T = null; armchair(b);
    b.tube('chrome', [[.0, .02, 1.3], [-.06, 1.5, 1.3]], .012, 4); b.tube('chrome', [[.0, .02, 1.6], [-.06, 1.5, 1.6]], .012, 4); for (let i = 1; i < 6; i++) b.cyl('chrome', -.012 * i * .9, i * .27, 1.45, .01, .3, 'z');
  });
  proto('slideDoor', b => { b.box('beige', -.32, .32, .01, 1.96, -.016, .016, .006); b.box('steel', -.33, -.31, .01, 1.96, -.02, .02); for (const s of [-1, 1]) { b.rbox('rubber', .44, 1.06, .006, .05, .0, 1.27, s * .017); b.rbox('curtain', .39, 1.01, .004, .04, .0, 1.27, s * .0195); b.box('steel', -.3, .3, .03, .2, s * .0165 - .002, s * .0165 + .002); } b.box('steel', .23, .27, .9, 1.06, -.035, .035, .006); });
  proto('plainDoor', b => { b.box('beige', -.32, .32, .01, 1.96, -.016, .016, .006); b.box('steel', -.32, .32, .02, .2, -.019, .019); b.box('steel', .23, .27, .9, 1.06, -.035, .035, .006); });
  proto('endDoor', b => { // slides across the car; thin in x
    b.box('steel', -.02, .02, .01, .98, -.4, .4); b.box('steel', -.02, .02, 1.72, 1.98, -.4, .4); b.box('steel', -.02, .02, .98, 1.72, -.4, -.2); b.box('steel', -.02, .02, .98, 1.72, .2, .4); b.box('rubber', -.024, .024, .96, .985, -.21, .21); b.box('rubber', -.024, .024, 1.715, 1.74, -.21, .21); b.box('rubber', -.024, .024, .96, 1.74, -.22, -.195); b.box('rubber', -.024, .024, .96, 1.74, .195, .22); b.box('glass', -.003, .003, .98, 1.72, -.2, .2);
    for (const x of [-.028, .028]) { b.box('black', x - .006, x + .006, .72, .92, .27, .35); b.box('steel', x - .012, x + .012, .02, .22, -.4, .4); }
  });
  proto('toilet', b => { b.cyl('porcelain', 0, .2, 0, .14, .4, 'y', .19); b.rbox('porcelain', .4, .035, .42, .015, -.02, .43, 0); b.rbox('porcelain', .06, .4, .4, .02, .17, .65, 0, 0, 0, -.1); b.box('steel', .22, .26, 0, 1.1, -.32, .32, .01); b.box('black', .214, .222, .82, .9, -.05, .05); b.cyl('white', .1, .72, -.38, .055, .1, 'z'); });
  proto('sink', b => { b.box('beige', -.22, .22, 0, .8, -.3, .3, .01); b.rbox('white', .48, .035, .64, .012, 0, .82, 0); b.cyl('steel', -.02, .832, 0, .14, .02, 'y', .17); b.tube('chrome', [[.16, .83, 0], [.16, .97, 0], [.05, .98, 0]], .01); b.box('mirror', .2, .215, 1.02, 1.75, -.29, .29); b.box('lamp', .17, .2, 1.79, 1.84, -.27, .27); b.cyl('linen', -.05, .9, .24, .03, .11); b.box('steel', .16, .215, 1.05, 1.35, -.42, -.32, .005); });
  for (const [n, m, w, h, d] of [['caseA', 'bagA', .62, .42, .26], ['caseB', 'bagB', .54, .36, .23], ['caseC', 'bagC', .68, .46, .28]]) proto(n, b => { b.rbox(m, w, h, d, .045, 0, h / 2 + .02, 0); b.rbox('black', .14, .03, .03, .01, 0, h + .035, 0); for (const x of [-.18, 0, .18]) b.box(m, x - .015, x + .015, .06, h - .02, d / 2, d / 2 + .008); for (const x of [-w / 2 + .06, w / 2 - .06]) b.cyl('black', x, .02, 0, .022, d * .8, 'z'); });
  proto('duffel', b => { b.cyl('bagA', 0, .17, 0, .16, .6, 'x', .16, 18); b.tube('black', [[-.15, .3, .06], [-.1, .42, 0], [.1, .42, 0], [.15, .3, .06]], .012); });
  proto('stool', b => { b.cyl('steel', 0, .3, 0, .03, .6); b.cyl('vinyl', 0, .64, 0, .17, .08); });
  proto('cans', b => { for (let i = 0; i < 6; i++) b.cyl(['red', 'blanket', 'leaf', 'yellow', 'steel', 'rose'][i], 0, .06, i * .075, .032, .12, 'y', .032, 14); });
  proto('bottles', b => { for (let i = 0; i < 5; i++) { b.cyl(['leaf', 'rose', 'black', 'yellow', 'leaf'][i], 0, .09, i * .085, .034, .18, 'y', .034, 14); b.cyl('black', 0, .215, i * .085, .012, .07, 'y', .012, 10); } });
  proto('oven', b => { b.box('steel', -.33, .33, 0, 1.75, -.32, .32, .008); for (const y of [.25, .95]) { b.box('black', -.26, .26, y, y + .5, -.327, -.318, .004); b.cyl('chrome', 0, y + .56, -.36, .012, .5, 'x'); } b.box('screen', -.12, .12, 1.6, 1.68, -.326, -.318); });
  proto('fridge', b => { b.box('steel', -.36, .36, 0, 1.85, -.34, .34, .01); b.box('steel', -.34, -.005, .1, 1.8, -.36, -.34, .005); b.box('steel', .005, .34, .1, 1.8, -.36, -.34, .005); for (const x of [-.05, .05]) b.cyl('chrome', x, 1, -.39, .01, .5); });
  proto('truck', b => { // two-axle passenger truck
    for (const z of [-.96, .96]) { b.box('truck', -1.65, 1.65, .5, .72, z - .07, z + .07, .04); b.box('truck', -.55, .55, .32, .62, z - .1, z + .1, .05); for (const x of [-.3, .3]) for (let i = 0; i < 5; i++) b.cyl('truck', x, .7 + i * .055, z, .13, .028); for (const x of [-1.3, 1.3]) { b.rbox('truck', .36, .32, .16, .05, x, .47, z + Math.sign(z) * .06); b.cyl('steel', x, .47, z + Math.sign(z) * .15, .1, .03, 'z'); } }
    for (const x of [-1.3, 1.3]) { b.cyl('truck', x, .457, 0, .08, 1.9, 'z'); for (const s of [-1, 1]) { b.cyl('wheel', x, .457, s * .76, .44, .1, 'z', .44, 40); b.cyl('tread', x, .457, s * .76, .457, .085, 'z', .457, 48); b.cyl('tread', x, .457, s * .7, .485, .02, 'z', .485, 48); b.cyl('truck', x, .457, s * .82, .3, .03, 'z', .3, 32); } }
    b.box('truck', -.25, .25, .55, .95, -.85, .85, .05);
  });
}
