// Shrubs, grass, boulders and far-off trees (for trees near the camera see trees.js). Each is a real 3D scan photographed from several sides; the page shows the two nearest sides, lit by the scan's own surface directions.
import * as THREE from 'three';
import { NEAR } from './trees.js';
// how close to the camera plants begin to thin out: [gone, whole], in metres
export const FADE = { value: new THREE.Vector2(5, 17) };
export const SETS = {
  conifer: { rows: 4, views: 8, asp: [.463, .329, .583, .534], sink: [.012, .012, .012, .012] },
  broad: { rows: 3, views: 8, asp: [.968, 1.202, .815], sink: [.012, .012, .012] },
  rocks: { rows: 6, views: 8, asp: [2.29, 3.15, 1.97, 2.0, 2.14, 2.64], sink: [.12, .1, .14, .08, .1, .16] },
  shrub: { rows: 8, views: 4, asp: [.866, .928, 1.22, 1.07, 1.59, 1.1, 1.385, 1.45], sink: [.02, .02, .02, .02, .02, .02, .02, .02] },
};
const quad = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; })();
const HEAD = `attribute vec4 aT; varying vec4 vUa; varying vec3 vRt; varying vec3 vTo; varying float vMix, vHue, vUp, vFd; uniform vec2 fadeR; uniform vec4 uR; varying float vNr; vec3 wpos;`;
const place = (st, near) => `
  vNr = 1.;  vec3 c0 = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.)).xyz; float hh = length(instanceMatrix[1].xyz);
  vec3 to = isOrthographic ? vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]) : cameraPosition - c0; vFd = isOrthographic ? 1. : smoothstep(fadeR.x, fadeR.y, length(to.xz) * clamp(9. / hh, 1., 14.)); vNr = smoothstep(uR.w - ${near ? '14.' : '9.'}, uR.w, length(uR.xz - c0.xz));
  float an = atan(to.x, to.z); vec3 rt = vec3(cos(an), 0., -sin(an)); float f = fract((an - aT.z) / 6.2831853 + 1.) * ${st.views}.; float i0 = floor(f), i1 = mod(i0 + 1., ${st.views}.); i0 = mod(i0, ${st.views}.);
  float v = 1. - (aT.x + 1. - uv.y) / ${st.rows}.; vUa = vec4((i0 + uv.x) / ${st.views}., v, (i1 + uv.x) / ${st.views}., v); vMix = smoothstep(.15, .85, fract(f)); vHue = aT.w; vUp = uv.y; vRt = rt; vTo = vec3(sin(an), 0., cos(an));
  wpos = c0 + rt * position.x * hh * aT.y + vec3(0., (uv.y) * hh, 0.);`;
const SAMPLE = `vec4 t0 = texture2D(map, vUa.xy), t1 = texture2D(map, vUa.zw); float wa = (1. - vMix) * t0.a, wb = vMix * t1.a; vec4 tx = vec4((t0.rgb * wa + t1.rgb * wb) / max(.001, wa + wb), max(t0.a * step(vMix, .5), max(t1.a * step(.5, vMix), wa + wb)));
  { vec2 px = vec2(textureSize(map, 0)), dx = dFdx(vUa.xy) * px, dy = dFdy(vUa.xy) * px; tx.a *= 1. + max(0., .5 * log2(max(dot(dx, dx), dot(dy, dy)))) * .28; }`;
// kind: a key of SETS. U holds the shared ground uniforms; season.x is snow, season.y autumn
export function plantMats(kind, map, nmap, U, season, fill) {
  const st = SETS[kind], shrub = kind === 'shrub', rock = kind === 'rocks', near = shrub || rock ? 0 : 6, m = new THREE.MeshStandardMaterial({ map, roughness: 1, alphaTest: .42, alphaToCoverage: true, side: 2 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { nMap: { value: nmap }, season, fill, fadeR: FADE, uR: NEAR[near ? 'trees' : kind], arid: U.arid }, shrub || rock ? { cMap: U.cMap, wMap: U.wMap, gain: U.gain, tint: U.tint, uLen: U.uLen } : {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${HEAD}${shrub || rock ? 'uniform sampler2D cMap, wMap; uniform float gain; uniform vec3 tint; uniform vec2 uLen; attribute vec2 aF; varying vec3 vC;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${place(st, near)}${shrub || rock ? `vec2 iu = vec2(-aF.x / uLen.x, .5 - .5 * sign(aF.y) * pow(max(0., abs(aF.y) - 5.) / uLen.y, .4167)); wpos = mix(wpos, c0, step(.3, textureLod(wMap, iu, 1.).r)); vC = pow(textureLod(cMap, iu, 3.).rgb, vec3(.72)) * gain * .62 * tint;` : ''}`)
      .replace('#include <project_vertex>', 'vec4 mvPosition = viewMatrix * vec4(wpos, 1.); gl_Position = projectionMatrix * mvPosition;').replace('#include <worldpos_vertex>', 'vec4 worldPosition = vec4(wpos, 1.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vUa; varying vec3 vRt; varying vec3 vTo; varying float vMix, vHue, vUp, vFd, vNr; uniform sampler2D nMap; uniform vec2 season; uniform float fill, arid; vec3 wn;${shrub || rock ? 'varying vec3 vC;' : ''}`)
      .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\nif (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) > vNr) discard; if (vFd < .999) { diffuseColor.a = clamp(min(1., diffuseColor.a) * (vFd + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) * .24 * vFd), 0., 1.); if (vFd < .02) discard; }').replace('#include <map_fragment>', `${SAMPLE}
        vec3 nt = mix(texture2D(nMap, vUa.xy).rgb, texture2D(nMap, vUa.zw).rgb, vMix) * 2. - 1.; wn = normalize(vRt * nt.x + vec3(0., 1., 0.) * nt.y + vTo * nt.z);
        float lum = dot(tx.rgb, vec3(.3, .6, .1)), leaf = smoothstep(.0, .05, tx.g - tx.b) * smoothstep(-.03, .0, tx.g - tx.r * .92);
        ${kind === 'broad' ? `vec3 au = mix(vec3(1.55, .95, .22), vec3(1.7, .52, .2), step(.6, vHue)) * lum * 1.35; tx.rgb = mix(tx.rgb * vec3(.9, 1.06, .95) * mix(.8, 1.05, fract(vHue * 3.7)), au, leaf * season.y * (.55 + .45 * fract(vHue * 7.3))); tx.rgb = mix(tx.rgb, vec3(.86, .6, .4) * lum * 1.1, leaf * smoothstep(.2, .35, season.x));` : ''}
        ${shrub ? `tx.rgb = mix(tx.rgb * 1.25, vC * (.25 + lum * 5.), .55); tx.rgb = mix(tx.rgb, vec3(1.3, 1., .6) * lum * 1.3, season.y * .4);` : ''}${kind === 'broad' ? 'tx.rgb = mix(tx.rgb, lum * vec3(1.02, 1.06, .74), arid * leaf * .7);' : ''}${rock ? 'tx.rgb = mix(tx.rgb * .7, vC * (.18 + lum * 2.1), .68) * mix(.7, 1.05, vHue);' : ''}${kind === 'conifer' ? 'tx.rgb *= mix(vec3(.7, .8, .66), vec3(.5, .63, .56), vHue);' : ''}
        tx.rgb = mix(tx.rgb, vec3(.5, .54, .6), smoothstep(.3, .95, wn.y + fract(vHue * 5.) * .25) * smoothstep(.0, .8, season.x) * ${kind === 'broad' ? '.22' : '.42'}); tx.rgb *= mix(.62, 1.06, smoothstep(0., .45, vUp)); diffuseColor *= tx;`)
      .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(wn, 0.)).xyz);').replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;', 'float faceDirection = 1.0;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(.95, 1., .85) * fill * .8;'); };
  m.customProgramCacheKey = () => 'plant' + kind;
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: .4, side: 2 });
  d.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${HEAD}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${place(st, near)}`).replace('#include <project_vertex>', 'vec4 mvPosition = viewMatrix * vec4(wpos, 1.); gl_Position = projectionMatrix * mvPosition;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vUa; varying vec3 vRt; varying vec3 vTo; varying float vMix, vHue, vUp, vFd, vNr;').replace('#include <map_fragment>', `if (vNr < .5) discard; ${SAMPLE} diffuseColor.a = tx.a;`); s.uniforms.fadeR = FADE; s.uniforms.uR = NEAR[near ? 'trees' : kind]; }; d.customProgramCacheKey = () => 'plantD' + kind;
  return { m, d };
}
// list: [x, y, z, height, row, yaw, hue], extra: optional per-plant ground coordinates
export function plantMesh(kind, mats, list, extra) {
  const st = SETS[kind], n = list.length, g = quad.clone(), im = new THREE.InstancedMesh(g, mats.m, n), T = new Float32Array(n * 4), A = im.instanceMatrix.array; for (let i = 0; i < n; i++) { const [x, y, z, h, r, yaw, hue] = list[i], o = i * 16; A[o] = A[o + 5] = A[o + 10] = h; A[o + 15] = 1; A[o + 12] = x; A[o + 13] = y - h * st.sink[r]; A[o + 14] = z; T[i * 4] = r; T[i * 4 + 1] = st.asp[r]; T[i * 4 + 2] = yaw; T[i * 4 + 3] = hue; }
  g.setAttribute('aT', new THREE.InstancedBufferAttribute(T, 4)); if (extra) g.setAttribute('aF', new THREE.InstancedBufferAttribute(extra, 2)); im.customDepthMaterial = mats.d; im.frustumCulled = false; im.castShadow = true; im.receiveShadow = false; im.userData.noAO = true; return im;
}
