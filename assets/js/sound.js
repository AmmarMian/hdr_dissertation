/* Music and sound effects, synthesised in the browser (Web Audio): no audio
   file, nothing to license. Off by default; a button turns it on and the
   choice is kept (localStorage "hdr-sound").

   HdrSound.page(name)   the loop of a place: "map", or a chapter scene key
   HdrSound.sfx(name)    teleport, boat, arrive, enter, join, step, blip
   HdrSound.toggle()     on / off; returns the new state
   HdrSound.bind(button) keeps a button's aria-pressed and title in step

   Browsers start audio only after a click or a key on the page: when the
   sound is on, the music of a chapter starts at the first one. */
(function () {
  "use strict";
  var KEY = "hdr-sound", on = false;
  try { on = localStorage.getItem(KEY) === "1"; } catch (e) {}
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, master, musicBus, sfxBus, track = null, place = null, timer = 0, buttons = [];

  function audio() {
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
      var comp = ctx.createDynamicsCompressor(); comp.connect(master);
      musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(comp);
      sfxBus = ctx.createGain(); sfxBus.gain.value = 0.32; sfxBus.connect(comp);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function running() { return on && ctx && ctx.state === "running"; }

  /* ------------------------------------------------------------ voices */
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function tone(t, midi, dur, o) {
    o = o || {};
    var osc = ctx.createOscillator(), g = ctx.createGain(), peak = o.gain || 0.2;
    osc.type = o.wave || "square";
    osc.frequency.setValueAtTime(o.f || hz(midi), t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    if (o.detune) osc.detune.value = o.detune;
    var a = o.attack || 0.008, r = o.release || Math.min(0.12, dur * 0.6);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + Math.max(a, dur - r));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    var out = g;
    if (o.lp) { var f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; g.connect(f); out = f; }
    osc.connect(g); out.connect(o.bus || musicBus);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
  var noiseBuf = null;
  function noise(t, dur, o) {
    o = o || {};
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    var src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf; src.loop = true;
    f.type = o.type || "bandpass"; f.frequency.setValueAtTime(o.f || 2000, t); f.Q.value = o.q || 1;
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    var peak = o.gain || 0.1;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + (o.attack || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(o.bus || musicBus);
    src.start(t); src.stop(t + dur + 0.02);
  }

  /* ------------------------------------------------------------ themes
     Each place has a mode, a tempo and a seed; its melody is drawn from the
     seed (AABA over four chords) so that a chapter always sounds the same. */
  var MODES = {
    major: [0, 2, 4, 5, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10], minor: [0, 2, 3, 5, 7, 8, 10],
    lydian: [0, 2, 4, 6, 7, 9, 11], mixo: [0, 2, 4, 5, 7, 9, 10], penta: [0, 2, 4, 7, 9, 12, 14],
    phrygian: [0, 1, 3, 5, 7, 8, 10], harmonic: [0, 2, 3, 5, 7, 8, 11]
  };
  var THEMES = {
    map:         { mode: "minor",  root: 57, bpm: 132, prog: [0, 5, 6, 4], drums: true, epic: true, lead: "sawtooth", seed: 7 },
    sea:         { mode: "mixo",   root: 60, bpm: 96,  prog: [0, 6, 3, 0], drums: false, lead: "triangle", seed: 3 },
    i0:          { mode: "major",  root: 60, bpm: 84,  prog: [0, 3, 4, 0], lead: "triangle", seed: 11 },
    i1:          { mode: "dorian", root: 62, bpm: 80,  prog: [0, 3, 6, 4], lead: "triangle", seed: 21 },
    i2:          { mode: "mixo",   root: 57, bpm: 78,  prog: [0, 6, 3, 4], lead: "triangle", seed: 34 },
    i3:          { mode: "lydian", root: 60, bpm: 76,  prog: [0, 1, 0, 4], lead: "triangle", seed: 55 },
    i4:          { mode: "major",  root: 65, bpm: 82,  prog: [0, 5, 3, 4], lead: "triangle", seed: 89 },
    commentlire: { mode: "penta",  root: 60, bpm: 74,  prog: [0, 3, 0, 4], lead: "triangle", seed: 5 },
    ch1:         { mode: "minor",  root: 57, bpm: 72,  prog: [0, 5, 2, 6], lead: "sine",     seed: 13 },
    ch2:         { mode: "dorian", root: 59, bpm: 74,  prog: [0, 3, 0, 6], lead: "sine",     seed: 17 },
    ch3:         { mode: "minor",  root: 55, bpm: 70,  prog: [0, 5, 3, 4], lead: "sine",     seed: 19 },
    ch4:         { mode: "lydian", root: 58, bpm: 72,  prog: [0, 1, 5, 4], lead: "sine",     seed: 23 },
    articles:    { mode: "minor",  root: 60, bpm: 68,  prog: [0, 3, 5, 4], lead: "sine",     seed: 29 }
  };
  /* the music of the map: five styles, each a pair (continent I, continent II);
     the listener picks one (localStorage "hdr-music"), the ballad by default */
  var MUSICS = [
    { id: "ballade", name: "Ballade du chevalier",
      o: { busy: 0.35, lead: { wave: "triangle", lp: 2600, det: 3, oct: 1, gain: 0.07 }, arp: true, bass: "drone", perc: ["cym"], pad: "triangle", padGain: 0.03 },
      I: { mode: "major", root: 55, bpm: 70, prog: [0, 4, 5, 3], seed: 71 }, II: { mode: "minor", root: 52, bpm: 66, prog: [0, 6, 5, 4], seed: 73 } },
    { id: "marche", name: "Marche lente",
      o: { busy: 0.3, lead: { wave: "sawtooth", lp: 1700, det: 6 }, double: true, bass: "half", perc: ["timp1", "rollend", "cym"] },
      I: { mode: "dorian", root: 57, bpm: 80, prog: [0, 3, 6, 4], seed: 41 }, II: { mode: "minor", root: 53, bpm: 76, prog: [0, 5, 3, 4], seed: 43 } },
    { id: "choral", name: "Choral héroïque",
      o: { busy: 0.2, lead: { wave: "sawtooth", lp: 1500, det: 5, attack: 0.09 }, chords: "block", bass: "drone", perc: ["swell", "timp1", "cym"] },
      I: { mode: "mixo", root: 58, bpm: 66, prog: [0, 6, 3, 4], seed: 52 }, II: { mode: "harmonic", root: 55, bpm: 62, prog: [0, 3, 5, 4], seed: 57 } },
    { id: "ostinato", name: "Ostinato de cordes",
      o: { busy: 0.25, lead: { wave: "square", lp: 1300, det: 4, oct: 0, gain: 0.05 }, bass: "ost16", perc: ["taiko", "cym", "swell"], padGain: 0.014 },
      I: { mode: "dorian", root: 57, bpm: 92, prog: [0, 6, 5, 6], seed: 61 }, II: { mode: "phrygian", root: 52, bpm: 88, prog: [0, 1, 0, 6], seed: 67 } },
    { id: "rideau", name: "Lever de rideau",
      o: { busy: 0.55, lead: { wave: "sawtooth", lp: 2200, det: 7 }, double: true, bass: "half", perc: ["timp13", "snarecad", "cym", "rollend"] },
      I: { mode: "dorian", root: 57, bpm: 100, prog: [0, 3, 6, 4], seed: 81 }, II: { mode: "minor", root: 55, bpm: 96, prog: [0, 6, 3, 4], seed: 83 } }
  ];
  var music = "ballade";
  try { music = localStorage.getItem("hdr-music") || "ballade"; } catch (e) {}
  if (!MUSICS.some(function (m) { return m.id === music; })) music = "ballade";
  function themeOf(name) {
    var m = /^map([12])$/.exec(name);
    if (m) { var set = MUSICS.filter(function (x) { return x.id === music; })[0]; return Object.assign({ o: set.o }, set[m[1] === "1" ? "I" : "II"]); }
    return THEMES[name] || THEMES.commentlire;
  }
  function rng(seed) { var s = seed * 9301 + 49297; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  /* bar rhythms (in eighths) for the slow, orchestral themes */
  var RHYTHMS = [[4, 4], [2, 2, 4], [6, 2], [3, 1, 4], [2, 2, 2, 2], [8], [4, 2, 2], [3, 1, 2, 2]];
  function composeSlow(th) {
    var R = rng(th.seed), sc = MODES[th.mode], busy = th.o.busy || 0.4;
    function phrase(last) {
      var notes = [], deg = 2 + Math.floor(R() * 3);
      for (var b = 0; b < 4; b++) {
        var chord = th.prog[b], pool = busy > 0.5 ? RHYTHMS.slice(1) : RHYTHMS.filter(function (r) { return r.length <= 3; });
        var rh = b === 3 && last ? [8] : pool[Math.floor(R() * pool.length)];
        rh.forEach(function (len, k) {
          if (k === 0) deg = chord + [0, 2, 4][Math.floor(R() * 3)];
          else deg += [-2, -1, 1, 1, 2, -1][Math.floor(R() * 6)];
          deg = Math.max(-1, Math.min(9, deg));
          if (b === 3 && last) deg = 0;
          notes.push({ d: deg, len: len });
          for (var q = 1; q < len; q++) notes.push(null);
        });
      }
      return notes;
    }
    var A = phrase(true), B = phrase(false), all = [];
    [A, B, A, phrase(true)].forEach(function (p) { all = all.concat(p); });
    function midi(d) { var o = Math.floor(d / sc.length), i = ((d % sc.length) + sc.length) % sc.length; return th.root + 12 * o + sc[i]; }
    return { th: th, notes: all, midi: midi, step: 60 / th.bpm / 2 };
  }
  function compose(th) {
    if (th.o) return composeSlow(th);
    var R = rng(th.seed), sc = MODES[th.mode], bars = [];
    function phrase() {
      var notes = [], deg = 2 + Math.floor(R() * 3);
      for (var b = 0; b < 4; b++) {
        var chord = th.prog[b];
        for (var s = 0; s < 8; s++) {              /* eighth notes */
          if (s % 2 && R() < 0.42) { notes.push(null); continue; }
          if (s === 0) deg = chord + [0, 2, 4][Math.floor(R() * 3)];   /* a chord tone on the beat */
          else deg += [-2, -1, -1, 1, 1, 2, 0][Math.floor(R() * 7)];
          deg = Math.max(-2, Math.min(9, deg));
          var long = s % 2 === 0 && R() < 0.3;
          notes.push({ d: deg, len: long ? 2 : 1 });
          if (long) { notes.push(null); s++; }
        }
      }
      return notes;
    }
    var A = phrase(), B = phrase();
    /* the A phrase ends on the root */
    A[A.length - 2] = { d: 0, len: 2 }; A[A.length - 1] = null;
    [A, A, B, A].forEach(function (p) { bars = bars.concat(p); });
    function midi(d) { var o = Math.floor(d / sc.length), i = ((d % sc.length) + sc.length) % sc.length; return th.root + 12 * o + sc[i]; }
    return { th: th, notes: bars, midi: midi, step: 60 / th.bpm / 2 };
  }

  function schedule() {
    if (!track || !ctx) return;
    var tr = track, th = tr.th, ahead = ctx.currentTime + 0.25;
    while (tr.next < ahead) {
      var i = tr.i % tr.notes.length, n = tr.notes[i], t = tr.next, st = tr.step;
      var bar = Math.floor(i / 8) % 4, chord = th.prog[bar];
      if (th.o) { orch(tr, i, t, st, n, chord); tr.i++; tr.next += st; continue; }
      if (th.epic) { epic(tr, i, t, st, n, chord); tr.i++; tr.next += st; continue; }
      if (n) tone(t, tr.midi(n.d) + 12, st * n.len * 0.95, { wave: th.lead, gain: th.drums ? 0.09 : 0.08, release: 0.08 });
      if (i % 8 === 0) {                           /* bass, then a soft chord */
        tone(t, tr.midi(chord) - 12, st * 3.6, { wave: "triangle", gain: 0.16, lp: 900 });
        tone(t + st * 4, tr.midi(chord + 4) - 12, st * 3.4, { wave: "triangle", gain: 0.12, lp: 900 });
        [0, 2, 4].forEach(function (k) { tone(t, tr.midi(chord + k), st * 7.5, { wave: "sine", gain: 0.03, attack: 0.25, release: 0.6 }); });
      }
      if (th.drums) {
        if (i % 4 === 0) tone(t, 0, 0.12, { wave: "sine", f: 120, to: 45, gain: 0.25 });
        if (i % 2 === 1) noise(t, 0.04, { type: "highpass", f: 7000, gain: 0.035 });
        if (i % 8 === 4) noise(t, 0.1, { f: 1800, q: 0.8, gain: 0.07 });
      }
      tr.i++; tr.next += st;
    }
  }
  /* the map: a march. Brass (two detuned saws, filtered), the melody an octave
     lower than the calm themes, bass in driving eighths, strings holding the
     chord, timpani on 1 and 3, snare on 2 and 4, a cymbal at each phrase and a
     drum roll to close it. */
  function epic(tr, i, t, st, n, chord) {
    var bar = Math.floor(i / 8), inBar = i % 8, phraseEnd = bar % 4 === 3, len = tr.notes.length;
    if (n) {
      var m = tr.midi(n.d), d = st * n.len * 0.92;
      tone(t, m, d, { wave: "sawtooth", gain: 0.06, lp: 2400, release: 0.06, detune: -7 });
      tone(t, m, d, { wave: "sawtooth", gain: 0.06, lp: 2400, release: 0.06, detune: 7 });
      if (bar % 8 >= 4) tone(t, m - 12, d, { wave: "square", gain: 0.035, lp: 1500, release: 0.06 });   /* the second half doubled below */
    }
    var root = tr.midi(chord) - 24;
    tone(t, root + (inBar % 4 === 3 ? 12 : 0), st * 0.9, { wave: "sawtooth", gain: 0.11, lp: 520, release: 0.05 });
    if (inBar === 0) [0, 2, 4].forEach(function (k) {
      tone(t, tr.midi(chord + k) - 12, st * 7.8, { wave: "sawtooth", gain: 0.022, lp: 1300, attack: 0.15, release: 0.4 });
    });
    if (inBar % 2 === 1) tone(t, tr.midi(chord + 4) + 12, st * 0.5, { wave: "triangle", gain: 0.035 });   /* a little arpeggio high up */
    if (inBar === 0 || inBar === 4) tone(t, 0, 0.32, { wave: "sine", f: 110, to: 52, gain: 0.32 });      /* timpani */
    if (inBar === 2 || inBar === 6) { noise(t, 0.16, { f: 1900, q: 0.7, gain: 0.11 }); tone(t, 0, 0.08, { wave: "triangle", f: 220, to: 160, gain: 0.08 }); }
    if (inBar % 2 === 1) noise(t, 0.03, { type: "highpass", f: 8000, gain: 0.025 });
    if (i % 32 === 0) noise(t, 1.4, { type: "highpass", f: 5000, gain: 0.07, attack: 0.002 });           /* cymbal */
    if (phraseEnd && inBar >= 4) [0, 0.5].forEach(function (o) {                                          /* roll */
      noise(t + o * st, 0.07, { f: 1500 + inBar * 120, q: 0.8, gain: 0.06 + (inBar - 4) * 0.012 });
    });
    if ((i + 1) % len === 0) tone(t + st, 0, 0.5, { wave: "sine", f: 98, to: 40, gain: 0.35 });
  }

  /* the orchestral themes: one function, many dresses (th.o) */
  function brass(t, m, d, o, g) {
    var w = o.wave || "sawtooth", lp = o.lp || 1800, det = o.det || 6;
    tone(t, m, d, { wave: w, gain: g, lp: lp, attack: o.attack || 0.05, release: Math.min(0.25, d * 0.4), detune: -det });
    tone(t, m, d, { wave: w, gain: g, lp: lp, attack: o.attack || 0.05, release: Math.min(0.25, d * 0.4), detune: det });
  }
  function orch(tr, i, t, st, n, chord) {
    var o = tr.th.o, inBar = i % 8, bar = Math.floor(i / 8), len = tr.notes.length, M = tr.midi;
    var lead = o.lead || {}, oct = (lead.oct || 0) * 12;
    if (n) {
      var d = st * n.len * 0.97;
      brass(t, M(n.d) + oct, d, lead, lead.gain || 0.055);
      if (o.double && bar % 8 >= 4) brass(t, M(n.d) + oct - 12, d, lead, 0.03);
      if (o.chords === "block") [2, 4].forEach(function (k) { brass(t, M(n.d - k) + oct - 12, d, { lp: 1200, det: 4 }, 0.022); });
    }
    if (inBar === 0) {
      if (o.chords !== "block") [0, 2, 4].forEach(function (k) {
        tone(t, M(chord + k) - 12, st * 7.9, { wave: o.pad || "sawtooth", gain: o.padGain || 0.02, lp: 1100, attack: 0.35, release: 0.6 });
      });
    }
    var root = M(chord) - 24;
    if (o.bass === "drone" && inBar === 0) tone(t, root, st * 7.9, { wave: "triangle", gain: 0.17, lp: 400, attack: 0.2, release: 0.5 });
    if (o.bass === "half" && inBar % 4 === 0) tone(t, root, st * 3.8, { wave: "triangle", gain: 0.17, lp: 500, release: 0.2 });
    if (o.bass === "ost16") [0, 0.5].forEach(function (h, k) {
      tone(t + h * st, root + 12 + ((inBar * 2 + k) % 4 === 3 ? 7 : 0), st * 0.45, { wave: "sawtooth", gain: 0.06, lp: 700, release: 0.04 });
      if (inBar % 4 === 0 && k === 0) tone(t, root, st * 3.8, { wave: "triangle", gain: 0.14, lp: 400, release: 0.2 });
    });
    if (o.arp) { var ak = [0, 2, 4, 7, 9, 7, 4, 2][inBar]; tone(t, M(chord + ak), st * 1.6, { wave: "triangle", gain: 0.045, release: 0.25 }); }
    var P = o.perc || [];
    function timp(g) { tone(t, 0, 0.6, { wave: "sine", f: 92, to: 46, gain: g }); noise(t, 0.08, { type: "lowpass", f: 400, gain: g * 0.3 }); }
    if (P.indexOf("timp1") >= 0 && inBar === 0) timp(0.34);
    if (P.indexOf("timp13") >= 0 && (inBar === 0 || inBar === 4)) timp(inBar ? 0.22 : 0.34);
    if (P.indexOf("taiko") >= 0 && (inBar === 0 || inBar === 3 || inBar === 4)) { tone(t, 0, 0.45, { wave: "sine", f: 70, to: 38, gain: inBar === 3 ? 0.22 : 0.36 }); noise(t, 0.12, { type: "lowpass", f: 600, gain: 0.08 }); }
    if (P.indexOf("swell") >= 0 && bar % 4 === 3 && inBar === 0) noise(t, st * 8, { type: "lowpass", f: 300, to: 2400, gain: 0.07, attack: st * 7.5 });
    if (P.indexOf("rollend") >= 0 && bar % 4 === 3 && inBar >= 4) for (var r = 0; r < 4; r++) noise(t + r * st / 4, 0.05, { f: 1700, q: 0.8, gain: 0.03 + (inBar - 4) * 0.012 });
    if (P.indexOf("snarecad") >= 0) {
      if (inBar === 2 || inBar === 6) noise(t, 0.13, { f: 1900, q: 0.7, gain: 0.08 });
      if (inBar === 7) { noise(t, 0.06, { f: 1900, q: 0.7, gain: 0.05 }); noise(t + st / 2, 0.06, { f: 1900, q: 0.7, gain: 0.06 }); }
    }
    if (P.indexOf("cym") >= 0 && i % 32 === 0) noise(t, 2.2, { type: "highpass", f: 4500, gain: 0.06, attack: 0.002 });
    if ((i + 1) % len === 0 && P.length) tone(t + st, 0, 0.8, { wave: "sine", f: 88, to: 40, gain: 0.3 });
  }

  function play(name) {
    place = name;
    if (!running()) return;
    var th = themeOf(name);
    if (track && track.name === name) return;
    var now = ctx.currentTime;
    musicBus.gain.cancelScheduledValues(now);
    musicBus.gain.setValueAtTime(musicBus.gain.value, now);
    musicBus.gain.linearRampToValueAtTime(0.0001, now + 0.35);
    setTimeout(function () {
      if (!running() || place !== name) return;
      track = compose(th); track.name = name; track.i = 0; track.next = ctx.currentTime + 0.05;
      var t = ctx.currentTime, vol = /^map|^sea/.test(name) ? 0.9 : 0.6;   /* quieter while reading */
      musicBus.gain.cancelScheduledValues(t);
      musicBus.gain.setValueAtTime(0.0001, t);
      musicBus.gain.linearRampToValueAtTime(vol, t + 1.2);
      clearInterval(timer); timer = setInterval(schedule, 60);
      schedule();
    }, 380);
  }
  function stop(fade) {
    clearInterval(timer); timer = 0; track = null;
    if (ctx) { var t = ctx.currentTime; musicBus.gain.cancelScheduledValues(t); musicBus.gain.setValueAtTime(musicBus.gain.value, t); musicBus.gain.linearRampToValueAtTime(0.0001, t + (fade || 0.25)); }
  }

  /* ------------------------------------------------------------ effects */
  var lastStep = 0;
  var SFX = {
    blip: function (t) { tone(t, 84, 0.06, { gain: 0.12, bus: sfxBus }); },
    arrive: function (t) { tone(t, 76, 0.07, { gain: 0.12, bus: sfxBus }); tone(t + 0.07, 83, 0.1, { gain: 0.12, bus: sfxBus }); },
    step: function (t) {
      if (t - lastStep < 0.16) return; lastStep = t;
      noise(t, 0.035, { type: "lowpass", f: 900, gain: 0.05, bus: sfxBus });
    },
    teleport: function (t) {
      tone(t, 0, 0.5, { wave: "sine", f: 320, to: 1900, gain: 0.12, bus: sfxBus, release: 0.2 });
      [79, 83, 86, 91, 95].forEach(function (m, k) { tone(t + 0.08 + k * 0.06, m, 0.12, { wave: "triangle", gain: 0.08, bus: sfxBus }); });
    },
    boat: function (t) {
      noise(t, 1.6, { type: "lowpass", f: 300, to: 1400, q: 0.7, gain: 0.12, attack: 0.5, bus: sfxBus });
      noise(t + 0.9, 1.4, { type: "lowpass", f: 1200, to: 250, q: 0.7, gain: 0.1, attack: 0.4, bus: sfxBus });
      tone(t + 0.3, 72, 0.18, { wave: "triangle", gain: 0.07, bus: sfxBus }); tone(t + 0.5, 79, 0.25, { wave: "triangle", gain: 0.07, bus: sfxBus });
    },
    enter: function (t) {
      tone(t, 0, 0.55, { wave: "triangle", f: 900, to: 140, gain: 0.12, bus: sfxBus });
      [67, 71, 74].forEach(function (m) { tone(t + 0.12, m, 0.5, { wave: "square", gain: 0.05, bus: sfxBus, attack: 0.02 }); });
    },
    join: function (t) { [72, 76, 79, 84].forEach(function (m, k) { tone(t + k * 0.07, m, 0.1, { gain: 0.09, bus: sfxBus }); }); }
  };
  function sfx(name) {
    if (!on || !SFX[name]) return;
    if (running()) { SFX[name](ctx.currentTime + 0.01); return; }
    /* the first click of the page: audio is waking up, play as soon as it is */
    if (audio() && ctx.state !== "closed") ctx.resume().then(function () { if (running()) SFX[name](ctx.currentTime + 0.01); });
  }

  /* ------------------------------------------------------------ switch */
  function paint() {
    buttons.forEach(function (b) {
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.title = on ? "Couper la musique et les sons" : "Musique et sons";
      b.classList.toggle("on", on);
    });
  }
  function set(v) {
    on = v;
    try { localStorage.setItem(KEY, v ? "1" : "0"); } catch (e) {}
    if (v) {
      if (!audio()) return false;
      var go = function () { if (place) play(place); sfx("blip"); };
      if (ctx.state === "running") go(); else ctx.resume().then(go);
    } else stop();
    paint();
    return on;
  }
  /* the first click or key of the page lets the browser start audio */
  function wake() {
    if (!on) return;
    audio();
    if (ctx && ctx.state !== "running") ctx.resume().then(function () { if (place) play(place); });
    else if (place && !track) play(place);
  }
  ["pointerdown", "keydown", "touchend"].forEach(function (ev) { addEventListener(ev, wake, { capture: true, passive: true }); });
  document.addEventListener("visibilitychange", function () {
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else if (on) ctx.resume();
  });

  window.HdrSound = {
    page: function (name) { place = name; if (on) { audio(); if (ctx && ctx.state === "running") play(name); } },
    /* the loading screen is gone: the music fades, the page is read in silence */
    quiet: function () { place = null; stop(0.9); },
    /* the listening page: play any theme, under a name */
    audition: function (th, key) {
      on = true; if (!audio()) return;
      THEMES[key] = th; track = null;
      var go = function () { place = key; play(key); };
      if (ctx.state === "running") go(); else ctx.resume().then(go);
    },
    stopAll: function () { place = null; stop(0.4); },
    musics: MUSICS.map(function (m) { return { id: m.id, name: m.name }; }),
    music: function () { return music; },
    setMusic: function (id) {
      music = id;
      try { localStorage.setItem("hdr-music", id); } catch (e) {}
      if (place && /^map/.test(place) && running()) { track = null; play(place); }
    },
    sfx: sfx,
    toggle: function () { return set(!on); },
    isOn: function () { return on; },
    bind: function (b) { if (!AC) { b.hidden = true; return; } buttons.push(b); b.addEventListener("click", function (e) { e.stopPropagation(); set(!on); }); paint(); }
  };
})();
