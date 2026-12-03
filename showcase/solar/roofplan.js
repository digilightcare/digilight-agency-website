/* Roof planner (top level). The visitor sets the roof size, places the stair room and water tank where they really
   are, and sees which part of the roof stays clear of winter shadows. Panels are laid out only in that area.
   Geometry, in metres: x = east, y = north, origin at the south-west inner corner of the roof.
   Sun positions: 21 December (longest shadows of the year) at Meerut (29.0° N, 77.7° E), 10 am to 3 pm IST.
   It is a planning sketch: the installer confirms the layout on a roof visit. No libraries, nothing leaves the page. */
(function () {
  "use strict";
  var DL = window.DL, S = window.SITE;
  if (!DL || DL.rank < 2) return;
  var sec = document.getElementById("roofplan"), svg = document.getElementById("rpSvg");
  if (!sec || !svg) return;

  var FT = 0.3048, NS = "http://www.w3.org/2000/svg";
  var P = { w: 1.134, len: 2.278, tilt: 20, base: 1.0, watt: 540 };            /* 540 W panel, portrait, 20° tilt, raised frame: lower edge 1 m up */
  var SETBACK = 0.6, PARAPET = 0.9, LAT = 29.0, NOON = 12.29;                     /* solar noon in IST at 77.7° E */
  var depth = P.len * Math.cos(P.tilt * Math.PI / 180), rise = P.len * Math.sin(P.tilt * Math.PI / 180);
  var st = { L: 30, D: 30, t: 10.5, obs: [
    { id: "mumty", on: true, x: 0.3, y: 0, w: 3.0, d: 3.4, h: 2.7 },          /* stair room, NW corner by default */
    { id: "tank", on: true, x: 0, y: 0, w: 1.3, d: 1.3, h: 2.9 }               /* 1,000 L tank on a stand, NE corner */
  ] };
  var lastFit = null;

  /* ---------- sun ---------- */
  function sun(t) {
    var d = -23.44 * Math.PI / 180, f = LAT * Math.PI / 180, H = 15 * (t - NOON) * Math.PI / 180;
    return { e: -Math.cos(d) * Math.sin(H), n: Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.sin(f) * Math.cos(H), u: Math.sin(d) * Math.sin(f) + Math.cos(d) * Math.cos(f) * Math.cos(H) };
  }
  var TIMES = []; for (var tt = 10; tt <= 15.001; tt += 0.5) TIMES.push(tt);

  /* ---------- geometry ---------- */
  function rect(x, y, w, d) { return [[x, y], [x + w, y], [x + w, y + d], [x, y + d]]; }
  function hull(pts) {
    pts = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    var cr = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }, lo = [], up = [];
    pts.forEach(function (p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
    for (var i = pts.length - 1; i >= 0; i--) { var p = pts[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  function overlap(A, B) {                          /* separating-axis test for two convex polygons */
    var polys = [A, B];
    for (var k = 0; k < 2; k++) {
      var P1 = polys[k];
      for (var i = 0; i < P1.length; i++) {
        var p = P1[i], q = P1[(i + 1) % P1.length], ax = q[1] - p[1], ay = p[0] - q[0];
        var a = proj(A, ax, ay), b = proj(B, ax, ay);
        if (a[1] <= b[0] + 1e-9 || b[1] <= a[0] + 1e-9) return false;
      }
    }
    return true;
    function proj(poly, x, y) { var mn = Infinity, mx = -Infinity; poly.forEach(function (v) { var s = v[0] * x + v[1] * y; if (s < mn) mn = s; if (s > mx) mx = s; }); return [mn, mx]; }
  }
  function shadow(box, h, s) {                      /* shadow of a box of height h on the panel plane, sun vector s */
    if (s.u <= 0.02) return null;
    var dx = -h * s.e / s.u, dy = -h * s.n / s.u, r = rect(box.x, box.y, box.w, box.d);
    return hull(r.concat(r.map(function (p) { return [p[0] + dx, p[1] + dy]; })));
  }
  function blockers() {
    var L = st.L * FT, D = st.D * FT, t = 0.23, list = [];
    [{ x: -t, y: -t, w: L + 2 * t, d: t }, { x: -t, y: D, w: L + 2 * t, d: t }, { x: -t, y: 0, w: t, d: D }, { x: L, y: 0, w: t, d: D }]
      .forEach(function (b) { b.h = PARAPET; list.push(b); });
    st.obs.forEach(function (o) { if (o.on) list.push(o); });
    return list;
  }

  /* ---------- layout ---------- */
  function plan() {
    var L = st.L * FT, D = st.D * FT, bl = blockers();
    var north = 0; TIMES.forEach(function (t) { var s = sun(t); if (s.u > 0.02) north = Math.max(north, -s.n / s.u); });
    var pitch = depth + rise * north + 0.05, gap = 0.02;
    var uw = L - 2 * SETBACK, cols = Math.max(0, Math.floor((uw + gap) / (P.w + gap)));
    var x0 = SETBACK + (uw - (cols * P.w + Math.max(0, cols - 1) * gap)) / 2;
    var shades = [];
    TIMES.forEach(function (t) { var s = sun(t); bl.forEach(function (b) { var sh = shadow(b, Math.max(0, b.h - P.base), s); if (sh) shades.push(sh); }); });
    var cells = [];
    for (var y = SETBACK; y + depth <= D - SETBACK + 1e-6; y += pitch) {
      for (var c = 0; c < cols; c++) {
        var cell = rect(x0 + c * (P.w + gap), y, P.w, depth), state = "ok";
        st.obs.forEach(function (o) { if (o.on && overlap(cell, rect(o.x - 0.3, o.y - 0.3, o.w + 0.6, o.d + 0.6))) state = "blocked"; });
        if (state === "ok" && shades.some(function (sh) { return overlap(cell, sh); })) state = "shade";
        cells.push({ poly: cell, state: state });
      }
    }
    var n = cells.filter(function (c) { return c.state === "ok"; }).length;
    return { cells: cells, panels: n, kw: Math.round(n * P.watt / 100) / 10, pitch: pitch };
  }

  /* ---------- drawing ---------- */
  var VW = 560, VH = 420, PAD = 42, scale = 1;
  function X(x) { return PAD + x * scale; }
  function Y(y) { return VH - PAD - y * scale; }
  function pts(poly) { return poly.map(function (p) { return X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1); }).join(" "); }
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); (parent || svg).appendChild(e); return e; }

  function draw(res) {
    var L = st.L * FT, D = st.D * FT;
    scale = Math.min((VW - 2 * PAD) / L, (VH - 2 * PAD) / D);
    var ox = (VW - 2 * PAD - L * scale) / 2; svg.setAttribute("viewBox", (-ox) + " 0 " + VW + " " + VH);
    while (svg.lastChild) svg.removeChild(svg.lastChild);
    el("rect", { x: X(-0.23), y: Y(D + 0.23), width: (L + 0.46) * scale, height: (D + 0.46) * scale, rx: 4, fill: "#efe2c6" });
    el("rect", { x: X(0), y: Y(D), width: L * scale, height: D * scale, fill: "#e4d8bf" });
    el("rect", { x: X(SETBACK), y: Y(D - SETBACK), width: (L - 2 * SETBACK) * scale, height: (D - 2 * SETBACK) * scale, fill: "none", stroke: "#b9a983", "stroke-dasharray": "5 5" });
    var s = sun(st.t), g = el("g", { "class": "rp-shadows" });
    g.setAttribute("clip-path", "url(#rpClip)"); blockers().forEach(function (b) { var sh = shadow(b, Math.max(0, b.h - P.base), s); if (sh) el("polygon", { points: pts(sh), fill: "#24324a", opacity: ".26" }, g); });
    res.cells.forEach(function (c) {
      if (c.state === "ok") { el("polygon", { points: pts(c.poly), fill: "url(#rpCell)", stroke: "#a9c3e6", "stroke-width": 1 }); }
      else if (c.state === "shade") { el("polygon", { points: pts(c.poly), fill: "#d1495b", "fill-opacity": ".12", stroke: "#d1495b", "stroke-width": 1, "stroke-dasharray": "3 3" }); }
    });
    var defs = el("defs", {}); defs.innerHTML = '<clipPath id="rpClip"><rect x="' + X(0) + '" y="' + Y(D) + '" width="' + L * scale + '" height="' + D * scale + '"/></clipPath><linearGradient id="rpCell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b5ea8"/><stop offset="1" stop-color="#10284d"/></linearGradient>';
    st.obs.forEach(function (o) {
      if (!o.on) return;
      var gg = el("g", { "class": "rp-obj", tabindex: "0", role: "button", "data-id": o.id, "aria-label": DL.t(o.id === "mumty" ? "rpMumtyAria" : "rpTankAria") });
      if (o.id === "tank") el("circle", { cx: X(o.x + o.w / 2), cy: Y(o.y + o.d / 2), r: o.w / 2 * scale, fill: "#1c2224" }, gg);
      else { el("rect", { x: X(o.x), y: Y(o.y + o.d), width: o.w * scale, height: o.d * scale, fill: "#f6ead2", stroke: "#a58f63", "stroke-width": 1.5 }, gg); }
      var tx = el("text", { x: X(o.x + o.w / 2), y: Y(o.y + o.d / 2) + 4, "text-anchor": "middle", "font-size": 11.5, "font-weight": 700, fill: o.id === "tank" ? "#fff" : "#5b4a2a" }, gg);
      tx.textContent = DL.t(o.id === "mumty" ? "rpMumtyShort" : "rpTankShort");
    });
    /* compass, sun direction and size labels */
    var cx = X(L) + 22, cy = Y(D) + 4;
    el("path", { d: "M" + cx + " " + (cy - 14) + " l6 14 h-12 z", fill: "#0b3b2e" });
    el("text", { x: cx, y: cy - 18, "text-anchor": "middle", "font-size": 12, "font-weight": 800, fill: "#0b3b2e" }).textContent = DL.t("rpNorth");
    var az = Math.atan2(s.e, s.n), mx = X(L / 2), my = Y(D / 2), rr = Math.max(L, D) * scale / 2 + 22;
    el("circle", { cx: mx + Math.sin(az) * rr, cy: my - Math.cos(az) * rr, r: 9, fill: "#f6b400", stroke: "#fff", "stroke-width": 2 });
    el("text", { x: X(L / 2), y: Y(0) + 26, "text-anchor": "middle", "font-size": 12.5, fill: "#5b6d66" }).textContent = st.L + " ft";
    var side = el("text", { x: X(0) - 18, y: Y(D / 2), "text-anchor": "middle", "font-size": 12.5, fill: "#5b6d66", transform: "rotate(-90 " + (X(0) - 18) + " " + Y(D / 2) + ")" }); side.textContent = st.D + " ft";
    bindDrag();
  }

  /* ---------- moving the stair room and tank: drag, or arrow keys ---------- */
  function clampObj(o) { var L = st.L * FT, D = st.D * FT; o.x = Math.max(0, Math.min(L - o.w, o.x)); o.y = Math.max(0, Math.min(D - o.d, o.y)); }
  function toRoof(evt) { var p = svg.createSVGPoint(); p.x = evt.clientX; p.y = evt.clientY; var m = p.matrixTransform(svg.getScreenCTM().inverse()); return [(m.x - PAD) / scale, (VH - PAD - m.y) / scale]; }
  var raf = 0; function soon() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; update(); }); }
  function bindDrag() {
    DL.$$(".rp-obj", svg).forEach(function (g) {
      var o = st.obs.filter(function (q) { return q.id === g.getAttribute("data-id"); })[0], off = null;
      g.addEventListener("pointerdown", function (e) { var r = toRoof(e); off = [r[0] - o.x, r[1] - o.y]; g.setPointerCapture(e.pointerId); g.classList.add("drag"); e.preventDefault(); });
      g.addEventListener("pointermove", function (e) { if (!off) return; var r = toRoof(e); o.x = r[0] - off[0]; o.y = r[1] - off[1]; clampObj(o); soon(); });
      g.addEventListener("pointerup", function () { off = null; focusId = o.id; update(); });
      g.addEventListener("keydown", function (e) {
        var k = { ArrowLeft: [-FT, 0], ArrowRight: [FT, 0], ArrowUp: [0, FT], ArrowDown: [0, -FT] }[e.key];
        if (!k) return; e.preventDefault(); o.x += k[0]; o.y += k[1]; clampObj(o); focusId = o.id; update();
      });
    });
    if (focusId) { var f = DL.$(".rp-obj[data-id='" + focusId + "']", svg); if (f && document.activeElement !== f && wasFocused) f.focus(); }
  }
  var focusId = null, wasFocused = false;
  svg.addEventListener("focusin", function () { wasFocused = true; });
  svg.addEventListener("focusout", function () { wasFocused = false; });

  /* ---------- results ---------- */
  function set(id, v) { var e = document.getElementById(id); if (e) e.textContent = v; }
  function clock(t) { var h = Math.floor(t), m = Math.round((t - h) * 60); return (h > 12 ? h - 12 : h) + ":" + (m < 10 ? "0" : "") + m + (h >= 12 ? " pm" : " am"); }
  function update() {
    st.obs.forEach(clampObj);
    var res = plan(); lastFit = res; draw(res);
    var need = (DL.plan && DL.plan.kw) || null;
    set("rpKw", res.kw + " kW"); set("rpPanels", DL.t("rpPanelsN", { n: res.panels }));
    set("rpNeed", need ? need + " kW" : "–"); set("rpClock", clock(st.t));
    var shaded = res.cells.filter(function (c) { return c.state === "shade"; }).length;
    var msg = !res.panels ? DL.t("rpMsgNone") : need && res.kw + 0.05 >= need ? DL.t("rpMsgOk", { need: need }) : DL.t("rpMsgShort", { need: need, kw: res.kw });
    if (shaded) msg += " " + DL.t(shaded === 1 ? "rpShaded1" : "rpShaded", { n: shaded });
    set("rpMsg", msg);
    DL.roofPlan = { L: st.L, D: st.D, mumty: st.obs[0].on, tank: st.obs[1].on, kw: res.kw, panels: res.panels };
  }

  /* ---------- inputs ---------- */
  function sizeTo(L, D, keepObs) {
    st.L = Math.max(10, Math.min(120, Math.round(L))); st.D = Math.max(10, Math.min(120, Math.round(D)));
    var Lm = st.L * FT, Dm = st.D * FT, m = st.obs[0], t = st.obs[1];
    if (!keepObs) { m.x = 0.3; m.y = Dm - m.d - 0.3; t.x = Lm - t.w - 0.6; t.y = Dm - t.d - 0.6; }
    document.getElementById("rpL").value = st.L; document.getElementById("rpD").value = st.D;
    update();
  }
  DL.$$("[data-gaj]", sec).forEach(function (b) {
    b.addEventListener("click", function () {
      DL.$$("[data-gaj]", sec).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      var a = b.getAttribute("data-gaj").split("x"); sizeTo(+a[0], +a[1]);
    });
  });
  ["rpL", "rpD"].forEach(function (id) {
    document.getElementById(id).addEventListener("change", function () {
      DL.$$("[data-gaj]", sec).forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
      sizeTo(+document.getElementById("rpL").value || st.L, +document.getElementById("rpD").value || st.D);
    });
  });
  [["rpMumty", 0], ["rpTank", 1]].forEach(function (p) { var c = document.getElementById(p[0]); c.addEventListener("change", function () { st.obs[p[1]].on = c.checked; update(); }); });
  var tr = document.getElementById("rpTime");
  tr.addEventListener("input", function () { st.t = +tr.value; update(); });
  DL.on("plan", function () { if (lastFit) update(); });
  DL.on("lang", function () { if (lastFit) update(); });

  /* the WhatsApp enquiry carries the roof sketch, so the installer gets roof size and obstacles before calling */
  var prevExtra = DL.leadExtra;
  DL.leadExtra = function () {
    var base = prevExtra ? prevExtra() : [], r = DL.roofPlan;
    if (!r || !touched) return base;
    return base.concat(["• " + DL.t("rpLeadLine", { L: r.L, D: r.D, m: DL.t(r.mumty ? "rpYes" : "rpNo"), t: DL.t(r.tank ? "rpYes" : "rpNo"), kw: r.kw, n: r.panels })]);
  };
  var touched = false;
  sec.addEventListener("input", function () { touched = true; }); sec.addEventListener("click", function () { touched = true; }); sec.addEventListener("pointerdown", function () { touched = true; });

  /* ---------- plan card: a picture the visitor can send to family on WhatsApp ---------- */
  document.getElementById("rpShare").addEventListener("click", function () {
    var c = document.createElement("canvas"), W = 1080, H = 1350; c.width = W; c.height = H;
    var g = c.getContext("2d"), b = S.business || {}, r = lastFit, L = st.L * FT, D = st.D * FT;
    g.fillStyle = "#f7f3ea"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#0b3b2e"; g.fillRect(0, 0, W, 150);
    g.fillStyle = "#f6b400"; g.beginPath(); g.arc(90, 75, 30, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.font = "700 44px 'Plus Jakarta Sans', sans-serif"; g.fillText(b.name || "", 145, 70);
    g.font = "500 26px 'Plus Jakarta Sans', 'Mukta', sans-serif"; g.fillStyle = "#cfe7dc"; g.fillText(DL.t("rpCardSub"), 145, 112);
    var sc = Math.min(860 / L, 640 / D), x0 = (W - L * sc) / 2, y0 = 200 + (640 - D * sc) / 2;
    var PX = function (p) { return [x0 + p[0] * sc, y0 + (D - p[1]) * sc]; };
    var poly = function (pp, fill, stroke) { g.beginPath(); pp.forEach(function (p, i) { var q = PX(p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); } };
    poly(rect(-0.23, -0.23, L + 0.46, D + 0.46), "#efe2c6"); poly(rect(0, 0, L, D), "#e4d8bf");
    r.cells.forEach(function (cell) { if (cell.state === "ok") poly(cell.poly, "#1d4580", "#a9c3e6"); });
    st.obs.forEach(function (o) {
      if (!o.on) return;
      poly(rect(o.x, o.y, o.w, o.d), o.id === "tank" ? "#1c2224" : "#f6ead2", "#a58f63");
      var c0 = PX([o.x + o.w / 2, o.y + o.d / 2]); g.fillStyle = o.id === "tank" ? "#fff" : "#5b4a2a"; g.font = "700 22px 'Plus Jakarta Sans', 'Mukta', sans-serif"; g.textAlign = "center";
      g.fillText(DL.t(o.id === "mumty" ? "rpMumtyShort" : "rpTankShort"), c0[0], c0[1] + 8); g.textAlign = "left";
    });
    g.fillStyle = "#0b3b2e"; g.font = "700 26px 'Plus Jakarta Sans', sans-serif"; g.textAlign = "center"; g.fillText("N ▲", W - 80, 230); g.textAlign = "left";
    g.fillStyle = "#0b1b33"; g.font = "700 64px 'Fraunces', Georgia, serif"; g.fillText(r.kw + " kW", 90, 960);
    g.font = "500 30px 'Plus Jakarta Sans', 'Mukta', sans-serif"; g.fillStyle = "#3a4a63";
    g.fillText(DL.t("rpCardFit", { n: r.panels, L: st.L, D: st.D }), 90, 1010);
    if (DL.plan) g.fillText(DL.t("rpCardNeed", { kw: DL.plan.kw, bill: DL.inr(DL.plan.bill) }), 90, 1056);
    g.font = "400 24px 'Plus Jakarta Sans', 'Mukta', sans-serif"; g.fillStyle = "#5b6d66";
    wrap(DL.t("rpCardNote"), 90, 1130, 900, 34);
    g.fillStyle = "#0b3b2e"; g.fillRect(0, H - 90, W, 90); g.fillStyle = "#fff"; g.font = "700 30px 'Plus Jakarta Sans', sans-serif";
    g.fillText((b.phoneText || b.phone || "") , 90, H - 34);
    function wrap(text, x, y, w, lh) { var words = text.split(" "), line = ""; words.forEach(function (wd) { var t = line ? line + " " + wd : wd; if (g.measureText(t).width > w) { g.fillText(line, x, y); y += lh; line = wd; } else line = t; }); if (line) g.fillText(line, x, y); }
    c.toBlob(function (blob) {
      var file = new File([blob], "solar-roof-plan.png", { type: "image/png" });
      function save() {
        var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
        set("rpShareMsg", DL.t("rpSaved"));
      }
      /* phones: the share sheet (WhatsApp is one tap away); computers, or if sharing is refused: save the picture */
      if (DL.coarse && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: DL.t("rpCardSub"), text: DL.t("rpShareText", { kw: r.kw }) }).catch(function (e) { if (!e || e.name !== "AbortError") save(); });
      } else save();
    }, "image/png");
  });

  sizeTo(30, 30);
})();
