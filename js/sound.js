// The sound of the train, made from filtered noise: wheels and wind, rail joints, crossings, bridges and tunnels.
// step() is told each frame where the listener is, and everything follows from that:
//   inside: deep and muffled. vest (0 to 1): how far into the vestibule, where there is little insulation. dist: metres to the nearest part of the train, from outside.
export function makeTrainSound() {
  const A = new (window.AudioContext || window.webkitAudioContext)(), n = A.sampleRate * 4, noise = fn => { const b = A.createBuffer(1, n, A.sampleRate), d = b.getChannelData(0); fn(d); return b; };
  const brown = noise(d => { let l = 0; for (let i = 0; i < n; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.2; } const m = 4000; for (let i = 0; i < m; i++) d[n - m + i] = d[n - m + i] * (1 - i / m) + d[i] * i / m; }), white = noise(d => { for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; });
  const node = (k, o = {}) => { const f = A.createBiquadFilter(); f.type = k; for (const q in o) f[q].value = o[q]; return f; }, gain = (v = 0) => { const g = A.createGain(); g.gain.value = v; return g; };
  // everything the train makes runs through one gain (distance) and one filter (air soaks up the high notes first)
  const bus = gain(1), air = node('lowpass', { frequency: 9000 }), out = gain(0); bus.connect(air).connect(out).connect(A.destination);
  const layer = (b, f, rate = 1) => { const s = A.createBufferSource(), g = gain(); s.buffer = b; s.loop = true; s.playbackRate.value = rate; s.connect(f).connect(g).connect(bus); s.start(0, Math.random() * 3); return { f, g }; };
  const L = { rumble: layer(brown, node('lowpass', { frequency: 200 })), roar: layer(brown, node('bandpass', { frequency: 420, Q: .6 }), 1.3), hiss: layer(white, node('bandpass', { frequency: 1500, Q: .5 })), vent: layer(white, node('bandpass', { frequency: 330, Q: .8 }), .5), deck: layer(brown, node('bandpass', { frequency: 95, Q: 1.4 }), .8) };
  const T = { A, bus, L, out, on: false, next: 0, tick: 0, state: {} };
  // a short knock: filtered noise with a fast start and a quick end
  const knock = (t, f, q, v, len, b = brown) => { if (v < .003) return; const s = A.createBufferSource(), g = gain(), k = node('bandpass', { frequency: f, Q: q }); s.buffer = b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0006, t + len); s.connect(k).connect(g).connect(bus); s.start(t, Math.random() * 3, len + .03); };
  T.gainAt = d => 1 / (1 + (Math.max(0, d - 3) / 13) ** 1.45);
  // e: { go, speed (1 = 54 mph), inside, vest, dist, bridge, tunnel, still }
  T.step = e => { const t = A.currentTime, v = Math.min(1.6, .35 + e.speed * .65), go = e.go ? 1 : 0, w = e.inside ? e.vest : 1, set = (p, x, k = .16) => p.setTargetAtTime(x, t, k), mix = (a, b) => a + (b - a) * w;
    const far = e.inside ? 1 : T.gainAt(e.dist); set(out.gain, T.on && !e.mute ? far : 0, e.quick ? .1 : .14); set(air.frequency, e.inside ? mix(1500, 7000) : Math.max(320, 9000 / (1 + (e.dist / 38) ** 1.3)));
    const tun = 1 + e.tunnel * (e.inside ? mix(.35, .7) : .8);
    set(L.rumble.g.gain, go * mix(.46, .82) * v * tun); set(L.rumble.f.frequency, mix(175, 520) * (.7 + .3 * v));
    set(L.roar.g.gain, go * mix(.05, .62) * v * tun); set(L.hiss.g.gain, go * mix(.0035, .05) * v * v * tun);
    set(L.vent.g.gain, e.inside ? .05 * (1 - .6 * e.vest) : .02 * (e.dist < 40 ? 1 : .4)); set(L.deck.g.gain, go * e.bridge * mix(.5, 1.5) * v);
    Object.assign(T.state, { far, w });
    if (!T.on || e.mute || !go) return;
    // rail joints: two axles of a truck, one after the other
    if (t > T.next) { T.next = t + 1.05 / Math.max(.12, e.speed); const gap = Math.min(.5, .108 / Math.max(.2, e.speed)); for (const o of [0, gap]) { knock(t + o + .01, mix(165, 210), 1, mix(.8, 1.5), .11); if (w > .15) knock(t + o + .01, 900, 1.4, .1 * w, .05, white); } }
    // loose metal between the cars: plates, chains and the diaphragm
    if (e.inside && e.vest > .3 && t > T.tick) { T.tick = t + .09 + Math.random() * .34 / v; knock(t + .01, 1300 + Math.random() * 1500, 7, .16 * e.vest * v * Math.random(), .07, white); if (Math.random() < .12) knock(t + .01, 380, 9, .5 * e.vest, .22, white); } };
  // one truck (four wheels) running onto or off a road crossing; near: 1 for the truck under you, less for others
  T.cross = (near, speed, e) => { if (!T.on) return; const t = A.currentTime + .01, w = e.inside ? e.vest : 1, gap = Math.min(.4, .108 / Math.max(.2, speed)), k = near * Math.min(1.25, .45 + speed * .6); for (const o of [0, gap]) { knock(t + o, 82, 1.2, 2.6 * k, .2); knock(t + o, 260, 1.3, (1.1 + w) * k, .1); }
    // fittings and luggage racks shiver for a moment afterwards
    for (let i = 0; i < 7; i++) knock(t + .03 + i * .034 + Math.random() * .02, 700 + Math.random() * 1500, 4, (.07 + .13 * w) * k * (1 - i / 8), .035, white); };
  // a sliding door: 2 starts moving (a hiss of air), 1 and 0 end with a thump
  T.door = (k, e) => { if (!T.on) return; const t = A.currentTime + .01, now = performance.now(); if (now - (T.dt || 0) < 90) return; T.dt = now; if (k === 2) { const s = A.createBufferSource(), g = gain(), f = node('bandpass', { frequency: 2600, Q: .7 }); s.buffer = white; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07, t + .05); g.gain.exponentialRampToValueAtTime(.001, t + 1.1); s.connect(f).connect(g).connect(bus); s.start(t, Math.random() * 2, 1.2); } else knock(t, 120, 1.4, 1.3, .16); };
  return T;
}
