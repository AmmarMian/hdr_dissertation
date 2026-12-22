/* Chapter page: spine and table of contents, theme, margin notes on narrow
   screens, the card that shows a full reference or the target of a cross
   reference, and the interactive figures of the tracked experiments.

   Scrolling only reads window.scrollY and toggles classes on a few spine
   elements: every document position is measured once (load, resize,
   MathJax done) and cached, so a scroll frame never forces a layout. */
(function () {
  "use strict";
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function escapeHtml(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var narrow = matchMedia("(max-width: 860px)");

  /* ==================================== the side panel on the right:
     the table of notations and acronyms, and the search through both volumes.
     The notations come from a <template> (no MathJax cost until opened); the
     search index is a script loaded the first time the search is opened. */
  (function () {
    var panel = $("#aux-panel"); if (!panel) return;
    var q = $("#aux-q"), count = $("#aux-count"), boxS = $("#aux-search"), boxN = $("#aux-nota");
    var bS = $("#btn-search"), bN = $("#btn-nota"), mode = null, notaReady = false, index = null, loading = false;
    var PH = { search: "Chercher un mot, une notion, un auteur…", nota: "Filtrer les notations et les sigles…" };
    var queries = { search: "", nota: "" };
    function fold(str) {           /* lower case, accents off, one char for one char */
      var out = "";
      for (var i = 0; i < str.length; i++) {
        var c = str[i], d = c.normalize("NFD")[0].toLowerCase();
        out += c === "’" ? "'" : (d.length === 1 ? d : c.toLowerCase());
      }
      return out;
    }
    function isOpen() { return root.classList.contains("aux-open"); }
    function setOpen(v, m) {
      if (v && m) setMode(m);
      root.classList.toggle("aux-open", v);
      panel.setAttribute("aria-hidden", v ? "false" : "true");
      bS.setAttribute("aria-expanded", v && mode === "search" ? "true" : "false");
      bN.setAttribute("aria-expanded", v && mode === "nota" ? "true" : "false");
      bS.classList.toggle("on", v && mode === "search"); bN.classList.toggle("on", v && mode === "nota");
      if (v) setTimeout(function () { q.focus({ preventScroll: true }); }, narrow.matches ? 320 : 60);
    }
    function setMode(m) {
      if (mode) queries[mode] = q.value;
      mode = m;
      $$(".aux-tabs [role=tab]", panel).forEach(function (t) { t.setAttribute("aria-selected", t.dataset.mode === m ? "true" : "false"); });
      boxS.hidden = m !== "search"; boxN.hidden = m !== "nota";
      q.placeholder = PH[m]; q.value = queries[m];
      bS.classList.toggle("on", isOpen() && m === "search"); bN.classList.toggle("on", isOpen() && m === "nota");
      if (m === "nota") openNota(); else openSearch();
    }
    function toggle(m) { if (isOpen() && mode === m) setOpen(false); else setOpen(true, m); }

    /* notations ----------------------------------------------------------- */
    var rows = [];
    function openNota() {
      if (!notaReady) {
        notaReady = true;
        boxN.appendChild(document.importNode($("#nota-tpl").content, true));
        $$("dt", boxN).forEach(function (dt) {
          var dd = dt.nextElementSibling;
          rows.push({ dt: dt, dd: dd, key: fold(dt.textContent + " " + (dd ? dd.textContent : "")) });
        });
        if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([boxN]).then(function () {
          rows.forEach(function (r) {   /* the symbols as MathJax reads them, for the filter */
            var tex = $$("mjx-container", r.dt).map(function (m) { var a = m.querySelector("mjx-assistive-mml"); return a ? a.textContent : ""; }).join(" ");
            r.key += " " + fold(tex);
          });
        });
      }
      filterNota();
    }
    function filterNota() {
      var terms = fold(q.value).split(/\s+/).filter(Boolean), shown = 0;
      rows.forEach(function (r) {
        var ok = terms.every(function (t) { return r.key.indexOf(t) >= 0; });
        r.dt.hidden = !ok; if (r.dd) r.dd.hidden = !ok; if (ok) shown++;
      });
      $$("h2, h3", boxN).forEach(function (h) {     /* hide headings left without rows */
        var n = h.nextElementSibling, any = false;
        while (n && !/^H[23]$/.test(n.tagName)) { if ($$("dt:not([hidden])", n).length || (n.tagName === "P" && !terms.length)) any = true; n = n.nextElementSibling; }
        h.hidden = !any;
      });
      $$("p", boxN).forEach(function (p) { p.hidden = terms.length > 0; });
      count.textContent = terms.length ? (shown ? shown + (shown > 1 ? " entrées" : " entrée") : "Aucune notation ni sigle ne contient « " + q.value.trim() + " ».") : "";
    }

    /* search -------------------------------------------------------------- */
    function openSearch() {
      if (index) return runSearch();
      if (window.__searchIndex) { prepare(window.__searchIndex); return runSearch(); }
      if (loading) return;
      loading = true; count.textContent = "Chargement de l’index…";
      var sc = document.createElement("script");
      sc.src = "assets/js/search-index.js"; sc.async = true;
      sc.onload = function () { prepare(window.__searchIndex || []); runSearch(); };
      sc.onerror = function () { count.textContent = "L’index de recherche n’a pas pu être chargé."; loading = false; };
      document.head.appendChild(sc);
    }
    function prepare(recs) {
      index = recs.map(function (r) { return { r: r, t: fold(r.t), s: fold(r.s), c: fold(r.c) }; });
    }
    /* a term counts where a word starts: "de" is not found inside "modèle" */
    var LETTER = /[a-z0-9\u00df-\u00ff\u0153]/;
    function startsWord(hay, i) { return i === 0 || !LETTER.test(hay[i - 1]); }
    function find(hay, t, from) { var i = hay.indexOf(t, from); while (i >= 0 && !startsWord(hay, i)) i = hay.indexOf(t, i + 1); return i; }
    function occurrences(hay, t) { var n = 0, i = find(hay, t, 0); while (i >= 0 && n < 50) { n++; i = find(hay, t, i + t.length); } return n; }
    var STOP = " a au aux avec ce ces d dans de des du en est et il l la le les ou par pas pour qu que qui se sur un une ";
    function snippet(rec, ft, terms, phrase) {
      /* centred on the words as typed, else on the rarest word of the query */
      var first = phrase ? find(ft, phrase, 0) : -1;
      if (first < 0) {
        var best = 1e9;
        terms.forEach(function (t) { var n = occurrences(ft, t), i = find(ft, t, 0); if (i >= 0 && n < best) { best = n; first = i; } });
      }
      var a = Math.max(0, first - 70), b = Math.min(rec.t.length, first + 150);
      while (a > 0 && rec.t[a - 1] !== " ") a--;
      while (b < rec.t.length && rec.t[b] !== " ") b++;
      var seg = rec.t.slice(a, b), fseg = ft.slice(a, b), out = "", i = 0;
      while (i < seg.length) {
        var hit = 0;
        terms.forEach(function (t) { if (fseg.substr(i, t.length) === t && startsWord(fseg, i) && t.length > hit) hit = t.length; });
        if (hit) { out += "<mark>" + escapeHtml(seg.substr(i, hit)) + "</mark>"; i += hit; }
        else { out += escapeHtml(seg[i]); i++; }
      }
      return (a > 0 ? "… " : "") + out + (b < rec.t.length ? " …" : "");
    }
    function runSearch() {
      if (!index) return;
      var raw = q.value.trim(), all = fold(raw).replace(/[’']/g, " ").split(/\s+/).filter(Boolean);
      var terms = all.filter(function (t) { return STOP.indexOf(" " + t + " ") < 0; });
      if (!terms.length) terms = all;
      if (!terms.length) { boxS.innerHTML = ""; count.textContent = "Les deux volumes, chapitre par chapitre."; return; }
      var hits = [];
      index.forEach(function (e) {
        var sc = 0;
        for (var k = 0; k < terms.length; k++) {
          var t = terms[k], n = occurrences(e.t, t), inS = find(e.s, t, 0) >= 0, inC = find(e.c, t, 0) >= 0;
          if (!n && !inS && !inC) return;
          sc += Math.min(n, 12) + (inS ? 12 : 0) + (inC ? 4 : 0);
        }
        if (all.length > 1 && e.t.indexOf(fold(raw)) >= 0) sc += 25;   /* the words as typed, together */
        hits.push({ e: e, sc: sc });
      });
      hits.sort(function (x, y) { return y.sc - x.sc; });
      count.textContent = hits.length ? hits.length + (hits.length > 1 ? " passages" : " passage") + (hits.length > 60 ? ", les 60 premiers" : "")
                                      : "Rien ne contient « " + raw + " » dans les deux volumes.";
      boxS.innerHTML = hits.slice(0, 60).map(function (h) {
        var r = h.e.r, here = r.p === (location.pathname.split("/").pop() || "index.html");
        return '<a class="sr-hit' + (here ? " here" : "") + '" href="' + r.p + (r.i ? "#" + encodeURIComponent(r.i) : "") + '">' +
          '<span class="sr-where">' + (r.n ? '<span class="sr-n">' + escapeHtml(r.n) + "</span>" : "") + escapeHtml(r.c) + (here ? " · cette page" : "") + "</span>" +
          (r.s ? '<span class="sr-sec">' + escapeHtml(r.s) + "</span>" : "") +
          '<span class="sr-snip">' + snippet(r, h.e.t, terms, all.length > 1 ? fold(raw) : "") + "</span></a>";
      }).join("");
    }

    var tq;
    q.addEventListener("input", function () {
      clearTimeout(tq);
      tq = setTimeout(function () { if (mode === "nota") filterNota(); else runSearch(); }, mode === "nota" ? 60 : 140);
    });
    q.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && mode === "search") { var a = $(".sr-hit", boxS); if (a) a.click(); }
      if (e.key === "ArrowDown") { var f = $(mode === "search" ? ".sr-hit" : "dt:not([hidden])", mode === "search" ? boxS : boxN); if (f && f.focus) { e.preventDefault(); f.focus(); } }
    });
    boxS.addEventListener("click", function (e) { if (e.target.closest(".sr-hit") && narrow.matches) setOpen(false); });
    bS.addEventListener("click", function (e) { e.stopPropagation(); toggle("search"); });
    bN.addEventListener("click", function (e) { e.stopPropagation(); toggle("nota"); });
    $$(".aux-tabs [role=tab]", panel).forEach(function (t) { t.addEventListener("click", function () { setMode(t.dataset.mode); q.focus(); }); });
    $("#btn-aux-close").addEventListener("click", function () { setOpen(false); (mode === "nota" ? bN : bS).focus(); });
    document.addEventListener("keydown", function (e) {
      var typing = /input|textarea|select/i.test(e.target.tagName || "");
      if (e.key === "Escape" && isOpen()) { setOpen(false); return; }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "/") { e.preventDefault(); setOpen(true, "search"); }
      else if (e.key === "n" || e.key === "N") { e.preventDefault(); toggle("nota"); }
    });
    $("#scrim").addEventListener("click", function () { if (isOpen()) setOpen(false); });
  })();

  /* phones: the button pill steps aside while reading down, comes back on the way up */
  (function () {
    var lastY = scrollY, acc = 0;
    addEventListener("scroll", function () {
      if (!narrow.matches) return;
      var dy = scrollY - lastY; lastY = scrollY;
      acc = (dy > 0) === (acc > 0) ? acc + dy : dy;
      if (acc > 40 && scrollY > 120) root.classList.add("nav-away");
      else if (acc < -20 || scrollY < 120) root.classList.remove("nav-away");
    }, { passive: true });
  })();

  /* loading screen: lifted when the fonts are in and the formulas are set (8 s at most) */
  (function () {
    var ld = document.getElementById("loader");
    if (!ld) return;
    var math = new Promise(function (ok) { document.addEventListener("mathjax-done", ok, { once: true }); });
    var fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    var t0 = performance.now(), lifted = false;
    var lift = function () {
      if (lifted) return;
      /* let the scene play a moment, even when the page is ready at once */
      var wait = Math.max(0, Math.max(900, window.__sceneMin || 0) - (performance.now() - t0));
      lifted = true;
      setTimeout(function hold() {
        /* let the party finish joining him (2.5 s more at most) */
        if (window.__sceneBusy && window.__sceneBusy() && performance.now() - t0 < 6000) { setTimeout(hold, 80); return; }
        ld.classList.add("done");
        setTimeout(function () { if (window.__sceneStop) window.__sceneStop(); ld.remove(); }, 600);
      }, wait);
    };
    Promise.all([math, fonts]).then(lift);
    setTimeout(lift, 8000);
  })();
  var wideOpen = matchMedia("(min-width: 1480px)");

  /* sections already reached, for the pixel map (gold stones) */
  function markSeen(en) {
    if (!en) return;
    try {
      var page = location.pathname.split("/").pop() || "index.html", h = page + "#" + en.id;
      var seen = JSON.parse(localStorage.getItem("hdr-seen") || "[]");
      if (seen.indexOf(h) < 0) { seen.push(h); localStorage.setItem("hdr-seen", JSON.stringify(seen)); }
      localStorage.setItem("hdr-last", JSON.stringify({ href: h, num: en.num || "", title: en.title || "" }));
    } catch (e) {}
  }

  document.addEventListener("DOMContentLoaded", function () {
    /* ------------------------------------------------------------ theme */
    $("#btn-theme").addEventListener("click", function () {
      var t = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = t;
      store("hdr-theme", t);
    });

    /* ------------------------------------------------------------ entries */
    var panel = $("#toc-panel"), btnToc = $("#btn-toc");
    var track = $("#spine-track"), fill = $("#spine-fill"), tip = $("#spine-tip");
    var ruler = $("#toc-ruler"), lines = $("#rl-lines");
    var entries = $$(".toc [data-for]").map(function (li) {
      var id = li.dataset.for, h = document.getElementById(id);
      if (!h) return null;
      var a = $("a", li);
      return { id: id, h: h, li: li, lvl: li.classList.contains("t2") ? 2 : 1,
               num: ($(".tnum", a) || {}).textContent || "", title: ($(".ttl", a) || a).textContent };
    }).filter(Boolean);
    var parent = null;
    entries.forEach(function (en) { if (en.lvl === 1) parent = en; en.parent = en.lvl === 1 ? en : parent; });

    entries.forEach(function (en) {
      var t = document.createElement("a");
      t.className = "tick t" + en.lvl;
      t.href = "#" + en.id;
      t.setAttribute("aria-label", (en.num ? en.num + " " : "") + en.title);
      t.addEventListener("mouseenter", function () { showTip(en, t); });
      t.addEventListener("mouseleave", hideTip);
      t.addEventListener("focus", function () { showTip(en, t); });
      t.addEventListener("blur", hideTip);
      track.appendChild(t);
      en.tick = t;
      /* the same entry, as a label of the ruler */
      var l = document.createElement("a");
      l.className = "rl rl" + en.lvl;
      l.href = "#" + en.id;
      l.innerHTML = '<span class="rl-num">' + escapeHtml(en.num) + '</span><span class="rl-ttl">' + escapeHtml(en.title) + "</span>";
      l.addEventListener("mouseenter", function () { t.classList.add("hot"); });
      l.addEventListener("mouseleave", function () { t.classList.remove("hot"); });
      ruler.appendChild(l);
      en.label = l;
    });
    function showTip(en, t) {
      if (isOpen()) return;
      tip.innerHTML = (en.num ? '<span class="tn">' + en.num + "</span>" : "") + escapeHtml(en.title);
      var r = t.getBoundingClientRect();
      tip.style.top = (r.top + r.height / 2) + "px";
      tip.classList.add("show");
    }
    function hideTip() { tip.classList.remove("show"); }

    /* ---------------------------------------------- measured once, cached */
    var maxScroll = 1;
    function measure() {
      maxScroll = Math.max(root.scrollHeight - innerHeight, 1);
      entries.forEach(function (en) {
        en.top = en.h.getBoundingClientRect().top + scrollY;
        en.tick.style.top = (100 * Math.min(1, Math.max(0, (en.top - 40) / maxScroll))) + "%";
      });
      spy(true);
      layoutRuler();
    }

    /* ------------------------------------------------------------ spy */
    var current = null, lastP = -1;
    function spy(force) {
      var y = scrollY, p = Math.min(1, Math.max(0, y / maxScroll));
      if (force || Math.abs(p - lastP) > 0.0005) {
        fill.style.transform = (narrow.matches ? "scaleX(" : "scaleY(") + p + ")";
        lastP = p;
      }
      var at = y + innerHeight * 0.3, cur = null;
      for (var i = 0; i < entries.length; i++) { if (entries[i].top <= at) cur = entries[i]; else break; }
      if (cur === current && !force) return;
      var prevParent = current && current.parent;
      current = cur;
      if (cur) markSeen(cur.parent);
      entries.forEach(function (en, i) {
        var read = cur && entries.indexOf(cur) >= i;
        var on = !!cur && (en === cur || en === cur.parent);
        en.tick.classList.toggle("read", !!read);
        en.tick.classList.toggle("cur", on);
        en.label.classList.toggle("cur", on);
        en.li.classList.toggle("cur", on);
      });
      if ((cur && cur.parent) !== prevParent) layoutRuler();
      if (isOpen() && narrow.matches) revealCurrent();
    }
    var tk = false;
    addEventListener("scroll", function () {
      if (!tk) { tk = true; requestAnimationFrame(function () { tk = false; spy(false); }); }
    }, { passive: true });

    /* ===================================== table of contents on the ruler
       Each title sits at the height of its tick; titles that would collide
       are pushed apart and a leader joins tick and title. When everything
       does not fit, only the subsections of the current section are shown. */
    function isOpen() { return root.classList.contains("toc-open"); }
    function layoutRuler() {
      if (!isOpen() || narrow.matches) return;
      var tr = track.getBoundingClientRect();
      var head = $(".toc-top", panel).getBoundingClientRect();
      var minTop = head.bottom + 10, maxBot = innerHeight - 18, gap = 3;
      var tickY = entries.map(function (en) {
        return tr.top + tr.height * parseFloat(en.tick.style.top) / 100;
      });
      function place(show) {
        entries.forEach(function (en, i) { en.label.style.display = show[i] ? "" : "none"; });
        var idx = [], h = [];
        entries.forEach(function (en, i) { if (show[i]) { idx.push(i); h.push(en.label.offsetHeight); } });
        var total = h.reduce(function (a, b) { return a + b + gap; }, 0);
        if (total > maxBot - minTop) return null;
        var pos = idx.map(function (i, k) { return tickY[i] - parseFloat(getComputedStyle(entries[i].label).lineHeight) / 2; });
        for (var k = 0; k < pos.length; k++) pos[k] = Math.max(pos[k], k ? pos[k - 1] + h[k - 1] + gap : minTop);
        if (pos.length && pos[pos.length - 1] + h[h.length - 1] > maxBot) {
          pos[pos.length - 1] = maxBot - h[h.length - 1];
          for (k = pos.length - 2; k >= 0; k--) pos[k] = Math.min(pos[k], pos[k + 1] - gap - h[k]);
        }
        return { idx: idx, pos: pos };
      }
      var cp = current && current.parent;
      var res = place(entries.map(function (en) { return en.lvl === 1 || en.parent === cp; })) ||
                place(entries.map(function (en) { return en.lvl === 1; }));
      if (!res) return;
      /* the panel may still be sliding in: use its resting place, not its current one */
      var pr = { top: 0 }, sw = $("#spine").offsetWidth;
      var d = "", dcur = "";
      res.idx.forEach(function (i, k) {
        var en = entries[i];
        en.label.style.top = (res.pos[k] - pr.top) + "px";
        var ly = res.pos[k] + parseFloat(getComputedStyle(en.label).lineHeight) / 2 - pr.top;
        var ty = tickY[i] - pr.top;
        var x0 = sw / 2 + (en.lvl === 1 ? 12 : 6), x1 = sw + 4, x2 = sw + 13, x3 = sw + (en.lvl === 1 ? 20 : 34);
        var seg = "M" + x0 + " " + ty + "H" + x1 + "L" + x2 + " " + ly + "H" + x3;
        if (en.label.classList.contains("cur")) dcur += seg; else d += seg;
      });
      lines.setAttribute("viewBox", "0 0 " + (sw + 40) + " " + innerHeight);
      lines.innerHTML = '<path class="ld" d="' + d + '"/><path class="ld cur" d="' + dcur + '"/>';
    }

    function setOpen(v, focus) {
      root.classList.toggle("toc-open", v);
      if (!narrow.matches) store("hdr-toc-open", v ? "1" : "0");
      panel.setAttribute("aria-hidden", v ? "false" : "true");
      btnToc.setAttribute("aria-expanded", v ? "true" : "false");
      $$("a, button", panel).forEach(function (e) { if (v) e.removeAttribute("tabindex"); else e.setAttribute("tabindex", "-1"); });
      hideTip();
      /* the page moves sideways: on wide screens by a transform (no reflow), otherwise its
         padding changes once; positions are measured again after the move */
      setTimeout(measure, wideOpen.matches ? 340 : 30);
      if (v) {
        layoutRuler();
        if (narrow.matches) revealCurrent();
        if (focus) { var c = narrow.matches ? $(".cur > .trow a, .t2.cur a", panel) : $(".rl.cur", ruler); if (c) c.focus({ preventScroll: true }); }
      }
    }
    btnToc.addEventListener("click", function () { setOpen(!isOpen(), true); });
    $("#btn-toc-close").addEventListener("click", function () { setOpen(false); btnToc.focus(); });
    $("#scrim").addEventListener("click", function () { setOpen(false); });
    panel.addEventListener("click", function (e) {
      var f = e.target.closest(".tfold");
      if (f) {
        var li = f.closest(".t1"), u = !li.classList.contains("unfold");
        li.classList.toggle("unfold", u); li.dataset.user = "1";
        f.setAttribute("aria-expanded", u ? "true" : "false");
        return;
      }
      if (e.target.closest("a") && narrow.matches) setTimeout(function () { setOpen(false); }, 60);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { hidePop(true); if (isOpen()) { setOpen(false); btnToc.focus(); } }
      if ((e.key === "s" || e.key === "S") && !e.metaKey && !e.ctrlKey && !e.altKey &&
          !/input|textarea|select/i.test(e.target.tagName || "")) setOpen(!isOpen(), false);
    });
    /* narrow screens: the folding list */
    function revealCurrent() {
      var li = $(".t1.cur", panel);
      if (li && !li.classList.contains("unfold")) {
        $$(".t1.unfold", panel).forEach(function (o) { if (!o.dataset.user) o.classList.remove("unfold"); });
        li.classList.add("unfold");
      }
    }
    panel.setAttribute("aria-hidden", isOpen() ? "false" : "true");
    btnToc.setAttribute("aria-expanded", isOpen() ? "true" : "false");
    if (!isOpen()) $$("a, button", panel).forEach(function (e) { e.setAttribute("tabindex", "-1"); });

    var rt;
    function later() { clearTimeout(rt); rt = setTimeout(measure, 150); }
    addEventListener("resize", later);
    addEventListener("load", later);
    document.addEventListener("mathjax-done", later);
    if (document.fonts) document.fonts.ready.then(later);
    measure();

    /* ====================================== other chapters, top of page */
    var btnChap = $("#btn-chap"), menu = $("#chap-menu"), btnTop = $("#btn-top");
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function setMenu(v) {
      menu.hidden = !v;
      btnChap.setAttribute("aria-expanded", v ? "true" : "false");
      if (v) { var a = $("a[aria-current]", menu) || $("li a", menu); if (a) a.focus({ preventScroll: true }); }
    }
    btnChap.addEventListener("click", function (e) { e.stopPropagation(); setMenu(menu.hidden); });
    document.addEventListener("click", function (e) { if (!menu.hidden && !e.target.closest("#chap-menu")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (/input|textarea|select/i.test(e.target.tagName || "") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape" && !menu.hidden) { setMenu(false); btnChap.focus(); return; }
      var links = $$("li a", menu), i = links.indexOf(document.activeElement);
      if (!menu.hidden && (e.key === "ArrowDown" || e.key === "ArrowUp") && i >= 0) {
        e.preventDefault();
        (links[i + (e.key === "ArrowDown" ? 1 : -1)] || links[i]).focus();
        return;
      }
      if (e.key === "[" || e.key === "]") {
        var cur = links.findIndex(function (a) { return a.hasAttribute("aria-current"); });
        var to = links[cur + (e.key === "]" ? 1 : -1)];
        if (to) location.href = to.href;
      }
    });
    var teleportTo = null;          // set by the hero below, when he is on the spine
    btnTop.addEventListener("click", function () {
      if (teleportTo) teleportTo(0); else scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });

    /* ===================================================== the hero
       A pixel scholar stands where the red stroke ends. He walks as the page
       scrolls; grab him and drag him anywhere in the chapter. Dropped near a
       section mark, he hops onto it. */
    var hc = $("#spine-hero");
    if (hc && window.Sprites) (function () {
      var hx = hc.getContext("2d");
      hx.imageSmoothingEnabled = false;
      var H = { dir: "down", step: 0, moving: 0, drag: false, land: 0, hop: 0, dust: [], lastY: scrollY };
      var th = track.clientHeight, raf = 0, last = 0;
      function place() {
        var p = Math.min(1, Math.max(0, scrollY / maxScroll));
        hc.style.transform = "translateY(" + (p * th).toFixed(1) + "px)";
      }
      function puff(n, spread) {
        for (var i = 0; i < n; i++) H.dust.push({ x: 11 + (Math.random() - 0.5) * spread, y: 26 - Math.random(), vx: (Math.random() - 0.5) * 0.5,
                                                 vy: -0.08 - Math.random() * 0.25, life: 0.35 + Math.random() * 0.35 });
      }
      function draw() {
        hx.clearRect(0, 0, 22, 30);
        H.dust.forEach(function (d) {
          hx.fillStyle = "rgba(160,148,124," + Math.min(1, d.life * 2.4).toFixed(2) + ")";
          hx.fillRect(Math.round(d.x), Math.round(d.y), 1, 1);
        });
        if (H.tp) { drawTeleport(); return; }
        var hop = H.hop > 0 ? Math.round(Math.sin(H.hop * Math.PI) * 5) : 0;
        hx.fillStyle = "rgba(0,0,0,.16)";
        hx.fillRect(hop > 2 ? 8 : 7, 26, hop > 2 ? 6 : 8, 1);
        /* walking: the cycle in the direction of travel; at rest: facing us */
        var walking = H.moving > 0;
        Sprites.draw(hx, walking && H.dir === "up" ? "up" : "down", walking ? Math.floor(H.step / 4) % 4 : 0, 11, 26 + (H.land > 0 ? 1 : 0) - hop);
      }
      /* teleport: he thins into a column of light, the page jumps, he comes back */
      var OUT = 0.3, IN = 0.36, STEPS = [1, 0.78, 0.55, 0.32, 0.14, 0];
      function drawTeleport() {
        var tp = H.tp, k = tp.phase === "out" ? tp.t / OUT : 1 - tp.t / IN;      // 0 = whole, 1 = gone
        k = Math.min(1, Math.max(0, k));
        var sx = STEPS[Math.min(STEPS.length - 1, Math.floor(k * STEPS.length))], sy = 1 + k * 0.7;
        var beam = Math.sin(Math.min(1, k * 1.4) * Math.PI / 2);
        hx.fillStyle = "rgba(255,217,138," + (0.55 * beam).toFixed(2) + ")";
        hx.fillRect(9, 0, 4, 27);
        hx.fillStyle = "rgba(255,255,255," + (0.8 * beam).toFixed(2) + ")";
        hx.fillRect(10, 0, 2, 27);
        if (sx > 0) {
          var im = Sprites.render(Sprites.S.down[0]), w = Math.max(1, Math.round(im.width * sx)), h = Math.round(im.height * sy);
          hx.drawImage(im, 11 - Math.round(w / 2), 26 - h, w, h);
        }
        tp.sparks.forEach(function (p) {
          hx.fillStyle = p.c; hx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
        });
      }
      function sparks(n) {
        var out = [];
        for (var i = 0; i < n; i++) out.push({ x: 11 + (Math.random() - 0.5) * 14, y: 8 + Math.random() * 18, vy: -0.2 - Math.random() * 0.5,
                                         c: Math.random() < 0.5 ? "#ffd98a" : "#ffffff" });
        return out;
      }
      function teleport(toY) {
        if (reduce) { root.style.scrollBehavior = "auto"; scrollTo(0, toY); root.style.scrollBehavior = ""; return; }
        H.tp = { phase: "out", t: 0, toY: toY, sparks: sparks(10) };
        H.moving = 0; H.dir = "down";
        kick();
      }
      teleportTo = teleport;
      function stepTeleport(dt) {
        var tp = H.tp;
        tp.t += dt;
        tp.sparks.forEach(function (p) { p.y += p.vy; if (p.y < 0) p.y += 26; });
        if (tp.phase === "out" && tp.t >= OUT) {
          root.style.scrollBehavior = "auto";
          scrollTo(0, tp.toY);
          root.style.scrollBehavior = "";
          H.lastY = scrollY;
          place();
          tp.phase = "in"; tp.t = 0; tp.sparks = sparks(12);
        } else if (tp.phase === "in" && tp.t >= IN) {
          H.tp = null; H.land = 0.12; puff(4, 8);
        }
      }
      /* links to a place of this page: he goes by teleport */
      document.addEventListener("click", function (e) {
        if (narrow.matches || reduce || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var a = e.target.closest && e.target.closest('a[href^="#"]');
        if (!a || a.classList.contains("skip-link")) return;
        var id = decodeURIComponent(a.getAttribute("href").slice(1));
        var target = id === "top" ? null : document.getElementById(id);
        if (id !== "top" && !target) return;
        e.preventDefault();
        var y = target ? target.getBoundingClientRect().top + scrollY - 28 : 0;
        if (history.pushState) history.pushState(null, "", "#" + id);
        teleport(Math.min(maxScroll, Math.max(0, y)));
      }, true);
      function tick(now) {
        raf = 0;
        var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
        if (H.tp) stepTeleport(dt);
        H.moving -= dt; H.land -= dt; if (H.hop > 0) H.hop -= dt * 2.6;
        H.dust = H.dust.filter(function (d) { d.x += d.vx; d.y += d.vy; d.life -= dt; return d.life > 0; });
        draw();
        if (H.tp || H.moving > 0 || H.land > 0 || H.hop > 0 || H.dust.length || H.drag) kick(); else last = 0;
      }
      function kick() { if (!raf) raf = requestAnimationFrame(tick); }
      addEventListener("scroll", function () {
        var dy = scrollY - H.lastY; H.lastY = scrollY;
        if (dy && !H.drag && !H.tp) {
          H.dir = dy > 0 ? "down" : "up";
          H.step += Math.min(5, Math.abs(dy) / 18);
          H.moving = 0.22;
          if (Math.abs(dy) > 160 && !reduce) puff(2, 6);
        }
        place(); kick();
        btnTop.classList.toggle("on", scrollY > innerHeight * 0.8);
      }, { passive: true });
      addEventListener("resize", function () { th = track.clientHeight; place(); });
      document.addEventListener("mathjax-done", function () { setTimeout(function () { th = track.clientHeight; place(); }, 200); });

      var r0, off;
      function sectionAt(y) {
        var at = y + innerHeight * 0.3, cur = null;
        for (var i = 0; i < entries.length; i++) { if (entries[i].top <= at) cur = entries[i]; else break; }
        return cur;
      }
      hc.addEventListener("pointerdown", function (e) {
        e.preventDefault();
        hc.setPointerCapture(e.pointerId);
        H.drag = true; H.hop = reduce ? 0 : 0.5; hc.classList.add("drag"); root.classList.add("hero-drag");
        root.style.scrollBehavior = "auto";
        r0 = track.getBoundingClientRect();
        off = e.clientY - (r0.top + (scrollY / maxScroll) * r0.height);
        kick();
      });
      hc.addEventListener("pointermove", function (e) {
        if (!H.drag) return;
        var p = Math.min(1, Math.max(0, (e.clientY - off - r0.top) / r0.height));
        /* he walks as far as he is dragged, in that direction */
        var dpx = e.clientY - (H.py == null ? e.clientY : H.py);
        H.py = e.clientY;
        if (dpx) {
          H.dir = dpx > 0 ? "down" : "up";
          H.step += Math.min(4, Math.abs(dpx) / 3);
          H.moving = 0.12;
          if (Math.abs(dpx) > 14 && !reduce) puff(1, 6);
          kick();
        }
        scrollTo(0, p * maxScroll);
        var en = sectionAt(p * maxScroll);
        if (en) {
          tip.innerHTML = (en.num ? '<span class="tn">' + en.num + "</span>" : "") + escapeHtml(en.title);
          tip.style.top = (r0.top + p * r0.height) + "px";
          tip.style.left = "calc(var(--spine) + 22px)";
          tip.classList.add("show");
        }
      });
      function drop() {
        if (!H.drag) return;
        H.drag = false; H.py = null; hc.classList.remove("drag"); root.classList.remove("hero-drag");
        H.dir = "down"; H.moving = 0; H.step = 0;          // dropped: he turns to face us
        root.style.scrollBehavior = "";
        tip.style.left = "";
        setTimeout(hideTip, 500);
        /* a section mark close by: hop onto it */
        var py = (scrollY / maxScroll) * r0.height, best = null, bd = 12;
        entries.forEach(function (en) {
          var ty = parseFloat(en.tick.style.top) / 100 * r0.height, d = Math.abs(ty - py);
          if (d < bd) { bd = d; best = en; }
        });
        if (best) { H.hop = reduce ? 0 : 1; scrollTo({ top: Math.max(0, best.top - 28), behavior: reduce ? "auto" : "smooth" }); }
        else { H.land = 0.12; }
        if (!reduce) puff(7, 10);
        kick();
      }
      hc.addEventListener("pointerup", drop);
      hc.addEventListener("pointercancel", drop);
      /* he drops in when the page is ready */
      place();
      H.hop = reduce ? 0 : 1; kick();
    })();

    /* ----------------------------- footnotes on narrow screens: tap to open */
    document.addEventListener("click", function (e) {
      var b = e.target.closest(".fnref");
      if (!b) return;
      var n = document.getElementById("sn" + b.dataset.sn);
      if (n) n.classList.toggle("open");
    });

    /* ===================================================== the card */
    var pop = $("#pop"), refs = {};
    try { refs = JSON.parse($("#refdata").textContent); } catch (e) {}
    var hoverable = matchMedia("(hover: hover)").matches;
    var owner = null, hideT = null, showT = null;
    function place(anchor) {
      var r = anchor.getBoundingClientRect();
      pop.style.left = "0px"; pop.style.top = "0px";
      var w = pop.offsetWidth, h = pop.offsetHeight;
      var x = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), root.clientWidth - w - 12);
      var below = r.bottom + 10 + h < innerHeight || r.top < h + 20;
      pop.style.left = (x + scrollX) + "px";
      pop.style.top = ((below ? r.bottom + 8 : r.top - h - 8) + scrollY) + "px";
    }
    function showPop(anchor, html, cls) {
      clearTimeout(hideT);
      if (owner && owner !== anchor) owner.removeAttribute("aria-expanded");
      owner = anchor;
      pop.className = "pop" + (cls ? " " + cls : "");
      pop.innerHTML = html;
      pop.hidden = false;
      anchor.setAttribute("aria-expanded", "true");
      place(anchor);
    }
    function hidePop(now) {
      clearTimeout(showT); clearTimeout(hideT);
      var go = function () { pop.hidden = true; if (owner) owner.removeAttribute("aria-expanded"); owner = null; };
      if (now === true) go(); else hideT = setTimeout(go, 260);
    }
    pop.addEventListener("mouseenter", function () { clearTimeout(hideT); });
    pop.addEventListener("mouseleave", hidePop);
    function refCard(k) {
      var r = refs[k];
      if (!r) return null;
      return '<p class="pop-ref">' + r.html + '</p><div class="pop-acts">' +
        (r.link ? '<a href="' + r.link + '" target="_blank" rel="noopener">Lire en ligne</a>' : "") +
        '<a href="#ref-' + k + '" data-close>Voir dans les références</a></div>';
    }
    /* a target in another page: its html comes from assets/js/xref-index.js,
       loaded at the first such hover; MathJax sets it once it is in the card */
    var xiP = null;
    function loadXref() {
      if (window.__xrefIndex) return Promise.resolve(window.__xrefIndex);
      if (xiP) return xiP;
      xiP = new Promise(function (ok) {
        var sc = document.createElement("script");
        sc.src = "assets/js/xref-index.js"; sc.async = true;
        sc.onload = function () { ok(window.__xrefIndex || {}); };
        sc.onerror = function () { ok({}); };
        document.head.appendChild(sc);
      });
      return xiP;
    }
    function otherPage(a) {
      var h = a.getAttribute("href") || "";
      return /^[^#]+\.html#./.test(h) ? h : null;
    }
    function showOther(a) {
      var key = otherPage(a);
      loadXref().then(function (xi) {
        var h = xi[key];
        if (!h || !(a.matches(":hover") || a === document.activeElement)) return;
        var vol = /^v2-/.test(key) ? "II" : "I";
        showPop(a, h + '<div class="pop-acts"><a href="' + key + '">Lire dans le volume ' + vol + "</a></div>", "preview other");
        if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([pop]).then(function () { if (owner === a) place(a); });
      });
    }
    function previewCard(a) {
      var id = decodeURIComponent((a.getAttribute("href") || "").slice(1));
      var t = id && document.getElementById(id);
      if (!t) return null;
      var c;
      if (/^H[23]$/.test(t.tagName)) {
        c = document.createElement("div");
        c.className = "pop-sec";
        c.innerHTML = t.innerHTML;
        var an = c.querySelector(".heading-anchor"); if (an) an.remove();
        var p = t.nextElementSibling;
        while (p && p.tagName !== "P") p = p.nextElementSibling;
        return c.outerHTML + (p ? p.outerHTML : "");
      }
      c = t.cloneNode(true);
      c.removeAttribute("id");
      $$("[id]", c).forEach(function (e) { e.removeAttribute("id"); });
      $$(".js-plotly-plot, .figprov", c).forEach(function (e) { e.remove(); });
      return c.outerHTML;
    }
    function cardFor(a) {
      if (a.matches(".citeref, .mcite")) { var h = refCard(a.dataset.k); return h && [h, "cite"]; }
      if (a.matches("a.xref")) {
        if (otherPage(a)) { showOther(a); return null; }
        var p = previewCard(a); return p && [p, "preview"];
      }
      return null;
    }
    var SEL = "a.citeref, a.mcite, a.xref";
    if (hoverable) {
      document.addEventListener("mouseover", function (e) {
        var a = e.target.closest(SEL);
        if (!a || a === owner) return;
        clearTimeout(showT); clearTimeout(hideT);
        showT = setTimeout(function () { var c = cardFor(a); if (c) showPop(a, c[0], c[1]); }, owner ? 60 : 220);
      });
      document.addEventListener("mouseout", function (e) {
        var a = e.target.closest(SEL);
        if (a && !a.contains(e.relatedTarget)) { clearTimeout(showT); hidePop(); }
      });
    }
    document.addEventListener("focusin", function (e) {
      var a = e.target.closest(SEL);
      if (a && e.target.matches(":focus-visible")) { var c = cardFor(a); if (c) showPop(a, c[0], c[1]); }
    });
    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-close]")) { hidePop(true); return; }
      var a = e.target.closest("a.citeref, a.mcite");
      if (a && !hoverable && owner !== a) {
        var c = cardFor(a);
        if (c) { e.preventDefault(); showPop(a, c[0], c[1]); return; }
      }
      if (!e.target.closest("#pop")) hidePop(true);
    });

    /* ========================================== interactive figures */
    var figs = $$(".figlive[data-plotly]");
    if (!figs.length) return;
    var styles = {};
    try { styles = JSON.parse($("#figstyles").textContent); } catch (e) {}
    var plotlyP = null, live = [];
    function loadPlotly() {
      if (plotlyP) return plotlyP;
      plotlyP = new Promise(function (ok, ko) {
        var s = document.createElement("script");
        s.src = "https://cdn.jsdelivr.net/npm/plotly.js-dist-min@2.35.2/plotly.min.js";
        s.integrity = "sha384-cCVCZkAjYNxaYKbM8lsArLznDF/SvMFr1jcZrvOpSTCa0W40ZAdLzHCEulnUa5i7";
        s.crossOrigin = "anonymous";
        s.onload = function () { window.Plotly ? ok() : ko(new Error("Plotly absent")); };
        s.onerror = function () { plotlyP = null; ko(new Error("Plotly n’a pas pu être téléchargé depuis cdn.jsdelivr.net")); };
        document.head.appendChild(s);
      });
      return plotlyP;
    }
    function loadOne(src, key) {
      var have = function () { return (window.__figdata || {})[key]; };
      if (have()) return Promise.resolve(have());
      return new Promise(function (ok, ko) {
        var s = document.createElement("script");
        s.src = src;
        s.onload = function () { have() ? ok(have()) : ko(new Error("données absentes de " + src)); };
        s.onerror = function () { ko(new Error("fichier " + src + " introuvable")); };
        document.head.appendChild(s);
      });
    }
    function loadData(fig) {           /* one figure, one or several panels */
      var srcs = fig.dataset.plotly.split(" "), keys = (fig.dataset.keys || fig.dataset.exp).split(" ");
      return Promise.all(srcs.map(function (src, i) { return loadOne(src, keys[i]); }));
    }
    function hex(c) {
      c = c.trim();
      if (c[0] !== "#") return [0, 0, 0];
      if (c.length === 4) c = "#" + c[1] + c[1] + c[2] + c[2] + c[3] + c[3];
      return [1, 3, 5].map(function (i) { return parseInt(c.slice(i, i + 2), 16); });
    }
    function mix(a, b, t) {
      var x = hex(a), y = hex(b);
      return "rgb(" + x.map(function (v, i) { return Math.round(v * t + y[i] * (1 - t)); }).join(",") + ")";
    }
    function palette() {
      var s = getComputedStyle(root), v = function (n) { return s.getPropertyValue(n).trim(); };
      var ink = v("--ink"), paper = v("--paper");
      return { ink: ink, ink2: v("--ink-2"), ink3: v("--ink-3"), paper: paper, rule: v("--rule-2"),
               red: v("--c-definition"), blue: v("--c-theorem"), ocre: v("--c-property"),
               green: v("--c-contributions"), gray: mix(ink, paper, 0.34) };
    }
    var FONT = "Baskervville, Baskerville, Georgia, serif";
    /* log axes: 1-2-5 per decade over a short span, powers of ten over a long one,
       French decimal comma, so that no minor digits crowd the axis */
    function logTicks(ax, key, data) {
      var letter = key[0], id = letter + (key.slice(5) || "");
      var lo = Infinity, hi = 0;
      data.forEach(function (t) {
        if ((t[letter + "axis"] || letter) !== id) return;
        (t[letter] || []).forEach(function (v) { if (v > 0) { lo = Math.min(lo, v); hi = Math.max(hi, v); } });
      });
      if (!(hi > 0) || lo === Infinity) return;
      var d0 = Math.floor(Math.log10(lo)), d1 = Math.ceil(Math.log10(hi)), vals = [], txt = [];
      var steps = d1 - d0 <= 3 ? [1, 2, 5] : [1];
      var every = Math.max(1, Math.ceil((d1 - d0) / 6));
      for (var d = d0; d <= d1; d++) if (steps.length > 1 || d % every === 0) steps.forEach(function (m) {
        var v = m * Math.pow(10, d);
        if (v < lo / 1.5 || v > hi * 1.5) return;
        vals.push(v);
        txt.push(d1 - d0 <= 3 ? String(+v.toPrecision(3)).replace(".", ",") : (d === 0 ? "1" : "10<sup>" + String(d).replace("-", "−") + "</sup>"));
      });
      if (vals.length >= 2) { ax.tickmode = "array"; ax.tickvals = vals; ax.ticktext = txt; delete ax.dtick; }
    }
    function restyle(spec, exp, width) {
      var P = palette(), L = JSON.parse(JSON.stringify(spec.layout));
      var map = (styles.figures || {})[exp] || {}, roles = styles.roles || {}, fb = styles.fallback || {};
      var k = width < 400 ? 1 : 1.15;
      delete L.template; delete L.width;
      L.autosize = true;
      L.paper_bgcolor = L.plot_bgcolor = "rgba(0,0,0,0)";
      /* drag to zoom (double-click goes back), except where the figure is 3-D;
         on touch screens the finger scrolls the page */
      if (L.dragmode !== "orbit" && L.dragmode !== "turntable") L.dragmode = matchMedia("(hover: none)").matches ? false : "zoom";
      L.modebar = { bgcolor: "rgba(0,0,0,0)", color: P.ink3 || "#7b756c", activecolor: P.red || "#b3261e", orientation: "h" };
      L.separators = ",\u202f";
      L.font = { family: FONT, size: 13 * k, color: P.ink };
      L.hoverlabel = { bgcolor: P.paper, bordercolor: P.rule, font: { family: FONT, size: 13, color: P.ink } };
      Object.keys(L).forEach(function (key) {
        if (!/^[xy]axis\d*$/.test(key) || !L[key]) return;
        var ax = L[key];
        ax.showgrid = false; ax.zeroline = false; ax.showline = true; ax.mirror = false;
        ax.linecolor = P.ink; ax.linewidth = 0.8;
        ax.ticks = "outside"; ax.ticklen = 4; ax.tickwidth = 0.8; ax.tickcolor = P.ink;
        ax.tickfont = { family: FONT, size: 14 * k, color: P.ink };
        if (ax.type === "log" && !ax.tickvals) logTicks(ax, key, spec.data);
        ax.automargin = true;
        if (ax.title) ax.title.standoff = 10;
        if (ax.title) {
          if (typeof ax.title === "string") ax.title = { text: ax.title };
          ax.title.font = { family: FONT, size: 14 * k, color: P.ink };
        }
      });
      (L.annotations || []).forEach(function (a) {
        a.font = { family: FONT, size: 14 * k, color: P.ink2 };
        if (a.text && !/^<i>/.test(a.text)) a.text = "<i>" + a.text + "</i>";
      });
      L.legend = Object.assign({}, L.legend, { orientation: "h", x: 0.5, xanchor: "center", y: 0, yanchor: "bottom", yref: "container",
        bgcolor: "rgba(0,0,0,0)", borderwidth: 0, font: { family: FONT, size: 13 * k, color: P.ink } });
      L.margin = Object.assign({ l: 56, r: 12 }, L.margin, { t: 34, b: 104 });
      var seen = {};
      var data = spec.data.map(function (t0) {
        var t = JSON.parse(JSON.stringify(t0));
        var name = t.name || "", ax = t.xaxis || "x";
        var col = ((t.line || {}).color || (t.marker || {}).color || "") + "";
        var rn = map[name + "@" + ax] || map[name] || fb[col.toLowerCase()];
        var r = rn && roles[rn];
        if (t.showlegend !== false && name) {          /* one legend entry per name */
          if (seen[name]) t.showlegend = false; else seen[name] = 1;
        }
        if (!r) return t;
        if (r.color) {
          t.line = Object.assign({}, t.line, { color: P[r.color], width: r.width, dash: r.dash || "solid" });
          if (t.marker) t.marker = Object.assign({}, t.marker, { color: P[r.color] });
        }
        if (r.marker) t.marker = Object.assign({}, t.marker, { color: P[r.marker], size: 8, line: { width: 0 } });
        if (t.fillcolor) t.fillcolor = mix(r.color ? P[r.color] : P.ink, P.paper, 0.14);
        return t;
      });
      return { data: data, layout: L };
    }
    function render(en) {
      var w = en.box.clientWidth || 600;
      var s = restyle(en.spec, en.exp, w);
      /* more room per row than the authored figure: axis titles and panel titles must not meet */
      var rows = {};
      Object.keys(en.spec.layout).forEach(function (key) {
        var ax = en.spec.layout[key];
        if (/^yaxis\d*$/.test(key) && ax && ax.domain) rows[ax.domain.join(",")] = 1;
      });
      var h = Math.round(w / en.ratio) + 104 + 46 * (Object.keys(rows).length - 1);
      if (w < 560) h = Math.max(h, Math.round(innerHeight * 0.55));
      s.layout.height = Math.max(300, Math.min(820, h));
      return Plotly.react(en.box, s.data, s.layout, { displaylogo: false, responsive: true, scrollZoom: false,
        modeBarButtonsToRemove: ["select2d", "lasso2d", "toImage"], displayModeBar: "hover",
        staticPlot: false });
    }
    function setMode(fig, mode) {
      fig.classList.toggle("print", mode === "print");
      var tools = fig.parentNode.querySelector(".figmodes");
      if (tools) $$("button", tools).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.mode === mode ? "true" : "false"); });
      later();
    }
    function start(fig) {
      if (fig.dataset.started) return;
      fig.dataset.started = "1";
      fig.classList.add("loading");
      Promise.all([loadPlotly(), loadData(fig)]).then(function (res) {
        var wrap = document.createElement("div");
        wrap.className = "plotpanels";
        fig.appendChild(wrap);
        /* every frame first, then the plots: each takes the width of its own cell */
        var ens = res[1].map(function (spec0) {
          var spec = JSON.parse(JSON.stringify(spec0));
          var box = document.createElement("div");
          box.className = "plotbox";
          wrap.appendChild(box);
          var en = { fig: fig, box: box, spec: spec, exp: fig.dataset.exp,
                     ratio: (spec.layout.width || 800) / (spec.layout.height || 500) };
          live.push(en);
          return en;
        });
        return Promise.all(ens.map(render)).then(function () { fig.classList.remove("loading"); fig.classList.add("ready"); later(); });
      }).catch(function (err) {
        fig.classList.remove("loading");
        fig.classList.add("print", "failed");
        delete fig.dataset.started;
        var note = fig.parentNode.querySelector(".figfail") || document.createElement("p");
        note.className = "figfail";
        note.textContent = "La version interactive n’a pas pu être chargée (" + (err && err.message || err) + "). La figure imprimée est affichée.";
        fig.parentNode.insertBefore(note, fig.nextSibling);
        if (window.console) console.error("figure interactive", fig.dataset.exp, err);
      });
    }
    $$(".figmodes button").forEach(function (b) {
      b.addEventListener("click", function () {
        var fig = b.closest("figure").querySelector(".figlive");
        setMode(fig, b.dataset.mode);
        if (b.dataset.mode === "live") start(fig);
      });
    });
    /* the printed figure by default; the interactive one is loaded on demand */
    new MutationObserver(function () { live.forEach(render); })
      .observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    var rr;
    addEventListener("resize", function () { clearTimeout(rr); rr = setTimeout(function () { live.forEach(render); }, 200); });
  });
})();
