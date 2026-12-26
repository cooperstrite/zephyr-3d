// The light setting for phones and iPads. It is chosen before anything is built, because it changes what is built: simpler ties, trees and land, fewer lights and shadows, and a picture whose sharpness follows what the device can carry.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const KEY = 'amtrak-graphics', get = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
export const MOBILE = navigator.maxTouchPoints > 0 && (matchMedia('(pointer: coarse)').matches || /Mac/.test(navigator.platform)); // an iPad says it is a Mac, but no Mac has a touch screen
const own = get(); export const CHOSEN = ['high', 'medium', 'low', 'lite'].includes(own) ? own : MOBILE ? 'lite' : null, LITE = CHOSEN === 'lite';
export const choose = v => { try { localStorage.setItem(KEY, v); } catch { } };
// shadows read 5 points in place of 17
if (LITE) { const c = THREE.ShaderChunk, k = 'shadowmap_pars_fragment', s = c[k].replace(/shadow = \(\s*texture2DCompare\( shadowMap, shadowCoord\.xy \+ vec2\( dx0, dy0 \)[\s\S]*?\) \* \( 1\.0 \/ 17\.0 \);/, 'shadow = ( texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy2 ), shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy0 ), shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy3 ), shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy1 ), shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) ) * .2;'); if (s !== c[k]) c[k] = s; }
// Many small still parts that share a material become one, so the graphics chip is asked once and not hundreds of times. "moves" holds the parts that must stay separate, such as crossing gates.
export function* fuse(list, moves) {
  const B = new Map(), out = []; const walk = (o, top) => { if (moves.has(o)) return true; let keep = false; for (const c of [...o.children]) keep = walk(c, false) || keep; const g = o.geometry; if (!o.isMesh) return keep || !o.isGroup; if (o.isInstancedMesh || keep || Array.isArray(o.material) || g.attributes.position.count > 6000 || o.matrixWorld.determinant() < 0) return true;
    const k = [o.material.uuid, o.castShadow, o.receiveShadow, !!o.userData.noAO, !!g.index, Object.keys(g.attributes).sort()].join(); if (!B.has(k)) B.set(k, []); B.get(k).push(o); return false; };
  const tops = list.filter(o => { o.updateMatrixWorld(true); return walk(o, true); }); yield;
  for (const L of B.values()) { const a = L[0], m = L.length > 1 && mergeGeometries(L.map(o => o.geometry.clone().applyMatrix4(o.matrixWorld))); if (!m) { for (const o of L) { let t = o; while (t.parent) t = t.parent; if (!tops.includes(t)) tops.push(t); } continue; } const e = new THREE.Mesh(m, a.material); e.castShadow = a.castShadow; e.receiveShadow = a.receiveShadow; e.userData.noAO = a.userData.noAO; m.computeBoundingSphere(); for (const o of L) { o.parent?.remove(o); o.geometry.dispose(); } out.push(e); yield; }
  return [...tops, ...out]; }
// Sharpness and pace. The picture starts at about a million dots. If 60 a second cannot be held it drops a little, then settles on an even 30, which looks smoother than an uneven 45.
export function makePace(set) {
  const LO = .42e6, HI = 1.9e6, P = { dots: 1e6, half: false, step: 0 }; let T = [], cap = HI, calm = 0, rest = 0, wait = 14;
  const go = d => { d = Math.min(HI, Math.max(LO, d)); if (Math.abs(d / P.dots - 1) < .04) return; P.dots = d; set(); T = []; };
  P.skip = dt => P.half && dt < 28; P.reset = () => { T = []; };
  P.add = ms => { if (ms > 250) return; T.push(ms); if (T.length < (P.half ? 45 : 60)) return; const a = [...T].sort((x, y) => x - y), m = a[a.length >> 1], late = a.filter(x => x > (P.half ? 42 : 24)).length / a.length; T = [];
    if (!P.half) { if (m <= 19 && late < .25) { if (++calm > 6 && P.dots < cap) { calm = 0; go(P.dots * 1.2); } return; } calm = 0; if (P.step++ < 1 && m < 28) { cap = P.dots; go(P.dots * .72); } else { P.half = true; cap = HI; rest = 0; wait = Math.min(120, wait * 1.7); if (m < 28) go(1e6); } return; }
    if (m <= 36 && late < .1 && ++rest > wait) { P.half = false; P.step = 1; calm = 0; rest = 0; return; } // now and then, see whether 60 can be held after all
    if (m > 36 || late > .3) { rest = 0; calm = 0; cap = P.dots * .98; go(P.dots * (m > 60 ? .6 : .8)); } else if (late < .08 && ++calm > 7) { calm = 0; if (P.dots * 1.15 < cap) go(P.dots * 1.15); } };
  return P; }
