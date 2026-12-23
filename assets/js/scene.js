/* The loading scene: the scholar on his way to the page being opened, across
   the land of its chapter (the biomes of the pixel map), in parallax.
   192 x 72 pixels; each layer is drawn once into a seamless strip and slid
   at its own speed. LoadScene.start(canvas, name) returns a stop function. */
(function () {
  "use strict";
  var W = 192, H = 72, L = 384;
  var BIOME = {
    ch1: ["#8a5a22", "#a8743a", "#c4945a", "#d9b483", "#ecd3ae"],
    ch2: ["#2f5f5b", "#3f7d77", "#5e9a92", "#86b7ae", "#b4d3cb"],
    ch3: ["#3c4a6a", "#56668a", "#7586a8", "#9eacc6", "#d0d8e6"],
    ch4: ["#7a3a32", "#97503f", "#b46e58", "#cc927c", "#e3bba8"],
    i1: ["#c9a227", "#dcb93f", "#e8cd66", "#f2df95", "#fbf0c6"],     // volume I: lemon dunes
    i2: ["#1f6a1a", "#2f8a22", "#52aa2e", "#86c94a", "#bfe58a"],     // acid jungle
    i3: ["#17131c", "#241e2b", "#342b3d", "#463a52", "#5c4d6a"],     // obsidian and the volcano
    i4: ["#6fb0c9", "#93c9db", "#b8dfea", "#dcf1f6", "#ffffff"],     // glacier
    i0: ["#9a4f78", "#b56a92", "#cc8aac", "#e0afc6", "#f2d6e3"],     // orchards in blossom
    sea: ["#7f9bb8", "#93acc6", "#a8bdd3", "#bccde0", "#d3e0ec"],
    sand: ["#b8a57c", "#d3c29a", "#eee2c4"]
  };
  var SKY = ["#d5e1ec", "#e2eaf2", "#edf2f7", "#f7f9fb"];
  /* volume I has skies of its own: dawn over the orchards, white heat over the
     dunes, a wet green sky over the jungle, ash over the volcano, an aurora over the ice */
  var SKIES = {
    i0: ["#e9a9c2", "#f2c3d5", "#f8dbe6", "#fdf0f5"],
    i1: ["#f0c75a", "#f5d983", "#fae9b4", "#fff8e2"],
    i2: ["#86a88a", "#a2bfa2", "#bfd4bc", "#dbe8d6"],
    i3: ["#2b1418", "#4a1f1c", "#70301f", "#9c4a26"],
    i4: ["#5fa7a0", "#8cc7c6", "#bfe1e6", "#eef8fa"]
  };
  /* and weather: petals, heat, rain, embers, snow */
  var WEATHER = { i0: "petals", i1: "heat", i2: "rain", i3: "embers", i4: "snow" };
  var INK = "#24211d", ROAD = "#fffaf0";
  var BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  /* scenery sprites (palettes given per scene) */
  var P = {
    pine: ["...k...", "..kgk..", ".kggGk.", "..kgGk.", ".kggGGk", "kgggGGk", ".kkkkk.", "...t..."],
    tallpine: ["...k...", "..kgk..", "..kgk..", ".kggGk.", "..kgGk.", ".kggGGk", "..kgGk.", ".kggGGk", "kgggGGk", ".kkkkk.", "...t...", "...t..."],
    oak: ["..kkk..", ".kooOk.", "kooooOk", "koooOOk", ".kOOOk.", "..ktk..", "...t...", "...t..."],
    bush: [".kkk.", "kgggk", "kgGGk", ".kkk."],
    rock: [".kk.", "kgGk", "kGGk"],
    mill: ["k...k..", ".k.k...", "..k....", ".k.k...", "k.kkk..", "..kwk..", "..kwk..", ".kwwwk.", ".kwkwk.", "kkkkkkk"],
    gull: ["k...k", ".k.k."],
    cactus: ["..G..", "G.G..", "G.G.G", "GGG.G", "..GGG", "..G..", "..G.."],
    jungle: ["..kkk..", ".khgGk.", "kghGGGk", "kgGgGGk", ".kGGGk.", "..ktk..", "...t...", "...t..."],
    palmtree: ["gg.k.gg", ".gGkGg.", "g..k..g", "...k...", "...t...", "...t...", "...t..."],
    crystal: ["..k..", ".kwk.", "kwcCk", "kwcCk", "kccCk", ".kCk."],
    snowpine: ["...k...", "..kwk..", ".kwgGk.", "..kgGk.", ".kwgGwk", "kgggGGk", ".kkkkk.", "...t..."],
    serac: ["...k....", "..kwk...", "..kwck..", ".kwwcck.", ".kwwccck", "kwwwcccck"],
    igloo: ["..kkkk..", ".kwwwwk.", "kwwwwwwk", "kwwkkwwk", "kwwkkwwk"],
    cottage: ["...k...", "..kRk..", ".kRRRk.", "kRRRRRk", ".kwwNk.", ".kwwNk."]
  };
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function sprite(ctx, rows, pal, x, y) {          // bottom-left at (x, y)
    for (var i = 0; i < rows.length; i++) for (var j = 0; j < rows[i].length; j++) {
      var ch = rows[i][j];
      if (ch === "." || !pal[ch]) continue;
      ctx.fillStyle = pal[ch]; ctx.fillRect(x + j, y - rows.length + i, 1, 1);
    }
  }
  function strip() { var c = document.createElement("canvas"); c.width = L; c.height = H; return c; }

  /* a ridge: seamless height profile over L (sines of whole periods) */
  function ridge(R, base, amps, jag) {
    var terms = amps.map(function (a, i) { return { a: a, k: (i + 1) * 2 + Math.floor(R() * 3), p: R() * 6.283 }; });
    var h = [];
    for (var x = 0; x < L; x++) {
      var v = base;
      terms.forEach(function (t) {
        var s = Math.sin(6.2832 * t.k * x / L + t.p);
        v -= t.a * (jag ? (2 / Math.PI) * Math.asin(s) : s);   // triangle wave: sharp peaks
      });
      h.push(Math.round(v));
    }
    return h;
  }
  function fillRidge(c, h, col, edge, snow) {
    var x = c.getContext("2d");
    for (var i = 0; i < L; i++) {
      x.fillStyle = col; x.fillRect(i, h[i], 1, H - h[i]);
      if (edge) { x.fillStyle = edge; x.fillRect(i, h[i], 1, 1); }
      if (snow && h[i] < snow) { x.fillStyle = "#ffffff"; x.fillRect(i, h[i], 1, Math.min(4, snow - h[i])); }
    }
  }
  function scatter(c, R, rows, pal, n, yAt, jitter) {
    var x = c.getContext("2d");
    for (var i = 0; i < n; i++) {
      var px = Math.floor((i + R() * 0.8) * L / n), py = yAt(px) + Math.floor(R() * (jitter || 0));
      sprite(x, rows, pal, px, py); sprite(x, rows, pal, px - L, py);
    }
  }

  function build(name) {
    var R = rng(1658 + name.length * 31 + name.charCodeAt(name.length - 1));
    var layers = [], sea = name === "commentlire" || name === "articles";
    var B = BIOME[name] || BIOME.ch1;
    if (!sea) {
      var far = strip(), mid = strip(), near = strip();
        var high = name === "ch3" || name === "i3";
      var hf = ridge(R, high ? 30 : 38, high ? [9, 5, 3] : [4, 3, 1.5], high);
      fillRidge(far, hf, B[4], null, name === "ch3" ? 30 : 0);
      if (name === "i3") {                      // a volcano on the horizon, twice round the strip
        var vx = far.getContext("2d");
        [96, 96 + L / 2].forEach(function (cx) {
          for (var r = 0; r < 44; r++) {
            var half = 3 + r;
            vx.fillStyle = INK; vx.fillRect(cx - half, 8 + r, 1, 1); vx.fillRect(cx + half, 8 + r, 1, 1);
            vx.fillStyle = B[3]; vx.fillRect(cx - half + 1, 8 + r, half, 1);
            vx.fillStyle = B[1]; vx.fillRect(cx + 1, 8 + r, half - 1, 1);
          }
          vx.fillStyle = "#e0632a"; vx.fillRect(cx - 2, 8, 5, 2);
          vx.fillStyle = "#b3261e"; vx.fillRect(cx - 1, 10, 1, 6); vx.fillRect(cx + 2, 11, 1, 4);
        });
      }
      var hm = ridge(R, 48, [3, 2, 1]);
      fillRidge(mid, hm, B[3], B[2]);
      var pal = { k: INK, g: B[2], G: B[0], t: "#6e5238", o: B[3], O: B[1], w: "#ffffff" };
      var at = function (h) { return function (x) { return h[((x % L) + L) % L] + 1; }; };
      if (name === "ch1") { scatter(mid, R, P.bush, { k: INK, g: B[3], G: B[1] }, 10, at(hm), 3); sprite(mid.getContext("2d"), P.mill, pal, 150, hm[150] + 1); }
      if (name === "ch2") { scatter(far, R, P.pine, { k: B[3], g: B[3], G: B[3], t: B[3] }, 30, at(hf), 2); scatter(mid, R, P.tallpine, pal, 16, at(hm), 3); }
      if (name === "ch3") { scatter(mid, R, P.rock, { k: INK, g: B[3], G: B[1] }, 8, at(hm), 2); scatter(mid, R, P.pine, pal, 7, at(hm), 2); }
      if (name === "ch4") { scatter(mid, R, P.oak, pal, 12, at(hm), 3); }
      if (name === "i0") { scatter(far, R, P.oak, { k: B[3], o: B[4], O: B[3], t: B[3] }, 24, at(hf), 2);
        scatter(mid, R, P.oak, { k: INK, o: "#f7c6da", O: "#d9709f", t: "#5a4128" }, 14, at(hm), 3);
        scatter(mid, R, P.cottage, { k: INK, R: "#3f93b8", w: "#fdf0f5", N: "#5a4128" }, 4, at(hm), 1); }
      if (name === "i1") { scatter(mid, R, P.cactus, { G: "#417537" }, 9, at(hm), 1);
        var dx = far.getContext("2d"); dx.fillStyle = "#fbf1d3";
        for (var d = 0; d < 26; d++) { var ddx = Math.floor(R() * L), ddy = hf[ddx] + 4 + Math.floor(R() * 10); dx.fillRect(ddx, ddy, 4, 1); dx.fillRect(ddx + 4, ddy + 1, 2, 1); } }
      if (name === "i2") { scatter(far, R, P.jungle, { k: B[3], h: B[3], g: B[3], G: B[3], t: B[3] }, 40, at(hf), 2);
        scatter(mid, R, P.jungle, { k: INK, h: B[4], g: B[2], G: B[0], t: "#6e5238" }, 22, at(hm), 3);
        scatter(mid, R, P.palmtree, { k: "#6e5238", t: "#6e5238", g: B[2], G: B[0] }, 6, at(hm), 1); }
      if (name === "i3") { scatter(mid, R, P.crystal, { k: INK, w: "#ffffff", c: B[4], C: B[2] }, 12, at(hm), 1); scatter(mid, R, P.rock, { k: INK, g: B[3], G: B[1] }, 8, at(hm), 2); }
      if (name === "i4") { scatter(mid, R, P.serac, { k: INK, w: "#ffffff", c: B[1] }, 16, at(hm), 1);
        scatter(mid, R, P.igloo, { k: INK, w: "#ffffff" }, 2, at(hm), 1); }
      /* near ground: grass, the road, tufts */
      var nx = near.getContext("2d");
      nx.fillStyle = B[1]; nx.fillRect(0, 58, L, H - 58);
      nx.fillStyle = INK; nx.fillRect(0, 58, L, 1);
      nx.fillStyle = { i3: "#463a52", i4: "#cfe8f0", i1: "#fffdf2" }[name] || ROAD; nx.fillRect(0, 62, L, 4);
      if (name === "i3") { nx.fillStyle = "#e0632a"; for (var lc = 0; lc < 30; lc++) { var lx = Math.floor(R() * L); nx.fillRect(lx, 67 + Math.floor(R() * 4), 3 + Math.floor(R() * 4), 1); } }
      if (name === "i4") { nx.fillStyle = "#3f7f9e"; for (var tk = 0; tk < L; tk += 6) nx.fillRect(tk, 63 + (tk % 12 ? 0 : 2), 2, 1); }
      nx.fillStyle = B[0];
      for (var i = 0; i < L; i += 2) { if (BAYER[i % 4][1] > 9) nx.fillRect(i, 61, 1, 1); if (BAYER[i % 4][2] > 11) nx.fillRect(i, 66, 1, 1); }
      for (var j = 0; j < 40; j++) { var tx = Math.floor(R() * L); nx.fillStyle = B[2]; nx.fillRect(tx, 59, 1, 1); nx.fillRect(tx + 1, 60, 1, 1); nx.fillRect(tx - 1, 68 + Math.floor(R() * 3), 2, 1); }
      layers = [{ c: far, v: 3 }, { c: mid, v: 9 }, { c: near, v: 26 }];
    } else {
      var hz = strip(), isl = strip(), waves = strip(), shore = strip();
      var S = BIOME.sea, hx = hz.getContext("2d");
      for (var y = 40; y < H; y++) { hx.fillStyle = S[Math.min(4, Math.max(0, 4 - Math.floor((y - 40) / 6)))]; hx.fillRect(0, y, L, 1); }
      var ix = isl.getContext("2d");
      if (name === "articles") {
        [60, 200, 320].forEach(function (cx, k) {
          for (var d = -16; d <= 16; d++) { var hh = Math.round(6 * Math.sqrt(1 - (d / 17) * (d / 17))); ix.fillStyle = BIOME.sand[1]; ix.fillRect(cx + d, 40 - hh, 1, hh); }
          sprite(ix, Sprites.S.tower[0], { k: INK, b: "#1d4e9e", B: "#11326b", g: "#c9ccd2", G: "#8b9099", l: "#ffd98a", N: "#5a4128" }, cx - 5, 36);
        });
      } else {
        for (var d2 = -26; d2 <= 26; d2++) { var h2 = Math.round(4 * Math.sqrt(1 - (d2 / 27) * (d2 / 27))); ix.fillStyle = BIOME.sand[1]; ix.fillRect(150 + d2, 40 - h2, 1, h2); }
        sprite(ix, Sprites.S.lighthouse[0], { k: INK, w: "#ffffff", r: "#b3261e", l: "#ffd98a", y: "#c8892a", Y: "#8a5a22", N: "#5a4128" }, 145, 37);
      }
      var wx = waves.getContext("2d");
      for (var k2 = 0; k2 < 70; k2++) { var px = Math.floor(R() * L), py = 44 + Math.floor(R() * 26); wx.fillStyle = "#ffffff"; wx.fillRect(px, py, 2 + Math.floor(R() * 3), 1); }
      layers = [{ c: hz, v: 0 }, { c: isl, v: 4 }, { c: waves, v: 14 }];
      if (name === "commentlire") {
        var sx = shore.getContext("2d");
        sx.fillStyle = BIOME.sand[1]; sx.fillRect(0, 58, L, H - 58);
        sx.fillStyle = "#ffffff"; sx.fillRect(0, 58, L, 1);
        sx.fillStyle = BIOME.sand[0];
        for (var q = 0; q < 50; q++) sx.fillRect(Math.floor(R() * L), 60 + Math.floor(R() * 11), 1, 1);
        layers.push({ c: shore, v: 26 });
      }
    }
    return { layers: layers, sea: sea, boat: name === "articles", dragon: name === "ch3" };
  }

  function start(cv, name, party) {
    if (!cv || !window.Sprites) return function () {};
    var ctx = cv.getContext("2d"), sc = build(name), t0 = performance.now(), raf = 0;
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var clouds = [0, 1, 2].map(function (i) { return { x: i * 80 + 20, y: 6 + i * 5, w: 12 + i * 4 }; });
    function sky(night) {
      for (var y = 0; y < 58; y++) {
        var v = y / 58 * 3.99;
        for (var x = 0; x < W; x += 1) {
          var b = Math.min(3, Math.floor(v + (BAYER[y % 4][x % 4] / 16 - 0.5) * 0.9));
          ctx.fillStyle = (SKIES[name] || SKY)[Math.max(0, b)]; ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    var skyC = document.createElement("canvas"); skyC.width = W; skyC.height = H;
    (function () { var save = ctx; ctx = skyC.getContext("2d"); sky(); ctx = save; })();
    /* two planes: the sky (with sun or moon), then everything in front of it,
       each darkened on its own at night, so the moon stays behind the hills
       and the dragon */
    var fg = document.createElement("canvas"); fg.width = W; fg.height = H;
    var fx = fg.getContext("2d");
    var NIGHT = "rgba(16,22,58,.62)";
    var Rw = rng(77), drops = [];
    for (var di = 0; di < 60; di++) drops.push([Rw() * W, Rw() * H, 0.6 + Rw() * 0.8, Rw() * 6.28]);
    function weather(g, t) {
      var kind = WEATHER[name];
      if (!kind || reduce) return;
      drops.forEach(function (d, i) {
        var x, y;
        if (kind === "snow") {
          x = (d[0] + Math.sin(t * d[2] + d[3]) * 4 - t * 6) % W; y = (d[1] + t * 10 * d[2]) % H;
          g.fillStyle = "#ffffff"; g.fillRect(Math.round((x + W) % W), Math.round(y), 1, 1);
        } else if (kind === "petals") {
          if (i % 2) return;
          x = (d[0] - t * 14 * d[2]) % W; y = (d[1] + t * 7 * d[2] + Math.sin(t * 2 + d[3]) * 3) % H;
          g.fillStyle = i % 4 ? "#f7c6da" : "#d9709f"; g.fillRect(Math.round((x + W) % W), Math.round(y), 2, 1);
        } else if (kind === "rain") {
          x = (d[0] - t * 20) % W; y = (d[1] + t * 120 * d[2]) % H;
          g.fillStyle = "rgba(220,240,255,.55)"; g.fillRect(Math.round((x + W) % W), Math.round(y), 1, 3);
        } else if (kind === "embers") {
          if (i % 2) return;
          x = (d[0] + Math.sin(t * 1.5 + d[3]) * 3) % W; y = H - ((d[1] + t * 12 * d[2]) % H);
          g.fillStyle = i % 3 ? "#ff8a3a" : "#ffd27a"; g.fillRect(Math.round(x), Math.round(y), 1, 1);
          if (i % 6 === 0) { g.fillStyle = "rgba(60,50,60,.5)"; g.fillRect(Math.round((d[0] * 1.7 - t * 9) % W + W) % W, Math.round((d[1] + t * 5) % 50), 2, 1); }
        } else if (kind === "heat") {
          if (i > 14) return;
          y = 40 + (i * 7) % 18; x = (d[0] + t * 18) % W;
          g.fillStyle = "rgba(255,255,255,.35)";
          for (var q = 0; q < 10; q++) g.fillRect(Math.round((x + q) % W), Math.round(y + Math.sin(q * 0.9 + t * 6) * 1), 1, 1);
        }
      });
    }
    /* the co-authors of the chapter wait on the road ahead; each walks up to the
       scholar, hops in behind him, and the line goes on together */
    party = (party || []).slice(0, 7);
    var note = cv.parentNode && cv.parentNode.querySelector(".ld-note"), told = 0;
    var MEET = 76, START = 92, GAP = 11, SPEED = 56, HOP = .35;
    var meetEnd = party.length ? (START + (party.length - 1) * GAP - MEET) / SPEED + HOP + .4 : 0;
    window.__sceneMin = Math.round(meetEnd * 1000);
    /* the scene runs on its own clock: a late frame (the page is busy setting
       formulas) slows it down for a moment instead of making everyone jump */
    var clock = 0, lastNow = 0, steady = 0;
    window.__sceneBusy = function () { return clock < meetEnd; };
    party.forEach(function (p) { Sprites.companionFrames(p.cls); });
    function drawParty(t) {
      var joined = 0;
      party.forEach(function (p, i) {
        var meet = (START + i * GAP - MEET) / SPEED, slot = 60 - i * 9, x, y = 64, f = Math.floor(t * 8 + i) % 2, flip = false;
        if (reduce || t >= meet + HOP) { x = slot; joined++; }
        else if (t < meet) { x = START + i * GAP - SPEED * t; flip = true; }
        else {
          if (!p.chimed) { p.chimed = 1; if (window.HdrSound) HdrSound.sfx("join"); }
          var k = (t - meet) / HOP; x = MEET + (slot - MEET) * k; y = 64 - Math.round(Math.sin(Math.PI * k) * 8); f = 1;
          fx.fillStyle = "#fff6c8";
          for (var q = 0; q < 5; q++) fx.fillRect(Math.round(MEET + Math.cos(q * 1.26 + k * 8) * 8 * k), Math.round(54 + Math.sin(q * 1.26 + k * 8) * 8 * k), 1, 1);
        }
        fx.fillStyle = "rgba(36,33,29,.18)"; fx.fillRect(Math.round(x) - 4, 64, 9, 1);
        Sprites.companion(fx, p.cls, f, Math.round(x), y, flip);
      });
      if (note && joined !== told) {
        told = joined;
        note.textContent = "En route · rejoint par " + party.slice(0, joined).map(function (p) { return p.name; }).join(", ");
      }
    }
    function frame(now) {
      var raw = lastNow ? Math.max(0, now - lastNow) / 1000 : 1;
      var dt = lastNow ? Math.min(1 / 30, raw) : 0;
      lastNow = now;
      /* while the page is still being read the first frames come in fits: the
         scholar stands still until three frames in a row arrive on time */
      if (steady < 3) { steady = raw < 0.03 ? steady + 1 : 0; dt = 0; }
      clock += dt;
      var t = clock, night = document.documentElement.dataset.theme === "dark";
      /* sky */
      ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(skyC, 0, 0);
      ctx.fillStyle = name === "i3" ? "#5a3a36" : "#ffffff";
      clouds.forEach(function (c) {
        var x = ((c.x - t * 2) % (W + 40) + W + 40) % (W + 40) - 20;
        ctx.fillRect(Math.round(x), c.y, c.w, 2); ctx.fillRect(Math.round(x) + 3, c.y - 2, c.w - 6, 2);
      });
      if (night) { ctx.fillStyle = NIGHT; ctx.fillRect(0, 0, W, H); }
      if (name === "i4") {                       // the aurora
        for (var ax = 0; ax < W; ax++) {
          var ay = 10 + Math.sin(ax * 0.05 + t * 0.6) * 4 + Math.sin(ax * 0.13 - t) * 2;
          ctx.fillStyle = "rgba(120,255,190," + (0.25 + 0.2 * Math.sin(ax * 0.08 + t * 1.3)).toFixed(2) + ")";
          ctx.fillRect(ax, Math.round(ay), 1, 5);
          ctx.fillStyle = "rgba(180,140,255,.18)"; ctx.fillRect(ax, Math.round(ay) + 5, 1, 3);
        }
      }
      ctx.fillStyle = night ? "#f4f0e0" : name === "i3" ? "#ff9a5a" : name === "i1" ? "#ffffff" : "#ffe6a8";
      if (name === "i1" && !night) { ctx.fillRect(146, 4, 14, 14); ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.fillRect(142, 8, 22, 6); ctx.fillRect(150, 0, 6, 22); }
      else { ctx.fillRect(150, 8, 6, 6); ctx.fillRect(149, 9, 8, 4); ctx.fillRect(151, 7, 4, 8); }
      if (night) {
        ctx.fillStyle = "#4a5478"; ctx.fillRect(153, 8, 3, 3);
        ctx.fillStyle = "#ffffff";
        for (var s = 0; s < 18; s++) { var sx = (s * 53) % W, sy = (s * 29) % 30; if ((Math.floor(t * 2) + s) % 7) ctx.fillRect(sx, sy, 1, 1); }
      }
      /* the land, the dragon, the scholar */
      fx.globalCompositeOperation = "source-over";
      fx.clearRect(0, 0, W, H);
      sc.layers.forEach(function (l) {
        var off = reduce ? 0 : Math.floor((t * l.v) % L);
        fx.drawImage(l.c, -off, 0); fx.drawImage(l.c, L - off, 0);
      });
      if (sc.dragon) {
        var dx = W + 30 - ((t * 22) % (W + 80));
        Sprites.draw(fx, "dragon", Math.floor(t * 5) % 2, dx, 22 + Math.round(Math.sin(t * 2) * 2), { flip: true });
      }
      var f = reduce ? 0 : Math.floor(t * 8) % 4;
      if (sc.boat) {
        var bob = reduce ? 0 : Math.round(Math.sin(t * 3) * 1);
        Sprites.draw(fx, "right", 0, 72, 58 + bob);
        Sprites.draw(fx, "boat", Math.floor(t * 2) % 2, 72, 64 + bob, { pal: { w: "#ffffff" } });
      } else {
        drawParty(t);
        fx.fillStyle = "rgba(36,33,29,.18)"; fx.fillRect(66, 64, 10, 1);
        Sprites.draw(fx, "right", f, 70, 64);
      }
      weather(fx, t);
      if (night) {
        fx.globalCompositeOperation = "source-atop";      // only where something is drawn
        fx.fillStyle = NIGHT; fx.fillRect(0, 0, W, H);
        fx.globalCompositeOperation = "source-over";
        fx.fillStyle = "rgba(255,217,138,.85)"; fx.fillRect(sc.boat ? 79 : 78, sc.boat ? 44 : 50, 1, 1);   // the staff's light
      }
      ctx.drawImage(fg, 0, 0);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return function () { cancelAnimationFrame(raf); };
  }
  window.LoadScene = { start: start };
})();
