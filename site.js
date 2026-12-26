"use strict";
(() => {
  const $ = s => document.querySelector(s), kok = document.documentElement;
  const sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cv = $("#sahne"), sahne = window.sahneKur(cv, innerWidth < 760);
  kok.classList.add("js");
  if (sahne) kok.classList.add("gl"); else cv.remove();

  const RENK = [
    [[.32, .20, 1], [.95, .28, .78], [.55, .75, 1]],
    [[.05, .35, .95], [.10, .85, .80], [.75, .95, 1]],
    [[.75, .10, .35], [1, .52, .18], [1, .85, .60]],
    [[.10, .42, .38], [.62, .90, .30], [.85, 1, .75]],
  ];
  const SAHNE_RENK = {
    2: [[.02, .30, .14], [1, .12, .34], [.35, 1, .55]],
    3: [[.03, .22, .85], [.15, .90, 1], [.75, .92, 1]],
  };
  const VURGU = { 2: "#ff86a5", 3: "#7fe3ff" }, RENK_VURGU = ["#f27ad9", "#6fe6dc", "#ffb066", "#b6ee72"];
  let secili = 0; const renk = RENK[0].map(c => [...c]);
  const renkDegis = () => { secili = (secili + 1) % RENK.length; };

  const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const gec = (a, b, x) => { x = kis((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const kar = (a, b, x) => a + (b - a) * x;

  const bol = { acilis: $("#acilis"), is: $("#hakkimda"), mira: $("#mira") };
  const adim = [...document.querySelectorAll(".bolum")], yol = $(".yol"), dugme = [...document.querySelectorAll(".yol button")], who = $(".who"), hint = $("#renk"), demo = $(".demo"), veda = $("footer");
  const ilerle = e => { const r = e.getBoundingClientRect(); return kis(-r.top / (r.height - innerHeight)); };
  const goster = (e, a) => { e.style.opacity = a; e.style.visibility = a < .01 ? "hidden" : "visible"; };

  const f = { x: innerWidth / 2, y: innerHeight / 2, ust: 0, var: false };
  addEventListener("pointermove", e => { f.x = e.clientX; f.y = e.clientY; f.var = true; });
  document.addEventListener("pointerleave", () => { f.var = false; });
  addEventListener("pointerup", e => { if (e.pointerType !== "mouse") f.var = false; });

  // Dikey düzende şekil, menü ile en uzun yazının arasına sığar.
  const DIK = matchMedia("(max-width: 760px), (max-aspect-ratio: 11/10)");
  let yaziUst = innerHeight * .55;
  const yaziOlc = () => { yaziUst = Math.min(...adim.map(e => e.offsetTop)); };
  addEventListener("resize", yaziOlc); document.fonts.ready.then(yaziOlc); yaziOlc();

  let son = 0, t = 3, rot = 0, bas = 0, ses = 0, sesHedef = 0;
  let acil = 0, devir = 0, tur = 0;
  const bak = [0, 0];
  const yer = { x: 0, y: 0, R: 1, ux: 0, uy: 0 };
  let sahnede = { x: 0, y: 0, R: 1, acik: false };
  const icinde = e => sahnede.acik && Math.hypot(e.clientX - sahnede.x, e.clientY - sahnede.y) < sahnede.R * 1.05;

  const dalga = [0, 0, 9, 0];
  addEventListener("click", e => {
    if (e.target.closest("a,button")) return;
    if (icinde(e)) renkDegis();
    if (!sakin) { dalga[0] = e.clientX; dalga[1] = e.clientY; dalga[2] = 0; }
  });
  hint.addEventListener("click", renkDegis);

  // Menü, bölümün boş başlangıcına değil içeriğin göründüğü ana götürür.
  const yeri = (b, o) => b.offsetTop + (b.offsetHeight - innerHeight) * o;
  const duraklar = () => [0, ...adim.map((_, i) => yeri(bol.is, (i + .48) / 4.2)), yeri(bol.mira, .62), kok.scrollHeight - innerHeight];
  const SIRA = { acilis: 0, hakkimda: 1, mira: adim.length + 1 }, SON = adim.length + 2;

  // Sahneden sahneye kaydırma: konumu her karede kendimiz ilerletiriz, dönüşümler görünür.
  let gecis = null, bitis = 0, durdu = -1;      // durdu: üstünde beklenen durak
  const atla = y => scrollTo({ top: y, behavior: "instant" });
  function git(i) {
    if (sakin) { atla(duraklar()[i]); return; }
    const fark = Math.abs(duraklar()[i] - scrollY);
    if (fark < 2) { gecis = null; durdu = i; return; }
    gecis = { i, bas: scrollY, t0: 0, sure: i === SON ? 2600 : Math.min(2200, 650 + 300 * fark / innerHeight) }; durdu = -1;
  }
  function gecisAdimi(ms) {
    if (!gecis) return;
    if (!gecis.t0) gecis.t0 = ms - 16;
    const o = kis((ms - gecis.t0) / gecis.sure), son = duraklar()[gecis.i];
    atla(kar(gecis.bas, son, .5 - .5 * Math.cos(Math.PI * o)));
    if (o === 1) { durdu = gecis.i; gecis = null; bitis = performance.now(); }
  }
  // yon: 1 sonraki, -1 önceki. Gidecek yer yoksa false döner.
  function komsu(yon) {
    const d = duraklar(), pay = innerHeight * .08;
    let i = gecis ? gecis.i + yon : yon > 0 ? d.findIndex(y => y > scrollY + pay) : d.findLastIndex(y => y < scrollY - pay);
    return i >= 0 && i <= SON ? i : -1;
  }
  const ilerlet = yon => { const i = komsu(yon); if (i >= 0) git(i); return i >= 0; };

  dugme.forEach((d, i) => d.addEventListener("click", () => git(i + 1)));
  document.querySelectorAll('a[href="#acilis"],a[href="#hakkimda"],a[href="#mira"]').forEach(l => l.addEventListener("click", e => {
    e.preventDefault(); const id = l.hash.slice(1), b = document.getElementById(id);
    b.tabIndex = -1; b.focus({ preventScroll: true });
    git(SIRA[id]);
  }));

  if (!sakin) {
    const yakin = () => window.visualViewport && visualViewport.scale > 1.01;   // sayfa parmakla büyütülmüş

    // Tekerlek ve dokunmatik yüzey: bir hareket, bir sahne. Atalet yeni hareket sayılmaz.
    const tk = { son: -1e9, yon: 0, top: 0, ort: 0, art: 0, bitti: false };
    addEventListener("wheel", e => {
      if (e.ctrlKey || e.shiftKey || yakin() || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
      const d = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1), b = Math.abs(d), yon = Math.sign(d);
      if (komsu(yon) < 0) { if (gecis) e.preventDefault(); return; }
      e.preventDefault();
      const ara = e.timeStamp - tk.son; tk.son = e.timeStamp;
      if (ara > 180 || yon !== tk.yon) { tk.yon = yon; tk.top = tk.art = 0; tk.ort = b; tk.bitti = false; }
      else if (tk.bitti && !gecis) {
        // Hız yeniden artıyorsa yeni itiş; uzun süre azalmadan sürüyorsa elle çevirmeye devam ediliyordur.
        tk.art = b > 8 && b > tk.ort * 1.6 ? tk.art + 1 : 0;
        if (tk.art > 1 || (b >= 4 && b >= tk.ort * .95 && e.timeStamp - bitis > 450)) { tk.top = tk.art = 0; tk.bitti = false; }
      }
      tk.ort += (b - tk.ort) * .15;
      if (tk.bitti) return;
      tk.top += b;
      if (gecis && yon === Math.sign(duraklar()[gecis.i] - scrollY)) { tk.bitti = true; return; }
      if (tk.top >= (gecis ? 40 : 10)) { tk.bitti = true; ilerlet(yon); }
    }, { passive: false });

    // Parmak
    let pr = null;
    addEventListener("touchstart", e => { pr = e.touches.length === 1 && !yakin() ? { x: e.touches[0].clientX, y: e.touches[0].clientY, bitti: false } : null; }, { passive: true });
    addEventListener("touchmove", e => {
      if (!pr) return;
      if (e.touches.length > 1) { pr = null; return; }
      const dx = e.touches[0].clientX - pr.x, dy = pr.y - e.touches[0].clientY;
      if (!pr.bitti && Math.abs(dx) > Math.abs(dy) * 1.2) { if (Math.abs(dx) > 10) pr = null; return; }
      // En üstte aşağı çekmek tarayıcının yenilemesine kalsın.
      if (!pr.bitti && komsu(Math.sign(dy) || 1) < 0) { if (!gecis) return; }
      if (e.cancelable) e.preventDefault();
      if (!pr.bitti && Math.abs(dy) > 22) { pr.bitti = true; ilerlet(Math.sign(dy)); }
    }, { passive: false });
    addEventListener("touchend", () => { pr = null; }); addEventListener("touchcancel", () => { pr = null; });

    addEventListener("keydown", e => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || yakin()) return;
      const bosluk = e.key === " ";
      if (bosluk && e.target.closest("a,button")) return;
      const yon = e.key === "ArrowDown" || e.key === "PageDown" || (bosluk && !e.shiftKey) ? 1 : e.key === "ArrowUp" || e.key === "PageUp" || bosluk ? -1 : 0;
      const uc = e.key === "Home" ? 0 : e.key === "End" ? SON : -1;
      if (!yon && uc < 0) return;
      e.preventDefault();
      if (e.repeat && gecis) return;
      if (yon) ilerlet(yon); else git(uc);
    });

    // Kaydırma çubuğu tutulunca geçişi bırak.
    addEventListener("mousedown", e => { if (e.clientX >= kok.clientWidth) { gecis = null; durdu = -1; } });
    // Ekran dönünce ya da boyut değişince aynı sahnede kal.
    addEventListener("scroll", () => { if (durdu >= 0 && Math.abs(scrollY - duraklar()[durdu]) > innerHeight * .08 && innerWidth === enSon[0] && innerHeight === enSon[1]) durdu = -1; }, { passive: true });
    const enSon = [innerWidth, innerHeight];
    addEventListener("resize", () => {
      enSon[0] = innerWidth; enSon[1] = innerHeight;
      if (durdu >= 0 && !gecis && !yakin()) atla(duraklar()[durdu]);
    });
  }

  function kare(ms) {
    requestAnimationFrame(kare);
    gecisAdimi(ms);
    const ham = (ms - son) / 1000, dt = Math.min(.05, ham); son = ms;
    if (!bas) bas = ms;
    const W = innerWidth, H = innerHeight, dik = DIK.matches, iki = H > W * 1.25;
    const a = ilerle(bol.acilis), b = ilerle(bol.is);
    // M.I.R.A.'ya dönüşüm son sahnenin yazısı silinirken başlar, arada duraklama kalmaz.
    const c0 = yeri(bol.is, 3.55 / 4.2), c = kis((scrollY - c0) / (yeri(bol.mira, 1) - c0));

    const s = sakin ? 9 : (ms - bas) / 1000;
    goster(who, gec(1.9, 2.6, s) * (1 - gec(.05, .25, a)));
    goster(hint, gec(2.3, 3, s) * (1 - gec(.05, .25, a)));
    const n = adim.length;
    const q = b * (n + .2), hGir = kis(1 - bol.is.getBoundingClientRect().top / H);
    adim.forEach((e, i) => {
      const o = gec(i ? i + .1 : 0, i + .28, q) * (1 - gec(i + .74, i + .9, q));
      goster(e, o); e.style.transform = sakin ? "" : `translateY(${kar(26, -26, kis(q - i))}px)`;
      dugme[i].style.setProperty("--d", kis(q - i)); dugme[i].classList.toggle("su", q >= i && q < i + 1);
    });
    goster(yol, gec(0, .15, q) * (1 - gec(n - .26, n - .1, q)));
    let sekil = gec(.3, 1, hGir);
    for (let i = 1; i < n; i++) sekil += kis((q - i + .22) / .44);
    const evre = c > 0 ? 0 : Math.round(kis(sekil, 0, 4)), rk = SAHNE_RENK[evre] || RENK[secili];
    kok.style.setProperty("--vurgu", VURGU[evre] || RENK_VURGU[secili]);
    // Final: M.I.R.A. durağından sayfa sonuna
    const s0 = yeri(bol.mira, .66), fin = kis((scrollY - s0) / (kok.scrollHeight - H - s0));
    goster(demo, gec(.35, .65, c) * (1 - gec(0, .22, fin)));
    veda.style.opacity = gec(.72, .97, fin);
    if (!sahne) return;
    sahne.olc(ham, a > .9 && c < .3);

    const hiz = sakin ? .12 : 1;
    t += dt * (.5 + ses * .5) * hiz; rot += dt * .25 * hiz;
    ses += (sesHedef - ses) * Math.min(1, dt * 7);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) renk[i][j] += (rk[i][j] - renk[i][j]) * Math.min(1, dt * 3);

    const mirada = c > 0;
    const kucuk = Math.min(H * .27, W * (dik ? .25 : .2));
    const giris = gec(.12, 1, a);
    let hx, hy, hR;
    if (!mirada) { hx = W / 2; hy = H * (iki ? .27 : .5); hR = kucuk * Math.pow(Math.hypot(W, H) * 1.5 / kucuk, giris); }
    else { hx = W * (dik ? .5 : .73); hy = H * (dik ? .24 : .47); hR = Math.min(H * (dik ? .13 : .25), W * .19); }
    const cok = gec(0, .4, fin), mer = [W / 2, H * (dik ? .4 : .39)];   // çöküş ve kara deliğin yeri
    hx = kar(hx, mer[0], cok); hy = kar(hy, mer[1], cok); hR *= 1 - .8 * gec(.08, .42, fin);
    const cek = mirada ? .05 : .1 * (1 - giris);
    yer.ux += (((f.var ? f.x - hx : 0) * cek) - yer.ux) * Math.min(1, dt * 4);
    yer.uy += (((f.var ? f.y - hy : 0) * cek) - yer.uy) * Math.min(1, dt * 4);
    if (sakin) yer.ux = yer.uy = 0;
    const cx = hx + yer.ux, cy = hy + yer.uy;

    const topla = gec(0, .45, c), dolu = mirada ? gec(.36, .6, c) : 1 - gec(.45, .8, a);
    const U = Math.min(H * .062, W * (dik ? .074 : .05));
    sahnede = fin > .8 ? { x: mer[0], y: mer[1], R: U * 3, acik: true } : { x: cx, y: cy, R: hR, acik: dolu > .9 && fin < .1 };
    const ustunde = f.var && dolu > .9 && fin < .05 && Math.hypot(f.x - cx, f.y - cy) < hR * 1.1;
    f.ust += ((ustunde ? 1 : 0) - f.ust) * Math.min(1, dt * 6);

    const mx = W * (dik ? .5 : .74), bos = Math.max(120, yaziUst - 70), my = dik ? 70 + bos * .48 : H * .47, S = dik ? Math.min(W * .4, bos * .41) : Math.min(H * .37, W * .22);
    const bx = f.var && !sakin ? (f.x / W - .5) * 2 : 0, by = f.var && !sakin ? (f.y / H - .5) * 2 : 0;
    bak[0] += (bx - bak[0]) * Math.min(1, dt * 4); bak[1] += (by - bak[1]) * Math.min(1, dt * 4);
    // Gül gelince açar, türbin gelince hızlanır.
    acil += ((Math.abs(sekil - 2) < .45 ? 1.06 : 0) - acil) * Math.min(1, dt * (Math.abs(sekil - 2) < .45 ? 1.1 : 4));
    if (sakin) acil = 1.06;
    devir += ((Math.abs(sekil - 3) < .45 ? 1.5 : 0) - devir) * Math.min(1, dt * .9); tur += dt * devir * hiz;
    dalga[2] += dt; dalga[3] = sekil > .5 && sekil < 1.5 && c <= 0 ? 0 : Math.exp(-dalga[2] * 2.2) * (dalga[2] < 3 ? 1 : 0);
    const ic = gec(.5, .92, a) * (1 - gec(0, .3, c));
    sahne.ciz({
      ctr: [cx, cy], R: hR, t, rot, amp: .07 + .06 * ses, ses,
      fare: [(f.x - cx) / hR, -(f.y - cy) / hR], ust: f.ust,
      yan: mirada ? gec(.1, .5, c) * (1 - gec(.36, .5, fin)) : gec(.2, 1.3, s), kati: dolu, ic, dam: mirada ? 0 : gec(1.6, 3.4, s) * (1 - gec(.05, .4, a)),
      yazi: mirada ? 0 : 1 - gec(.35, .75, a), buyut: 1 + giris * 1.6, ac: gec(.9, 2.6, s),
      kaide: gec(.4, .65, c) * (1 - gec(0, .2, fin)), kay: a * .35 + b * 1.5 + c * .3,
      top: topla, gor: Math.max(ic, mirada ? kar(kar(1, dik ? .3 : .45, gec(.45, .7, c)), .9, gec(.1, .45, fin)) : 0), sakin: sakin ? 1 : 0,
      sekil: Math.min(sekil, 3.9999), S, mrk: [mx, my], bak, imlec: f.var ? [f.x, f.y] : [-9999, -9999], tunel: kar(1, .16, kis(sekil)),
      acil, tur, son: fin, mer, U: U * kar(.12, 1, gec(.36, .95, fin)), kd: gec(.4, .62, fin), flas: sakin ? 0 : Math.exp(-Math.pow((fin - .42) / .055, 2)),
      yat: (dik ? .4 : .17) + bak[0] * .05, egim: .17 + bak[1] * .07, dalga, isik: mirada ? kar(.14, .5, gec(.3, .8, fin)) : kar(.1, .75 - .45 * (1 - gec(0, .55, Math.abs(sekil - 1))), ic), kar: .55,
      c1: renk[0], c2: renk[1], c3: renk[2],
    });
  }

  // M.I.R.A. örneği
  const soru = $("#soru"), cevap = $("#cevap");
  let yaz = 0, sayac = 0;
  function soyle(m) {
    clearInterval(yaz); const k = m.split(" "); let i = 0; sesHedef = 1; cevap.textContent = "";
    if (sakin) { cevap.textContent = m; sesHedef = 0; return; }
    yaz = setInterval(() => {
      cevap.textContent = k.slice(0, ++i).join(" ");
      if (i >= k.length) { clearInterval(yaz); setTimeout(() => { sesHedef = 0; }, 350); }
    }, 110);
  }
  const isler = {
    saat: () => `Saat ${new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })} patron.`,
    gun: () => `Bugün ${new Date().toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })}.`,
    sure: () => { clearTimeout(sayac); sayac = setTimeout(() => soyle("Süre doldu patron."), 10000); return "Kurdum, 10 saniye sonra haber veririm."; },
    renk: () => { renkDegis(); return "Tamamdır, yeni rengim bu."; },
  };
  document.querySelectorAll("[data-ask]").forEach(d => d.addEventListener("click", () => {
    soru.textContent = d.textContent; soyle(isler[d.dataset.ask]());
  }));

  if (sahne) {
    sahne.boyut();
    // Telefonda adres çubuğu gizlenince yeniden çizme.
    let eskiW = innerWidth, eskiH = innerHeight;
    addEventListener("resize", () => {
      if (innerWidth === eskiW && Math.abs(innerHeight - eskiH) < 130) return;
      eskiW = innerWidth; eskiH = innerHeight; sahne.boyut();
    });
    cv.addEventListener("webglcontextlost", () => location.reload());
    Promise.race([document.fonts.load("900 100px Unbounded", "EKREM"), new Promise(r => setTimeout(r, 2500))])
      .finally(() => { sahne.sekilYukle(); sahne.boyut(); requestAnimationFrame(kare); });
    document.fonts.load("900 100px Unbounded", "EKREM").then(sahne.boyut, () => {});
  } else requestAnimationFrame(kare);
})();
