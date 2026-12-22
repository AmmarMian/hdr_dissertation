/* Pixel sprites shared by the world map (pixel.html) and the chapter pages
   (the hero on the spine). Each sprite is a list of rows; one character per
   pixel, "." transparent, other letters looked up in PAL (or in a per-sprite
   palette that overrides it). Drawn at one canvas pixel per sprite pixel; the
   canvas is scaled up by CSS with image-rendering: pixelated. */
(function () {
  /* the colours of the book: ink, paper, and the four families of blocks */
  var PAL = {
    k: "#24211d",   // ink: outline
    w: "#ffffff", s: "#f0c8a6", S: "#c99476",
    r: "#b3261e", R: "#7a1712",   // vermilion (definitions): the hat
    b: "#1d4e9e", B: "#11326b",   // ultramarine (theorems): the robe
    y: "#c8892a", Y: "#8a5a22",   // ochre (properties): hat band
    g: "#c9ccd2", G: "#8b9099",   // stone
    n: "#8a6a46", N: "#5a4128",   // wood
    h: "#ece6da",                 // beard
    v: "#3f7d77", V: "#2f5f5b",   // teal (lemmas): the dragon
    o: "#f0f0f0",
    l: "#ffd98a",                 // lamp, windows
    m: "#d9b483"                  // dragon wing membrane
  };

  var S = {};
  /* the hero: an old scholar in a red hat and a blue robe, 12 x 16 (+ his staff).
     Walk cycles of four frames: contact, passing (one foot up, body up a pixel),
     contact, passing (the other foot). BOB gives the lift of each frame. */
  var hatF = [".....kk.....", "....krrk....", "....krRk....", "...krrrRk...", "...krrrRk...", "..krrrrrRk..", ".kyyyyyyyyk."];
  var face = ["..kssssssk..", "..kskssksk..", "..kshhhhsk.."];
  var back = ["..khhhhhhk..", "..khhhhhhk..", "..kbhhhhbk.."];
  /* torso rows 10-13 (left hand swings, right hand holds the staff) */
  var tF  = [".kbhhhhhhbk.", "ksbbhhhhbbsk", ".kbbbhhbbBk.", ".kbbbbbbbBk."];
  var tF1 = [".kbhhhhhhbk.", ".kbbhhhhbbsk", "ksbbbhhbbBk.", ".kbbbbbbbBk."];   // left hand back
  var tF2 = [".kbhhhhhhbk.", "ksbbhhhhbbsk", ".kbbbhhbbBk.", ".kbbbbbbbBk."];
  var tB  = [".kbbbbbbbbk.", "ksbbbbbbbbsk", ".kbbbbbbbBk.", ".kbBbbbbBBk."];
  var tB1 = [".kbbbbbbbbk.", ".kbbbbbbbbsk", "ksbbbbbbbBk.", ".kbBbbbbBBk."];
  var feet  = ["..kBBk.kBBk.", "..kkk..kkk.."];    // both down
  var feetL = ["..kBk..kBBk.", "...k...kkk.."];    // left foot up
  var feetR = ["..kBBk..kBk.", "..kkk...k..."];    // right foot up
  S.down = [hatF.concat(face, tF, feet), hatF.concat(face, tF1, feetL), hatF.concat(face, tF, feet), hatF.concat(face, tF2, feetR)];
  S.up = [hatF.concat(back, tB, feet), hatF.concat(back, tB1, feetR), hatF.concat(back, tB, feet), hatF.concat(back, tB, feetL)];
  var hatS = ["..kk........", ".krrk.......", "..krrk......", "...krRk.....", "...krrRk....", "..krrrrRk...", ".kyyyyyyyyk."];
  var headS = ["...khsssk...", "...khsksSk..", "...khhhhhk.."];
  var bodyS  = ["...kbbhhk...", "..kbbbbsk...", "..kbbbbBk...", "..kbbbbBk..."];
  var bodyS2 = ["...kbbhhk...", "..kbbbbBk...", "..kbbbsBk...", "..kbbbbBk..."];   // hand swung back
  var stride = [".kBk...kBk..", ".kk.....kk.."];    // legs apart
  var pass   = ["...kBkBk....", "...kkkk....."];    // legs together
  var stride2 = ["..kBk.kBk...", "..kk...kk..."];
  S.right = [hatS.concat(headS, bodyS, stride), hatS.concat(headS, bodyS2, pass), hatS.concat(headS, bodyS, stride2), hatS.concat(headS, bodyS2, pass)];
  S.BOB = { down: [0, 1, 0, 1], up: [0, 1, 0, 1], right: [0, 1, 0, 1] };

  /* his staff, held on the right in the front and back views; the side views
     get two empty columns so that every frame of the hero is 14 wide */
  var STAFF = ["..", "k.", "lk", "k.", "n.", "n.", "n.", "n.", "n.", "n.", "n.", "n.", "n.", "n.", "n.", "N."];
  ["down", "up"].forEach(function (d) { S[d] = S[d].map(function (rows) { return rows.map(function (r, i) { return r + STAFF[i]; }); }); });
  S.right = S.right.map(function (rows) { return rows.map(function (r) { return ".." + r; }); });

  /* a boat, for the sea lanes (hero on board: red sail) */
  S.boat = [["......k.........", "......kk........", "......kwk.......", "......kwwk......", "......kwwwk.....", "......kwwwwk....",
             "......kkkkkk....", "..krk.k.........", "kkkkkkkkkkkkkkkk", ".knnnnnnnnnnnnk.", "..kkkkkkkkkkkk.."],
            ["......k.........", "......kk........", "......kwk.......", "......kwwk......", "......kwwwk.....", "......kwwwwk....",
             "......kkkkkk....", "..krk.k.........", ".kkkkkkkkkkkkkkk", "..knnnnnnnnnnnk.", "...kkkkkkkkkkk.."]];

  /* a castle per chapter; f = the chapter's colour, two frames of the flag */
  var keep = ["......kkkkk.....", "..k.k.kgggk.k.k.", "..kkk.kgGgk.kkk.", "..kgk.kglgk.kgk.", "..kgkkkgggkkkgk.",
              "..kggggggggggGk.", "..kgGggggggGgGk.", "..kggggkkkgggGk.", "..kgggkNNNkggGk.", "..kgggkNNNkggGk.", ".kkkkkkkkkkkkkkk"];
  S.castle = [["........k.......", "........kfffk...", "........kffk....", "........k......."].concat(keep),
              ["........k.......", "........kffk....", "........kfffk...", "........k......."].concat(keep)];

  /* the lighthouse of the reading guide, lamp on or dim */
  var lh = ["..kkkkkk..", "...kwwk...", "...krrk...", "...kwwk...", "..krrrrk..", "..kwwwwk..", "..krrrrk..", "..kwwwwk..",
            ".krrrrrrk.", ".kwwkkwwk.", ".kwwkNwwk.", "kkkkkkkkkk"];
  S.lighthouse = [["....kk....", "...kllk..."].concat(lh), ["....kk....", "...kyYk..."].concat(lh)];

  /* a tower for each island of reproduced articles */
  S.tower = [["....kk....", "...kbbk...", "..kbbbBk..", ".kbbbbbBk.", "kkkkkkkkkk", ".kgggggGk.", ".kgkkggGk.",
              ".kgklkgGk.", ".kgggggGk.", ".kggkkgGk.", ".kggkNgGk.", "kkkkkkkkkk"]];

  /* the harbour of the articles */
  S.dock = [["....k.....", "...kbk....", "..kbbbk...", "...kk.....", "kkkkkkkkkk", "knnnnnnnnk", "kNkkNkkNkk", ".N..N..N.."]];

  /* a house for the pages around the chapters; f = its roof */
  S.house = [[".....kk.....", "....kffk....", "...kffffk...", "..kffffffk..", ".kffffffffk.", "kkkkkkkkkkkk",
              ".kwwwwwwwwk.", ".kwkkwwNNwk.", ".kwklwwNNwk.", ".kwwwwwNNwk.", "kkkkkkkkkkkk"]];
  /* the head of the sea serpent */
  S.serphead = [["...kkk...", "..kvvvk..", ".kvwkvvkk", ".kvvvvvvk", "kvvvVVkrk", ".kvvk.kk.", ".kvVk....", ".kvVk....", "..kVk...."]];
  /* a level stone: plain, current; f = the chapter's colour */
  S.stone = [[".kkkk.", "kffffk", "kfwffk", "kffffk", ".kkkk."]];

  /* a dragon over the highlands, wings up and down, 20 x 14 */
  S.dragon = [[
".....kVkkkk.................",
    ".....kVVmmVkk...............",
    "......kVVmVmmkk.............",
    ".......kVmVVmmVk....k.......",
    ".......kVVmVmmVk...khk......",
    "........kVVVmVk.....khkk....",
    "........kmVVmVk....kvvvvk...",
    ".........kVVVVk....kvvvwvk..",
    ".........kmVVmkk..kvvvvvvvk.",
    ".....k.kkvvvVvvvkkvvvkkkkk..",
    "k..kkvkvvvvvvvvvvvvkk.......",
    "rkkvvVVvvvvvvvvvvvVk........",
    "rkkVVkkVyyyyyyyyyVk.........",
    "kVVkk..kkvyyyyyykk..........",
    ".kk.....kVkkkkkVk...........",
    "........kVkk..kVkk..........",
    ".........kk....kk...........",
    "............................"],
   [
"............................",
    "............................",
    "............................",
    "....................k.......",
    ".....kk..k.........khk......",
    "....kVVkkVkkkkk.....khkk....",
    ".....kVVmVVmmmVk...kvvvvk...",
    "......kkVVVVmVVk...kvvvwvk..",
    "........kmVVVVkk..kvvvvvvvk.",
    ".....k.kkvvVVvvvkkvvvkkkkk..",
    "k..kkvkvvvvvvvvvvvvkk.......",
    "rkkvvVVvvvvvvvvvvvVk........",
    "rkkVVkkVyyyyyyyyyVk.........",
    "kVVkk..kkvyyyyyykk..........",
    ".kk.....kVkkkkkVk...........",
    "........kVkk..kVkk..........",
    ".........kk....kk...........",
    "............................"]];

  /* a sheep for the meadows, a gull for the sea */
  S.sheep = [[".kkkk..", "kwwwwkk", "kwwwwkS", ".kkkkk.", ".k..k.."], [".kkkk..", "kwwwwkk", "kwwwwkS", ".kkkkk.", "..k.k.."]];
  S.gull = [["k...k", ".k.k.", "..k.."], [".....", "kkkkk", "..k.."]];

  var cache = {};
  function render(rows, pal, flip) {
    var key = rows.join("|") + JSON.stringify(pal || {}) + (flip ? "f" : "");
    if (cache[key]) return cache[key];
    var h = rows.length, w = rows[0].length;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var x = c.getContext("2d");
    for (var i = 0; i < h; i++) for (var j = 0; j < w; j++) {
      var ch = rows[i][j];
      if (ch === "." || ch === undefined) continue;
      x.fillStyle = (pal && pal[ch]) || PAL[ch] || "#f0f";
      x.fillRect(flip ? w - 1 - j : j, i, 1, 1);
    }
    return (cache[key] = c);
  }
  /* companions: ten fantasy classes, 14 x 18, two walking frames (the alt palette is for the second one of a class) */
  var CLASSES = [{"name": "garde", "rows": ["......rr......", "......rk......", ".....kggk.....", "....kggggk....", "...kgGggGgk...", "...kgkkkkgk...", "...kgggggGk...", "....kGGGGk....", "..kkgggggGkk..", ".kbbkgggGkwk..", "kbybbkgGgkwk..", "kbyybkgggkwk..", "kbbybkGGGkyk..", ".kbbkkgggkk...", "..kk.kGGGk...."], "pal": {"s": "#f0c8a6", "S": "#c99476", "k": "#24211d", "g": "#c9ccd2", "G": "#8b9099", "r": "#b3261e", "b": "#1d4e9e", "y": "#c8892a", "w": "#ffffff", "p": "#8b9099", "m": "#5a6470"}, "alt": {"b": "#2f8a22", "r": "#e0b040"}}, {"name": "sentinelle", "rows": ["......kk......", ".....khhk.....", "....khhhhk....", "...khhhhhHk...", "..khssssssHk..", "..khskssksHk..", "..kHssSSssHk..", "...kHhhhhHk.n.", "..kllllllllknw", ".klLllllLlk.nw", ".ksLllllLsk.nw", "..kLLyyLLk..nw", "..klllllllk.n.", "..kLlllllLk...", "...kkkkkkk...."], "pal": {"s": "#f0c8a6", "S": "#c99476", "k": "#24211d", "h": "#2f8a22", "H": "#1f5a16", "l": "#8a5a22", "L": "#5a3a16", "n": "#6e4a26", "w": "#ece6da", "y": "#c8892a", "p": "#5a3a16", "m": "#3a2a16"}, "alt": {"h": "#b3261e", "H": "#7a1a14"}}, {"name": "oracle", "rows": ["......kk......", ".....kyyk.....", "....kwyywk....", "....kwyywk....", "...kssssssk...", "...kskssksk...", "...kssSSssk...", "....kwwwwk..y.", "...kwwyywwk.yy", "..kwwwyywwwky.", ".ksWwyyyywWsk.", "..kWwwyywwWky.", "..kWwwyywwWky.", "..kWWwwwwWWky.", "...kkkkkkkk.Y."], "pal": {"s": "#f0c8a6", "S": "#c99476", "k": "#24211d", "w": "#f4efe4", "W": "#c9bfae", "y": "#c8892a", "Y": "#8a5a22", "p": "#c9bfae", "m": "#5a4128"}, "alt": {"y": "#3f93b8", "Y": "#1d4e9e"}}, {"name": "ombre", "rows": ["......kk......", ".....kddk.....", "....kddddk....", "...kddddDdk...", "..kdssssssdk..", "..kdskssksdk..", "..kdrrrrrrdk..", "...kddddddk...", "..kddDddDddk..", ".kddkDDDDkddk.", "kwsdkdyydkdsk.", ".w.kDddddDk...", "...kddddddk...", "...kDdddDdk...", "....kkkkkk...."], "pal": {"s": "#f0c8a6", "S": "#c99476", "k": "#24211d", "d": "#3a3550", "D": "#24202f", "y": "#c8892a", "w": "#e8eef4", "r": "#b3261e", "p": "#24202f", "m": "#141218"}, "alt": {"d": "#5a2a2a", "D": "#3a1a1a", "r": "#2f8a22"}}, {"name": "barbare", "rows": ["..............", "....krrrrk....", "...krrrrrrk...", "..krrrrrrrrk..", "..krssssssrk..", "..krskssksrk..", "..krsrrrrsrk..", "...krrRRrrk...", ".kssffffffssk.", "ksssfFffFfsskg", "ksk.ffffff.kgG", "kk..fyyyyf..nk", "....ffffff..n.", "....kFffFk..n.", "....kkkkkk...."], "pal": {"s": "#f0c8a6", "S": "#c99476", "k": "#24211d", "r": "#c8642a", "R": "#8a3a16", "f": "#8a6a46", "F": "#5a4128", "y": "#c8892a", "g": "#c9ccd2", "G": "#8b9099", "n": "#6e4a26", "p": "#5a4128", "m": "#24211d"}, "alt": {"r": "#2a211c", "R": "#14100c", "f": "#c9ccd2", "F": "#8b9099"}}, {"name": "barde", "rows": ["........rr....", ".....kkkkrk...", "...kaaaaaaak..", "..kAaaaaaaaak.", "...kssssssk...", "...kskssksk...", "...kssSSssk...", "....kccccck...", "...kcCcccCck..", "..kccnnnnccck.", "..ksnNNnnnsk..", "..kcnnnnnnck..", "..kcCnccCcck..", "...kccccccck..", "...kkkkkkkk..."], "pal": {"s": "#f0c8a6", "S": "#c99476", "k": "#24211d", "a": "#7a3a8a", "A": "#4a1f5a", "r": "#b3261e", "c": "#c8892a", "C": "#8a5a22", "n": "#a8743a", "N": "#5a3a16", "p": "#7a3a8a", "m": "#24211d"}, "alt": null}, {"name": "druide", "rows": ["...g..gg..g...", "...gggGGggg...", "...khhhhhhk.g.", "...khhhhhhkgGg", "...kssssssk.n.", "...kskssksk.n.", "...khsSSshk.n.", "....koooook.n.", "...koOooOokkn.", "..kooOooOoksn.", ".ksoooooooo.n.", "..koOyyyyOok.n", "..koooooooook.", "..kOooooooOk..", "...kkkkkkkkk.."], "pal": {"s": "#f0c8a6", "S": "#c99476", "k": "#24211d", "g": "#52aa2e", "G": "#1f6a1a", "h": "#8a6a46", "o": "#7a5a32", "O": "#4a3a1e", "y": "#c8892a", "n": "#6e4a26", "p": "#4a3a1e", "m": "#24211d"}, "alt": null}, {"name": "alchimiste", "rows": ["..............", "....khhhhk....", "...khhhhhhk...", "...kyyhhyyk...", "...kgGssGgk...", "...kyykkyyk...", "...kssSSssk...", "....kwwwwk....", "...kcwwwwck...", "..kccwwwwcck..", ".kscCwyywCcsk.", "kgk.kccccck...", "kGk.kcCcCck...", "kgk.kccccck...", ".k...kkkkk...."], "pal": {"s": "#f0c8a6", "S": "#c99476", "k": "#24211d", "h": "#d8d4cc", "c": "#0b7a75", "C": "#064a47", "w": "#f4efe4", "g": "#9fd8c0", "G": "#3f93b8", "y": "#c8892a", "p": "#3a3550", "m": "#24211d"}, "alt": null}, {"name": "porte-bannière", "rows": ["....khhhhk....", "...khhhhhhk...", "..khyyyyyyhk..", "..khkYwwYkhk..", "..khssssssh.k.", "..khskssksh...", "..khssSSssh...", "..kh.kyyk.hk..", "..kkyywyyykk..", ".kyykwwwkyyk.g", "ksYyyywyyYskgG", ".k.kYyrrYk..kg", "...kyyyyyyk.k.", "...kYyyyyYk...", "....kkkkkk...."], "pal": {"s": "#f0c8a6", "S": "#c99476", "k": "#24211d", "y": "#e0b040", "Y": "#a8743a", "w": "#ffffff", "h": "#c8892a", "r": "#b3261e", "g": "#c9ccd2", "G": "#8b9099", "p": "#a8743a", "m": "#5a4128"}, "alt": null}, {"name": "mage", "rows": [".......k......", "......kak.....", ".....kaAak....", "....kaaayak...", "..kkaaaaaaakk.", "...khssssshk..", "...hskssksh...", "...hssSSssh...", "...hkaaaak.l..", "..kaaayaaakw..", ".ksaAaaaAaskk.", "..kaaayaaak.n.", "..kAaaaaaAk.n.", "..kaaAaAaak.n.", "...kkkkkkk..n."], "pal": {"s": "#f0c8a6", "S": "#c99476", "k": "#24211d", "n": "#6e4a26", "a": "#3f93b8", "A": "#1d4e9e", "h": "#e8e2ef", "y": "#e0b040", "w": "#ffffff", "l": "#ffd98a", "p": "#1d4e9e", "m": "#24211d"}, "alt": null}];
  var LEGS = [["....kpk.kpk...", "....kpk.kpk...", "...kmmk.kmmk.."], ["....kpk.kpk...", "...kpk...kpk..", "..kmmk...kmmk."]];
  /* the four images of a companion (two steps, two facings), drawn once */
  var compCache = {};
  function companionFrames(ci) {
    if (compCache[ci]) return compCache[ci];
    var c = CLASSES[ci % CLASSES.length], pal = c.pal;
    if (ci >= CLASSES.length && c.alt) { pal = Object.assign({}, pal, c.alt); }
    var out = [];
    for (var f = 0; f < 2; f++) out.push([render(c.rows.concat(LEGS[f]), pal, false), render(c.rows.concat(LEGS[f]), pal, true)]);
    return (compCache[ci] = out);
  }
  function companion(ctx, ci, f, x, y, flip) {
    var im = companionFrames(ci)[f % 2][flip ? 1 : 0];
    ctx.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height - (f % 2)));
  }
  function className(ci) { return CLASSES[ci % CLASSES.length].name; }
  /* draw sprite `name`, frame `f`, its bottom centre at (x, y) */
  function draw(ctx, name, f, x, y, opt) {
    opt = opt || {};
    var frames = S[name], n = frames.length, i = (((f | 0) % n) + n) % n, rows = frames[i];
    var im = render(rows, opt.pal, opt.flip), lift = S.BOB[name] ? S.BOB[name][i] : 0;
    ctx.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height - lift));
  }
  window.Sprites = { S: S, PAL: PAL, draw: draw, render: render, companion: companion, companionFrames: companionFrames, className: className };
})();
