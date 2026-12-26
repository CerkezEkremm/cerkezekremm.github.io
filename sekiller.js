"use strict";
// Hakkımda sahnelerinin parçacık şekilleri. Her nokta: x, y, z ve w = (ton*10 tam kısım) + parlaklık.
window.sekillerKur = N => {
  const TAU = Math.PI * 2, R = Math.random, kut = (t, b) => Math.round(t * 10) + Math.min(.98, Math.max(.02, b));
  const yap = f => { const a = new Float32Array(N * 4); for (let i = 0; i < N; i++) a.set(f(i), i * 4); return a; };

  let portre = null;
  if (window.PORTRE) {
    const h = Uint8Array.from(atob(window.PORTRE), c => c.charCodeAt(0)), n = h.length / 6, d = new DataView(h.buffer);
    portre = yap(i => {
      const k = i % n, x = d.getUint16(k * 4, true) / 65535, y = d.getUint16(k * 4 + 2, true) / 65535;
      const z = h[n * 4 + k] / 255, b = h[n * 5 + k] / 255;
      return [(x - .57) * 2.5, (.47 - y) * 2.5, z * 1.1 - .45, kut(Math.min(1, Math.max(0, (x - .42) * 2.2)), b)];
    });
  }

  const gul = yap(i => {
    if (i % 100 < 9) {                        // sap
      const t = R(), a = R() * TAU, r = .028;
      return [Math.sin(t * 2.2) * .13 + Math.cos(a) * r, -.42 - t * 1.25, Math.sin(a) * r, kut(0, .5 + .4 * Math.cos(a))];
    }
    if (i % 100 < 15) {                       // iki yaprak
      const s = i % 2 ? 1 : -1, u = R(), v = (R() * 2 - 1), en = Math.sin(Math.PI * Math.pow(u, .8)) * .15;
      const damar = Math.abs(v) < .06 || Math.abs((u * 9 + Math.abs(v) * 2) % 1) < .12;
      return [s * (.08 + u * .62), -.98 + (s > 0 ? .1 : -.14) + u * .3 + v * en, .1 + Math.sin(u * 3) * .12 - Math.abs(v) * .06, kut(0, damar ? .95 : .4)];
    }
    // Yapraklar altın açıyla dizilir: içtekiler dik ve kapalı, dıştakiler yatık ve kıvrık.
    const P = 26, k = Math.min(P - 1, Math.floor(P * Math.pow(R(), .62))), o = k / (P - 1);
    const u = Math.pow(R(), .6), v = R() * 2 - 1, uc = 1 - .16 * Math.pow(Math.abs(v), 3) + .05 * Math.cos(v * 3 + k);
    const yay = .1 + .8 * Math.pow(o, .85), en = (1.75 - .95 * o) * Math.pow(Math.sin(Math.min(1, u * 1.15 + .12) * Math.PI / 2), .8);
    const a = k * 2.39996 + v * en, t = u * uc, kiv = Math.pow(t, 5);
    const rad = yay * (.18 + .82 * Math.sin(t * 1.45)) + kiv * .13 * (.25 + o) - .05 * v * v * o;
    const h = -.42 + t * (.95 - .52 * o) - kiv * .2 * o + .03 * Math.sin(v * 5 + k * 2) * t;
    const kenar = u > .955 || Math.abs(v) > .965;
    return [Math.cos(a) * rad, h, Math.sin(a) * rad, kut(.85 + .15 * R(), kenar ? 1 : .1 + .42 * t * t + .12 * Math.cos(v * 2.2) + .08 * R())];
  });

  const KANAT = 9;
  const turbin = yap(i => {
    const k = i % 100;
    if (k < 58) {
      const b = i % KANAT, u = Math.pow(R(), .7), v = R(), kenar = v < .05 || v > .95 || u > .985;
      const r = .24 + u * .72, a = b * TAU / KANAT + v * (.74 - .2 * u) + u * .55;
      return [Math.cos(a) * r, Math.sin(a) * r, (v - .5) * (.62 - .28 * u) + .1 * Math.sin(u * 3), kut(.15 + .3 * u, kenar ? .95 : .2 + .45 * v)];
    }
    if (k < 72) { const a = R() * TAU, t = Math.acos(1 - R() * 1.25), r = .25 * Math.sin(t); return [Math.cos(a) * r, Math.sin(a) * r, Math.cos(t) * .46, kut(0, .3 + .6 * Math.pow(Math.sin(t), 4))]; }
    if (k < 86) { const a = R() * TAU, c = R() * TAU, r = 1.03 + .035 * Math.cos(c); return [Math.cos(a) * r, Math.sin(a) * r, Math.sin(c) * .11, kut(.1, (a * 24 / TAU) % 1 < .16 ? .95 : .4)]; }
    const t = R(), kol = Math.floor(R() * 5), a = kol * TAU / 5 + t * 5.2 + (R() - .5) * .22, r = 1.12 + t * .62 + (R() - .5) * .07;
    return [Math.cos(a) * r, Math.sin(a) * r, (R() - .5) * .16 - t * .2, kut(1, (1 - t) * .9)];
  });

  // Dönen üç yazı halkası
  const satir = ["C#   .NET   SQL SERVER   ", "PYTHON   JAVA   UNITY   ", "WINDOWS   AĞ   GÜVENLİK   "];
  const c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true });
  c.width = 2400; c.height = 170;
  const havuz = satir.map(s => {
    x.fillStyle = "#000"; x.fillRect(0, 0, 2400, 170); x.fillStyle = "#fff"; x.textBaseline = "middle";
    x.font = "900 130px Unbounded, 'Arial Black'"; const en = x.measureText(s).width;
    x.setTransform(2400 / en, 0, 0, 1, 0, 0); x.fillText(s, 0, 88); x.setTransform(1, 0, 0, 1, 0, 0);
    const p = x.getImageData(0, 0, 2400, 170).data, o = [];
    for (let j = 0; j < 170; j++) for (let k = 0; k < 2400; k++) if (p[(j * 2400 + k) * 4] > 128) {
      const sol = p[(j * 2400 + Math.max(0, k - 4)) * 4] < 128 || p[(Math.max(0, j - 4) * 2400 + k) * 4] < 128 || p[(Math.min(169, j + 4) * 2400 + k) * 4] < 128;
      o.push(k, j, sol ? 1 : 0);
    }
    return o;
  });
  const yazi = yap(i => {
    const b = i % 3, h = havuz[b], k = Math.floor(R() * h.length / 3) * 3, a = -h[k] / 2400 * TAU, r = b === 1 ? 1.12 : 1.04;
    return [Math.cos(a) * r, (1 - b) * .52 - (h[k + 1] - 85) / 170 * .46, Math.sin(a) * r, kut([0, .5, 1][b], h[k + 2] ? 1 : .5)];
  });
  return [portre || gul, gul, turbin, yazi];
};
