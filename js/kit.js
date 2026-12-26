// Materials, textures and a small geometry builder. Units are metres; y=0 is the top of the rail.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const manager = new THREE.LoadingManager();
const loader = new THREE.TextureLoader(manager);
export const interiorMats = [], exteriorMats = [];
export const M = {}; export const LEVEL = { single: false }; // one-level cars sit at their own floor and lamp heights

function img(file, size, srgb) {
  const t = loader.load('tex/' + file + '.jpg');
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / size, 1 / size); t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// ---- wear: scuffs, dust, worn carpet and soft light from the ceiling fixtures, worked out per pixel ----
const wearU = { wearMap: { value: null }, uLamp: { value: 0 }, uWear: { value: 1 }, uDim: { value: 1 }, uDay: { value: new THREE.Vector3() } }; export { wearU };
function wearTexture() { // R: broad blotches, G: fine speckle, B: hairline scratches
  const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), d = g.createImageData(n, n); let s = 99; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  const lat = {}, val = (x, y, f) => { const k = lat[f] ||= Float32Array.from({ length: f * f }, r), u = x * f, v = y * f, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), h = (i, j) => k[(j % f) * f + (i % f)]; return (h(i, j) * (1 - p) + h(i + 1, j) * p) * (1 - q) + (h(i, j + 1) * (1 - p) + h(i + 1, j + 1) * p) * q; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / n, i = (y * n + x) * 4; d.data[i] = 255 * (val(u, v, 4) * .45 + val(u, v, 9) * .3 + val(u, v, 23) * .25); d.data[i + 1] = 255 * (val(u, v, 60) * .5 + val(u, v, 170) * .5); d.data[i + 2] = 0; d.data[i + 3] = 255; }
  const s2 = document.createElement('canvas'); s2.width = s2.height = n; const h = s2.getContext('2d', { willReadFrequently: true }); h.fillStyle = '#000'; h.fillRect(0, 0, n, n); for (let i = 0; i < 420; i++) { const a = (r() - .5) * 1.1 + (r() > .8 ? 1.5 : 0), x = r() * n, y = r() * n, l = 8 + r() * 80; h.strokeStyle = `rgba(255,255,255,${.15 + r() * .6})`; h.lineWidth = .5 + r() * .8; h.beginPath(); h.moveTo(x, y); h.quadraticCurveTo(x + Math.cos(a) * l * .5 + r() * 6, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); h.stroke(); }
  const q = h.getImageData(0, 0, n, n).data; for (let i = 0; i < q.length; i += 4) d.data[i + 2] = q[i]; g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = 1000; t.anisotropy = 4; return t;
}
const VS = ['#include <common>\nvarying vec3 vW; varying vec3 vL; varying vec3 vWN;', `#include <project_vertex>
  vec4 wq = vec4(transformed, 1.); vec3 wn = objectNormal;
  #ifdef USE_INSTANCING
    wq = instanceMatrix * wq; wn = mat3(instanceMatrix) * wn;
  #endif
  vL = wq.xyz; vW = vec3(wq.x, (modelMatrix * wq).y, wq.z); vWN = normalize(mat3(modelMatrix) * wn);`];
const FS = `uniform sampler2D wearMap; uniform float uLamp, uWear, uDim; uniform vec3 uDay; varying vec3 vW; varying vec3 vL; varying vec3 vWN; float wA, wB, wC;
  vec3 wearAt(vec3 p, vec3 n, float k) { vec3 a = abs(n); vec2 u = a.y > .6 ? p.xz : a.x > a.z ? p.zy : p.xy; return texture2D(wearMap, u * k).rgb; }`;
// kind: soft (cloth, carpet), hard (panels, metal), ext (outside of the train)
export function addWear(m, kind) {
  const one = () => LEVEL.single && !/^g[A-Z]/.test(m.name);
  const floor = /carpet|brick|grit/i.test(m.name), metal = m.metalness > .5;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, wearU); s.vertexShader = s.vertexShader.replace('#include <common>', VS[0]).replace('#include <project_vertex>', VS[1]);
    let f = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FS);
    const body = kind === 'ext' ? `
      vec3 w1 = wearAt(vW, vWN, .11), w2 = wearAt(vW * vec3(1., .12, 1.), vWN, .9); wA = w1.r; wB = w2.g; wC = 0.;
      float dust = clamp(smoothstep(2.9, .5, vW.y) * (.35 + w1.r) * .42 + smoothstep(.56, .85, w2.r) * .12 + smoothstep(.45, .8, wearAt(vW * vec3(1., .035, 1.) + 2.3, vWN, 1.7).r) * smoothstep(4.6, 1.6, vW.y) * .15 + max(0., vWN.y) * .16, 0., .6) * uWear;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.30, .255, .205), dust * ${metal ? '.62' : '.5'}); wC = dust;`
      : `
      vec3 w1 = wearAt(vW, vWN, .23), w2 = wearAt(vW + 3.7, vWN, 1.35); wA = w1.r; wB = w2.g; wC = w2.b;
      float fy = ${one() ? 'vW.y - 1.31' : 'vW.y > 2.45 ? vW.y - 2.65 : vW.y - .46'}, low = smoothstep(.34, .0, fy) * step(-.08, fy);
      float up = step(.6, vWN.y);
      ${floor ? `float path = exp(-pow((vW.z + .02) / .34, 2.)) * up; float stain = smoothstep(.62, .78, w1.r * .7 + w2.r * .3);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.33))) * 1.5 + .012, path * (.22 + w1.r * .3) * uWear); diffuseColor.rgb *= 1. - stain * .3 * uWear; diffuseColor.rgb += step(.79, w2.g) * .035 * uWear;`
      : `diffuseColor.rgb *= 1. - (smoothstep(.5, .85, w1.r) * .13 + low * (1. - up) * (.12 + smoothstep(.4, .7, w2.r) * .3)) * uWear; ${kind === 'hard' ? 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.35,.34,.32), wC * .16 * uWear); diffuseColor.rgb *= 1. - low * (1. - up) * wC * .5 * uWear;' : 'diffuseColor.rgb *= .94 + w2.g * .12;'}`}`;
    f = f.replace('#include <color_fragment>', '#include <color_fragment>\n' + body).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (kind === 'ext' ? 'roughnessFactor = clamp(roughnessFactor + wC * .75 + (wA - .5) * .14, .06, 1.);' : 'roughnessFactor = clamp(roughnessFactor + ((wA - .5) * .34 + (wB - .5) * .16 + wC * .1) * uWear, .05, 1.);')).replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + (kind === 'ext' ? 'metalnessFactor *= 1. - wC * .8;' : ''));
    if (kind === 'ext' && /flute|ribbed/.test(m.name)) f = f.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, nonPerturbedNormal, smoothstep(.014, .05, fwidth(vW.y) + fwidth(vW.x) * .15)));');
    if (kind !== 'ext' && !(m.emissiveIntensity > 1)) f = f.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if (uDay.g > .001) { bool upd = vL.y > 2.5; float wy = ${one() ? '2.38' : 'upd ? 3.7 : 1.56'}; vec3 wn = normalize(vWN) * (gl_FrontFacing ? 1. : -1.), dl = vec3(0.); for (int i = 0; i < 2; i++) { float sd = i == 0 ? 1. : -1.; vec3 L = vec3(0., wy - vL.y, sd * 1.47 - vL.z); float d2 = dot(L, L), own = smoothstep(-.5, .5, vL.z * sd); L /= sqrt(d2 + 1e-4); dl += uDay * max(0., dot(wn, L) * .85 + .15) / (d2 * 1.6 + .55) * mix(.3, 1., own) * smoothstep(-.05, .5, dot(vec3(0., 0., -sd), -L) + .35); } totalEmissiveRadiance += diffuseColor.rgb * (1. - metalnessFactor0()) * dl * uDim; }
      if (uLamp > 0.) { bool upd = vL.y > 2.5; float dx = mod(vL.x + 11.2 + .99, 1.98) - .99, dy = ${one() ? '3.4' : '(upd ? 4.68 : 2.4)'} - vL.y; vec3 tl = vec3(-dx, dy, -vL.z); float d2 = dot(tl, tl); vec3 ln = normalize(tl);
        float nl = max(0., dot(normalize(vWN) * (gl_FrontFacing ? 1. : -1.), ln) * .8 + .2), nl2 = max(0., vWN.y * .5 + .5);
        float rm = smoothstep(1.6, .35, abs(vL.z)); totalEmissiveRadiance += diffuseColor.rgb * (1. - metalnessFactor0()) * vec3(1., .87, .7) * uLamp * max(0., ln.y * .75 + .25) * (nl / (d2 + .35) * (.4 + .6 * rm) + nl2 * .06); }`).replace('void main() {', `float metalnessFactor0() { return ${metal ? '.75' : '.0'}; }\nvoid main() {`);
    s.fragmentShader = f.replace('#include <aomap_fragment>', '#include <aomap_fragment>\n reflectedLight.indirectDiffuse *= uDim; reflectedLight.indirectSpecular *= uDim;');
  };
  m.customProgramCacheKey = () => 'wear' + kind + floor + metal + /flute|ribbed/.test(m.name) + (m.emissiveIntensity > 1);
}
// Inside a tunnel: daylight fades from each surface as it passes the portal, and the wall lamps sweep over it. x = distance of the train's origin along the track, y,z = the bore, w = on
export const tunU = { value: new THREE.Vector4(0, -1e6, -1e6, 0) };
export function tunnelLit(m) {
  if (m.userData.tun || m.isShaderMaterial) return; m.userData.tun = 1; const prev = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m), k0 = m.hasOwnProperty('customProgramCacheKey') ? key() : m.onBeforeCompile.toString().length + '';
  m.onBeforeCompile = (s, r) => { prev?.call(m, s, r); s.uniforms.tunU = tunU; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec4 tunU; float tunK;\nvoid main() {').replace('#include <aomap_fragment>', `#include <aomap_fragment>
    if (tunU.w > .5) { vec3 tp = cameraPosition + (-vViewPosition) * mat3(viewMatrix); float ts = tunU.x - tp.x; tunK = smoothstep(tunU.y - 3., tunU.y + 16., ts) * smoothstep(tunU.z + 3., tunU.z - 16., ts); float ti = smoothstep(tunU.y - .5, tunU.y + 1.5, ts) * smoothstep(tunU.z + .5, tunU.z - 1.5, ts);
      if (tunK > 0. || ti > 0.) { reflectedLight.indirectDiffuse *= 1. - tunK * .97; reflectedLight.indirectSpecular *= 1. - tunK * .97; reflectedLight.directDiffuse *= 1. - ti; reflectedLight.directSpecular *= 1. - ti;
        vec3 wn = normal * mat3(viewMatrix), wv = normalize(cameraPosition - tp); vec3 tl = vec3(0.); for (int i = 0; i < 4; i++) { float dx = mod(ts + 7., 14.) - 7. + (i < 2 ? 0. : (mod(ts + 7., 14.) < 7. ? 14. : -14.)), sd = mod(float(i), 2.) * 2. - 1.; vec3 L = vec3(dx, 4.95 - tp.y, sd * 3.05 - tp.z); float d2 = dot(L, L); L /= sqrt(d2); float nl = max(0., dot(wn, L)), h = max(0., dot(wn, normalize(L + wv))); tl += (diffuseColor.rgb * nl * .9 + mix(vec3(.04), diffuseColor.rgb, metalnessFactor) * pow(h, mix(90., 8., roughnessFactor)) * mix(2.2, .35, roughnessFactor)) * 6.5 / (d2 + .8); }
        reflectedLight.directDiffuse += (tl + diffuseColor.rgb * .03) * vec3(1., .74, .46) * ti; } }`); };
  m.customProgramCacheKey = () => 'tun' + k0 + (m.name || ''); m.needsUpdate = true;
}
export function canvasTex(w, h, draw, opt = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  if (opt.size) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / opt.size[0], 1 / opt.size[1]); }
  if (!opt.linear) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// Turns a height function into a tangent-space normal map
function heightNormal(n, fn, strength, size) {
  const H = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) H[y * n + x] = fn(x / n, y / n);
  return canvasTex(n, n, g => {
    const d = g.createImageData(n, n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const a = H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n], b = H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x];
      const nx = -a * strength, ny = b * strength, l = Math.hypot(nx, ny, 1), i = (y * n + x) * 4;
      d.data[i] = (nx / l * .5 + .5) * 255; d.data[i + 1] = (ny / l * .5 + .5) * 255; d.data[i + 2] = (1 / l * .5 + .5) * 255; d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
  }, { linear: true, size });
}
function mat(name, o, ext) {
  const m = new (o.clearcoat || o.sheen ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)(o);
  m.name = name; M[name] = m; (ext ? exteriorMats : interiorMats).push(m); return m;
}
let seed = 7; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const reseed = s => { seed = s; };

export function makeMaterials() {
  const V2 = (a) => new THREE.Vector2(a, a);
  const lN = img('leather_white_n', .5), lR = img('leather_white_r', .5), cN = img('dirty_carpet_n', .6), vN = img('velour_velvet_n', .4), tN = img('terry_cloth_n', .35);
  const quilt = heightNormal(256, (u, v) => { const a = Math.abs(((u + v) * 1) % 1 - .5) * 2, b = Math.abs(((u - v + 1) * 1) % 1 - .5) * 2; return Math.pow(Math.min(1 - a, 1 - b), .45); }, 9, [.075, .1]);
  const quiltC = canvasTex(256, 256, g => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(20,28,48,.75)'; g.lineWidth = 9; g.filter = 'blur(3px)'; for (const o of [-256, 0, 256]) { g.beginPath(); g.moveTo(o - 128, -128 + 0); g.lineTo(o + 384, 384); g.moveTo(o + 384, -128); g.lineTo(o - 128, 384); g.stroke(); } }, { size: [.075, .1] });
  const ribs = heightNormal(128, (u, v) => { const t = (v * 2) % 1; return t < .7 ? Math.sin(t / .7 * Math.PI) : 0; }, 7, [.2, .11]);
  const pleat = heightNormal(128, u => .5 + .5 * Math.sin(u * Math.PI * 4), 5, [.12, .12]);
  const brushed = canvasTex(256, 256, (g) => { g.fillStyle = '#888'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${rnd() > .5 ? 255 : 0},${rnd() > .5 ? 255 : 0},0,.05)`; g.fillStyle = rnd() > .5 ? 'rgba(255,255,255,.022)' : 'rgba(0,0,0,.022)'; g.fillRect(rnd() * 256, rnd() * 256, 30 + rnd() * 160, 1); } }, { linear: true, size: [.7, .7] });
  const carpet = canvasTex(512, 512, (g) => {
    g.fillStyle = '#2b364b'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 26000; i++) { const v = rnd(); g.fillStyle = v > .5 ? 'rgba(70,84,112,.22)' : 'rgba(5,8,16,.3)'; g.fillRect(rnd() * 512, rnd() * 512, 2, 2); }
    for (let i = 0; i < 520; i++) { g.fillStyle = ['rgba(196,178,96,.75)', 'rgba(110,140,180,.7)', 'rgba(210,210,190,.5)'][i % 3]; const x = Math.floor(rnd() * 64) * 8; g.fillRect(rnd() * 512, x, 6 + rnd() * 14, 1.6); }
  }, { size: [.8, .8] });
  const fabric = canvasTex(256, 256, g => {
    g.fillStyle = '#1b2c5c'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() > .5 ? 'rgba(80,110,190,.16)' : 'rgba(0,0,20,.18)'; g.fillRect(rnd() * 256, rnd() * 256, 2, 1); }
    for (let i = 0; i < 60; i++) { g.save(); g.translate(rnd() * 256, rnd() * 256); g.rotate(rnd() * 6.3); g.fillStyle = 'rgba(70,120,190,.42)'; g.beginPath(); g.moveTo(0, -4); g.lineTo(4, 4); g.lineTo(-4, 4); g.fill(); g.restore(); }
  }, { size: [.35, .35] });
  const perf = canvasTex(64, 64, g => { g.fillStyle = '#a9a9a5'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#1b1b1b'; for (const [x, y] of [[16, 16], [48, 48], [48, 16], [16, 48]]) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } }, { size: [.022, .022] });
  const louver = canvasTex(8, 64, (g) => { const q = g.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, '#cfd1d0'); q.addColorStop(.8, '#85888a'); q.addColorStop(1, '#2d2f31'); g.fillStyle = q; g.fillRect(0, 0, 8, 64); }, { size: [.1, .035] });

  mat('leather', { color: '#b3b0ab', map: null, normalMap: lN, normalScale: V2(.8), roughnessMap: lR, roughness: .72 });
  mat('shell', { color: '#77746f', normalMap: lN, normalScale: V2(.5), roughness: .6 });
  mat('quilt', { color: '#34496f', map: quiltC, normalMap: quilt, normalScale: V2(.9), roughness: .5 });
  mat('vinyl', { color: '#1a2b4b', normalMap: lN, normalScale: V2(.9), roughnessMap: lR, roughness: .55 });
  mat('piping', { color: '#b3243a', roughness: .5 });
  mat('plastic', { color: '#d5d5d1', roughness: .42 });
  mat('navyTrim', { color: '#22324d', roughness: .55 });
  mat('steel', { color: '#c4c9ce', metalness: 1, roughness: .66, roughnessMap: brushed });
  mat('chrome', { color: '#dddddb', metalness: 1, roughness: .16 });
  mat('perf', { map: perf, metalness: .6, roughness: .5 });
  mat('carpet', { map: carpet, normalMap: cN, normalScale: V2(1.2), roughness: 1 });
  mat('carpetDark', { color: '#2b3240', normalMap: cN, normalScale: V2(1.2), roughness: 1 });
  mat('rackCarpet', { color: '#9b9284', normalMap: cN, normalScale: V2(1), roughness: 1 });
  mat('fabric', { map: fabric, normalMap: vN, normalScale: V2(.7), roughness: .95, sheen: .5, sheenColor: new THREE.Color('#5570b8'), sheenRoughness: .5 });
  mat('curtain', { color: '#1b2646', normalMap: pleat, normalScale: V2(1.3), roughness: .95, side: 2 });
  mat('cherry', { color: '#938474', map: img('cherry_veneer_d', 1.1, 1), normalMap: img('cherry_veneer_n', 1.1), roughness: .38 });
  mat('beige', { color: '#c8c2b9', normalMap: lN, normalScale: V2(.18), roughness: .55 });
  mat('gray', { color: '#a9aaa8', normalMap: lN, normalScale: V2(.18), roughness: .5 });
  mat('charcoal', { color: '#30343b', normalMap: vN, normalScale: V2(.4), roughness: .85 });
  mat('navyWall', { color: '#26344f', normalMap: vN, normalScale: V2(.5), roughness: .9 });
  mat('green', { color: '#33443f', normalMap: vN, normalScale: V2(.8), roughness: .95 });
  mat('cream', { color: '#e2dfd8', roughness: .36 });
  mat('white', { color: '#e6e5e0', roughness: .32 });
  mat('cove', { color: '#efe8d9', emissive: '#ffe9c8', emissiveIntensity: .3, roughness: .8 });
  mat('gloss', { color: '#e9e7e1', roughness: .14, metalness: .05 }); mat('panel', { color: '#d9d7d0', roughness: .3, metalness: .1 });
  mat('cherryHall', { color: '#9c7463', map: M.cherry.map, normalMap: M.cherry.normalMap, normalScale: V2(.5), roughness: .26 });
  mat('kick', { color: '#3a434d', roughness: .55, metalness: .3 }); mat('glowStrip', { color: '#cfd69a', emissive: '#d8e59a', emissiveIntensity: .12, roughness: .7 });
  mat('pillow', { color: '#ffffff', normalMap: tN, normalScale: V2(.35), roughness: .95, map: canvasTex(512, 512, g => { g.fillStyle = '#f1efe9'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#27324b'; g.lineWidth = 3; for (const k of [0, 1]) { g.beginPath(); g.moveTo(40 + k * 60, 0); g.bezierCurveTo(200 + k * 70, 160, 210 + k * 40, 330, 70 + k * 190, 512); g.stroke(); } }, { size: [.62, .62] }) });
  mat('paper2', { color: '#e4e0d2', roughness: .7 }); mat('mesh', { color: '#1f2226', roughness: .8 }); mat('cardRed', { color: '#a8242c', roughness: .4 }); mat('cardGreen', { color: '#2f5a4a', roughness: .4 }); M.vinyl.roughness = .42;
  mat('lamp', { color: '#fff', emissive: '#fff0dc', emissiveIntensity: 5 });
  mat('exitGlow', { color: '#200', emissive: '#ff5a2a', emissiveIntensity: 1.6 });
  mat('brick', { color: '#7a5046', normalMap: img('concrete_floor_02_n', 1.2), normalScale: V2(.25), roughness: .36 });
  mat('nosing', { color: '#23211f', roughness: .8 });
  mat('grit', { color: '#5d5f60', normalMap: cN, normalScale: V2(.7), roughness: .85 });
  mat('linen', { color: '#efeeea', normalMap: tN, normalScale: V2(.45), roughness: .95 });
  mat('blanket', { color: '#32508b', normalMap: tN, normalScale: V2(1), roughness: 1 });
  mat('top', { color: '#d8d2c4', roughness: .3 });
  mat('bullnose', { color: '#c08a72', roughness: .4 });
  mat('porcelain', { color: '#efefec', roughness: .12 });
  mat('mirror', { color: '#c9ced1', metalness: 1, roughness: .5 });
  mat('rubber', { color: '#151617', roughness: .75 });
  mat('black', { color: '#0b0c0d', roughness: .4 });
  mat('red', { color: '#b3121d', roughness: .45 });
  mat('rose', { color: '#a90f22', roughness: .7, side: 2 });
  mat('leaf', { color: '#3f6b37', roughness: .8, side: 2 });
  mat('yellow', { color: '#d9a81a', roughness: .55 });
  mat('louver', { map: louver, metalness: .3, roughness: .5 });
  mat('bagA', { color: '#27313f', normalMap: vN, roughness: .8 }); mat('bagB', { color: '#7b2230', roughness: .5 }); mat('bagC', { color: '#54606a', roughness: .35 });
  mat('screen', { color: '#020304', emissive: '#2c5f8e', emissiveIntensity: .35, roughness: .2 });
  // exterior
  mat('ribbed', { color: '#c4c6c6', metalness: .92, roughness: .36, normalMap: ribs, normalScale: V2(.75) }, 1);
  mat('skin', { color: '#c4c6c6', metalness: .92, roughness: .3, roughnessMap: null }, 1);
  mat('sRed', { color: '#b5202e', roughness: .35 }, 1); mat('sWhite', { color: '#eceeee', roughness: .35 }, 1); mat('sBlue', { color: '#15417c', roughness: .35 }, 1);
  mat('capsule', { color: '#8b9096', roughness: .7 }); mat('truck', { color: '#2b2a28', roughness: .8, metalness: .3 }, 1); mat('wheel', { color: '#5b5350', roughness: .5, metalness: .8 }, 1); mat('tread', { color: '#c9c7c4', roughness: .2, metalness: 1 }, 1);
  mat('grille', { map: louver, metalness: .3, roughness: .5 }, 1);
  mat('gasket', { color: '#101112', roughness: .6 }, 1);
  mat('locoNavy', { color: '#122a4e', roughness: .28, clearcoat: .6, clearcoatRoughness: .15 }, 1);
  mat('headlamp', { color: '#fff', emissive: '#fff4d8', emissiveIntensity: 9 }, 1); mat('marker', { color: '#500', emissive: '#ff1a10', emissiveIntensity: 4 }, 1);
  M.glass = new THREE.MeshStandardMaterial({ color: '#0a1013', metalness: 0, roughness: .04, transparent: true, opacity: .1, depthWrite: false, side: 2 }); M.glass.name = 'glass'; exteriorMats.push(M.glass);
  M.glass.onBeforeCompile = s => { Object.assign(s.uniforms, wearU); s.vertexShader = s.vertexShader.replace('#include <common>', VS[0]).replace('#include <project_vertex>', VS[1]); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FS).replace('#include <color_fragment>', `#include <color_fragment>
      vec3 w1 = wearAt(vW, vec3(0., 0., 1.), .7), w2 = wearAt(vW * vec3(1., .8, 1.) + 5., vec3(0., 0., 1.), 1.9); float fy = vW.y > 2.45 ? vW.y - 3.38 : vW.y - 1.26;
      float sm = smoothstep(.55, .9, w1.r) * .016 + smoothstep(.6, .85, w2.r) * .01 + step(.86, w2.g) * .012 + w2.b * .012 + smoothstep(.12, .0, fy) * step(0., fy) * .06; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .6, .55), clamp(sm * 9., 0., 1.)); diffuseColor.a += sm * uWear * uDim;`).replace('#include <aomap_fragment>', '#include <aomap_fragment>\n reflectedLight.indirectSpecular *= mix(1., uDim, step(.5, uDim));'); };
  M.dkglass = mat('dkglass', { color: '#06090c', roughness: .05, metalness: .2 }, 1);
  wearU.wearMap.value = wearTexture();
  const soft = /leather|quilt|vinyl|carpet|fabric|curtain|linen|blanket|charcoal|navyWall|green|bagA|shell/i, skip = /cove|lamp|glow|screen|mirror|glass|headlamp|marker|tread|perf$/i;
  for (const m of interiorMats) if (!skip.test(m.name)) addWear(m, soft.test(m.name) ? 'soft' : 'hard');
  for (const m of exteriorMats) if (!skip.test(m.name)) addWear(m, 'ext');
}
// ---- signs -------------------------------------------------------------
const signCache = {};
export function sign(lines, o = {}) {
  const key = JSON.stringify([lines, o]); if (signCache[key]) return signCache[key];
  const w = o.w || 512, h = o.h || 128;
  const t = canvasTex(w, h, g => {
    if (o.bg !== 'none') { g.fillStyle = o.bg || '#5d5b4d'; g.fillRect(0, 0, w, h); }
    if (o.border) { g.strokeStyle = o.border; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); }
    g.fillStyle = o.fg || '#f1efe6'; g.textAlign = o.align || 'center'; g.textBaseline = 'middle';
    const L = [].concat(lines), s = o.fs || Math.min(h / L.length * .62, w / Math.max(...L.map(x => x.length)) * 1.6);
    g.font = `${o.italic ? 'italic ' : ''}${o.wt || 600} ${s}px "Frutiger","Segoe UI","Helvetica Neue",Arial,sans-serif`;
    L.forEach((x, i) => g.fillText(x, o.align === 'left' ? 24 : w / 2, h * (i + .5) / L.length, w * .9));
  });
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: .5, transparent: o.bg === 'none', emissive: o.glow ? '#fff' : '#000', emissiveMap: o.glow ? t : null, emissiveIntensity: o.glow || 0, polygonOffset: true, polygonOffsetFactor: -2 });
  m.name = 'sign'; if (!o.glow) addWear(m, o.ext ? 'ext' : 'hard'); (o.ext ? exteriorMats : interiorMats).push(m); return signCache[key] = m;
}
export function poster(draw, w, h, key) { return signCache[key] || (signCache[key] = (() => { const m = new THREE.MeshStandardMaterial({ map: canvasTex(w, h, draw), roughness: .35 }); interiorMats.push(m); return m; })()); }

// ---- geometry ----------------------------------------------------------
const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler(0, 0, 0, 'ZYX'), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3();
function boxUV(g) {
  const p = g.attributes.position, n = g.attributes.normal, u = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = Math.abs(n.getX(i)), y = Math.abs(n.getY(i)), z = Math.abs(n.getZ(i));
    if (y > x && y > z) { u[2 * i] = p.getZ(i); u[2 * i + 1] = p.getX(i); } else if (x > z) { u[2 * i] = p.getZ(i); u[2 * i + 1] = p.getY(i); } else { u[2 * i] = p.getX(i); u[2 * i + 1] = p.getY(i); }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(u, 2));
}
function norm(g) {
  if (!g.index) { const n = g.attributes.position.count, a = new Uint32Array(n); for (let i = 0; i < n; i++) a[i] = i; g.setIndex(new THREE.BufferAttribute(a, 1)); }
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  g.morphAttributes = {}; return g;
}
export const rrect = (x0, x1, y0, y1, r, S = THREE.Path) => {
  const s = new S(); s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r); s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1); s.lineTo(x0 + r, y1); s.quadraticCurveTo(x0, y1, x0, y1 - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0); return s;
};
export class Bld {
  constructor() { this.parts = new Map(); this.inst = new Map(); this.g = 'up'; this.solid = []; this.labels = []; this.lights = []; this.doors = []; this.seats = []; this.T = null; }
  put(geo, m, keepUV) {
    if (typeof m === 'string') { if (!M[m]) throw Error('material ' + m); m = M[m]; }
    norm(geo); if (this.T) geo.applyMatrix4(this.T); if (!keepUV) boxUV(geo);
    const k = this.g + '|' + m.uuid; if (!this.parts.has(k)) this.parts.set(k, { g: this.g, m, a: [] }); this.parts.get(k).a.push(geo); return this;
  }
  at(x, y, z, rx = 0, ry = 0, rz = 0) { mtx.compose(v.set(x, y, z), q.setFromEuler(eu.set(rx, ry, rz)), one); return mtx; }
  box(m, x0, x1, y0, y1, z0, z1, r = 0) {
    const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0);
    const g = r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d);
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return this.put(g, m);
  }
  rbox(m, w, h, d, r, x, y, z, rx = 0, ry = 0, rz = 0) { const g = r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d); g.applyMatrix4(this.at(x, y, z, rx, ry, rz)); return this.put(g, m); }
  cyl(m, x, y, z, r, h, axis = 'y', r2 = r, seg = 20) { const g = new THREE.CylinderGeometry(r2, r, h, seg); if (axis === 'x') g.rotateZ(-Math.PI / 2); if (axis === 'z') g.rotateX(Math.PI / 2); g.translate(x, y, z); return this.put(g, m); }
  ball(m, x, y, z, r, sy = 1) { const g = new THREE.SphereGeometry(r, 16, 12); g.scale(1, sy, 1); g.translate(x, y, z); return this.put(g, m); }
  tube(m, pts, r = .015, seg = 24) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .08); return this.put(new THREE.TubeGeometry(c, seg, r, 8), m); }
  ext(m, shape, depth, x = 0, y = 0, z = 0, o = {}) { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: !!o.bevel, bevelSize: o.bevel || 0, bevelThickness: o.bevel || 0, bevelSegments: 3, curveSegments: o.seg || 8 }); g.applyMatrix4(this.at(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0)); return this.put(g, m); }
  plane(m, x, y, z, w, h, ry = 0, rz = 0) { const g = new THREE.PlaneGeometry(w, h); g.applyMatrix4(this.at(x, y, z, 0, ry, rz)); return this.put(g, m, true); }
  // surface swept along x from a (z,y) profile
  strip(m, prof, x0, x1, flip) {
    const n = prof.length, P = [], N = [], I = [];
    for (let i = 0; i < n; i++) { const a = prof[Math.max(0, i - 1)], b = prof[Math.min(n - 1, i + 1)]; let nz = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nz, ny) * (flip ? -1 : 1); nz /= l; ny /= l; for (const x of [x0, x1]) { P.push(x, prof[i][1], prof[i][0]); N.push(0, ny, nz); } }
    for (let i = 0; i < n - 1; i++) { const a = 2 * i; flip ? I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) : I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return this.put(g, m);
  }
  use(proto, x, y, z, ry = 0, sx = 1) { const k = this.g + '|' + proto; if (!this.inst.has(k)) this.inst.set(k, { g: this.g, proto, a: [] }); const t = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(sx, 1, 1)); this.inst.get(k).a.push(t); return this; }
  block(x0, x1, z0, z1, d) { this.solid.push([Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1), d]); }
  // partition across the car (constant x) or along it (constant z), with doorways [centre,width,height]
  wall(m, axis, at, a0, a1, y0, y1, deck, gaps = [], th = .045) {
    const seg = (p, q2, l, h, solid) => { if (q2 - p < .005) return; axis === 'x' ? this.box(m, at - th / 2, at + th / 2, l, h, p, q2) : this.box(m, p, q2, l, h, at - th / 2, at + th / 2); if (solid) axis === 'x' ? this.block(at - th / 2, at + th / 2, p, q2, deck) : this.block(p, q2, at - th / 2, at + th / 2, deck); };
    let p = a0; for (const [c, w, h] of gaps.slice().sort((a, b) => a[0] - b[0])) {
      seg(p, c - w / 2, y0, y1, 1); seg(c - w / 2, c + w / 2, y0 + h, y1, 0);
      for (const s of [-1, 1]) axis === 'x' ? this.box('steel', at - th / 2 - .008, at + th / 2 + .008, y0, y0 + h + .02, c + s * w / 2 - .012, c + s * w / 2 + .012) : this.box('steel', c + s * w / 2 - .012, c + s * w / 2 + .012, y0, y0 + h + .02, at - th / 2 - .008, at + th / 2 + .008);
      p = c + w / 2;
    } seg(p, a1, y0, y1, 1);
  }
  label(t, d, deck, x, y, z, o = {}) { this.labels.push({ t, d, deck, x, y, z, ...o }); }
  light(x, y, z, deck, i = 1, c = '#ffecd6') { this.lights.push({ x, y, z, deck, i, c }); }
}
const protos = {};
export function proto(name, fn) { protos[name] = fn; }
function protoMeshes(name) { let p = protos[name]; if (!p) throw Error('proto ' + name); if (typeof p === 'function') { const b = new Bld(); p(b); p = protos[name] = [...b.parts.values()].map(({ m, a }) => ({ m, geo: mergeGeometries(a) })); } return p; }
export function assemble(b) {
  const root = new THREE.Group(), G = {};
  const grp = n => { if (G[n]) return G[n]; const g = new THREE.Group(); g.name = n; const par = n.match(/^(up|low)(Day|Night)$/) || n.match(/^(side[LR])[+-]$/); (par ? grp(par[1]) : root).add(g); return G[n] = g; };
  ['roof', 'sideL', 'sideR', 'ends', 'up', 'low', 'under', 'upDay', 'upNight', 'lowDay', 'lowNight'].forEach(grp);
  const fin = (o, m) => { const gl = m.name === 'glass'; o.castShadow = !gl && m.name !== 'lamp'; o.receiveShadow = !gl; if (gl) { o.userData.noAO = true; o.renderOrder = 5; } return o; };
  for (const { g, m, a } of b.parts.values()) { const geo = mergeGeometries(a); if (!geo) throw Error('merge ' + m.name); grp(g).add(fin(new THREE.Mesh(geo, m), m)); a.length = 0; }
  for (const { g, proto: n, a } of b.inst.values()) for (const { m, geo } of protoMeshes(n)) { const im = new THREE.InstancedMesh(geo, m, a.length); a.forEach((t, i) => im.setMatrixAt(i, t)); im.computeBoundingSphere(); grp(g).add(fin(im, m)); }
  for (const d of b.doors) { const o = new THREE.Group(); for (const { m, geo } of protoMeshes(d.proto)) o.add(fin(new THREE.Mesh(geo, m), m)); o.position.set(d.x, d.y, d.z); o.rotation.y = d.ry || 0; grp(d.deck).add(o); d.o = o; d.home = o.position.clone(); d.k = d.open ? 1 : 0; if (d.open) o.position[d.slide] += d.to; }
  G.upNight.visible = G.lowNight.visible = false; root.userData.G = G; return root;
}
