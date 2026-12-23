/* The right-hand panel of the dissertation pages: table of notations and
   acronyms, and the search through both volumes. Also served alone as
   assets/panel.html, which the experiments docs show in a frame. */
(function () {
  "use strict";
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function escapeHtml(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var narrow = matchMedia("(max-width: 860px)");
  var EMBED = root.classList.contains("embed");
  var BASE = "";
  /* ==================================== the side panel on the right:
     the table of notations and acronyms, and the search through both volumes.
     The notations come from a <template> (no MathJax cost until opened); the
     search index is a script loaded the first time the search is opened. */
  (function () {
    var panel = $("#aux-panel"); if (!panel) return;
    var q = $("#aux-q"), count = $("#aux-count"), boxS = $("#aux-search"), boxN = $("#aux-nota");
    var dummy = document.createElement("button");
    var bS = $("#btn-search") || dummy, bN = $("#btn-nota") || dummy, mode = null, notaReady = false, index = null, loading = false;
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
    /* MathJax may still be loading when the panel opens: wait for it */
    function whenMath(f) {
      if (window.MathJax && MathJax.typesetPromise && MathJax.startup && MathJax.startup.promise) { MathJax.startup.promise.then(f); return; }
      var done = false, go = function () { if (!done && window.MathJax && MathJax.typesetPromise) { done = true; f(); } };
      document.addEventListener("mathjax-done", go);
      var iv = setInterval(function () { go(); if (done) clearInterval(iv); }, 300);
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
        whenMath(function () { MathJax.typesetPromise([boxN]).then(function () {
          rows.forEach(function (r) {   /* the symbols as MathJax reads them, for the filter */
            var tex = $$("mjx-container", r.dt).map(function (m) { var a = m.querySelector("mjx-assistive-mml"); return a ? a.textContent : ""; }).join(" ");
            r.key += " " + fold(tex);
          });
        }); });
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
    $("#btn-aux-close").addEventListener("click", function () {
      if (EMBED) { parent.postMessage("hdr-panel-close", "*"); return; }
      setOpen(false); (mode === "nota" ? bN : bS).focus();
    });
    document.addEventListener("keydown", function (e) {
      var typing = /input|textarea|select/i.test(e.target.tagName || "");
      if (e.key === "Escape" && EMBED) { parent.postMessage("hdr-panel-close", "*"); return; }
      if (e.key === "Escape" && isOpen()) { setOpen(false); return; }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "/") { e.preventDefault(); setOpen(true, "search"); }
      else if (e.key === "n" || e.key === "N") { e.preventDefault(); toggle("nota"); }
    });

    /* formulas: hovering a symbol the table explains shows its line of the
       table. MathJax gives such symbols the class "nt nt-NAME" (see build.py);
       one listener for the whole page, the card made at the first hover. */
    var tpl = $("#nota-tpl"), NT = window.__ntidx || {};
    if (tpl && !EMBED && matchMedia("(hover: hover)").matches) {
      var dts = tpl.content.querySelectorAll("dt"), cards = {}, tip = null, hot = null, tShow = 0, tHide = 0;
      function card(row) {
        if (cards[row]) return cards[row];
        var dt = dts[row], c = document.createElement("div");
        c.className = "nt-card";
        c.innerHTML = '<div class="nt-sym">' + dt.innerHTML + '</div><div class="nt-mean">' + (dt.nextElementSibling ? dt.nextElementSibling.innerHTML : "") + "</div>";
        cards[row] = c;
        whenMath(function () { MathJax.typesetPromise([c]).then(function () { if (tip && tip.firstChild === c && hot) placeTip(hot); }); });
        return c;
      }
      function placeTip(n) {
        var r = n.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
        var x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
        var below = r.bottom + h + 10 < innerHeight || r.top < h + 10;
        tip.style.transform = "translate(" + Math.round(x) + "px," + Math.round(below ? r.bottom + 8 : r.top - h - 8) + "px)";
      }
      function showTip(n, row) {
        if (!tip) { tip = document.createElement("div"); tip.className = "nt-tip"; tip.setAttribute("role", "tooltip"); document.body.appendChild(tip); }
        tip.replaceChildren(card(row)); tip.classList.add("show");
        if (hot) hot.classList.remove("nt-hot");
        hot = n; n.classList.add("nt-hot"); placeTip(n);
      }
      function hideTip() { if (tip) tip.classList.remove("show"); if (hot) hot.classList.remove("nt-hot"); hot = null; }
      document.addEventListener("mouseover", function (e) {
        var n = e.target.closest ? e.target.closest(".nt") : null;
        if (n && n.closest(".aux-panel, .nt-tip")) n = null;
        if (n) {   /* the outermost symbol (\SCM, not the \MCov inside it), not an operator around it (\inv) */
          var box = n.closest("mjx-container"), up = n, sym = null;
          while (up && box && box.contains(up)) {
            if (up.classList.contains("nt0")) sym = up;
            up = up.parentElement && up.parentElement.closest(".nt");
          }
          n = sym || n;
        }
        if (n === hot) { clearTimeout(tHide); return; }
        clearTimeout(tShow);
        if (!n) { clearTimeout(tHide); tHide = setTimeout(hideTip, 120); return; }
        var m = /\bnt-([A-Za-z]+)/.exec(n.getAttribute("class") || ""), row = m ? NT[m[1]] : undefined;
        if (row === undefined || !dts[row]) return;
        tShow = setTimeout(function () { clearTimeout(tHide); showTip(n, row); }, hot ? 40 : 260);
      }, { passive: true });
      addEventListener("scroll", function () { if (hot) hideTip(); }, { passive: true });
    }
    var scrim = $("#scrim"); if (scrim) scrim.addEventListener("click", function () { if (isOpen()) setOpen(false); });

    /* embedded (assets/panel.html, shown by the experiments docs in a frame):
       always open, the mode from the hash, results open in a new tab */
    if (EMBED) {
      setOpen(true, /nota/.test(location.hash) ? "nota" : "search");
      addEventListener("hashchange", function () { setMode(/nota/.test(location.hash) ? "nota" : "search"); q.focus(); });
      boxS.addEventListener("click", function (e) { var h = e.target.closest(".sr-hit"); if (h) { e.preventDefault(); open(h.href, "_blank", "noopener"); } });
    }
  })();

})();
