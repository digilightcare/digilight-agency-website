/* Solar planner: the industry tool for the Digilight Site Engine.
   Publishes DL.plan and emits "plan" so the 3D scene, the story and the voice guide stay in sync. */
(function () {
  "use strict";
  var DL = window.DL, S = window.SITE, C = S.solar, $ = DL.$, inr = DL.inr;
  var SQFT_PER_M2 = 10.7639;
  var state = { bill: 3000, type: "home", roof: 0, topUp: false };

  /* central financial assistance, pmsuryaghar.gov.in (checked 3 Dec 2026) */
  function cfa(kw) { return Math.min(kw, 2) * 30000 + Math.max(0, Math.min(kw, 3) - 2) * 18000; }

  function compute() {
    var units = state.bill * C.energyShare / C.tariff;                       /* units a month */
    var monthlyPerKw = C.unitsPerKwDay * 30;
    var kw = Math.round(units / monthlyPerKw);
    kw = Math.max(C.minKw, Math.min(C.maxKw, kw));
    var roofKw = null, roofSmall = false;
    if (state.roof > 0) {
      roofKw = Math.floor(state.roof / (C.areaPerKwM2 * SQFT_PER_M2));
      if (roofKw < 1) roofSmall = true; else if (roofKw < kw) kw = roofKw;
    }
    var panels = Math.ceil(kw * 1000 / C.panelWatt);
    var gen = kw * monthlyPerKw;
    var save = Math.min(gen, units) * C.tariff;
    var price = kw * (C.pricePerKwLow + C.pricePerKwHigh) / 2;
    var central = state.type === "home" ? cfa(kw) : 0;
    var top = state.type === "home" && state.topUp ? Math.min(kw, C.stateTopUpMaxKw) * C.stateTopUpPerKw : 0;
    var net = price - central - top;
    return { bill: state.bill, type: state.type, kw: kw, panels: panels, areaSqft: Math.round(kw * C.areaPerKwM2 * SQFT_PER_M2),
      units: Math.round(gen), save: save, price: price, cfa: central, top: top, net: net,
      payback: save > 0 ? net / (save * 12) : 0, roofKw: roofKw, roofCapped: roofKw !== null && roofKw >= 1 && roofKw < Math.max(C.minKw, Math.min(C.maxKw, Math.round(units / monthlyPerKw))), roofSmall: roofSmall,
      dayUnits: kw * C.unitsPerKwDay };
  }

  function set(id, v) { var e = document.getElementById(id); if (e) e.textContent = v; }

  /* SVG house (Basic and Motion levels): show one drawn panel per real panel, up to 20 */
  var pvRows = document.getElementById("pvRows");
  function buildSvgPanels() {
    if (!pvRows) return;
    var ns = "http://www.w3.org/2000/svg", html = [];
    /* two rows on a raised frame above the parapet; back row slightly higher and narrower */
    for (var r = 0; r < 2; r++) {
      for (var c = 0; c < 10; c++) {
        var w = r ? 22 : 24, gap = r ? 3.6 : 3.2, x0 = r ? 138 : 128, y = r ? 160 : 176;
        var x = x0 + c * (w + gap);
        var g = document.createElementNS(ns, "g"); g.setAttribute("class", "pv-panel off");
        g.innerHTML = '<line x1="' + (x + 3) + '" y1="' + (y + 16) + '" x2="' + (x + 3) + '" y2="198" stroke="#7d8a92" stroke-width="2"/>' +
          '<line x1="' + (x + w - 3) + '" y1="' + (y + 10) + '" x2="' + (x + w - 3) + '" y2="198" stroke="#7d8a92" stroke-width="2"/>' +
          '<polygon points="' + x + ',' + (y + 18) + ' ' + (x + w) + ',' + (y + 12) + ' ' + (x + w) + ',' + (y - 2) + ' ' + x + ',' + (y + 4) + '" fill="url(#pv)" stroke="#9fb4d0" stroke-width=".8"/>';
        html.push(g);
      }
    }
    /* fill order: front row first, from the left; the stair room sits at the right end */
    html.forEach(function (g) { pvRows.appendChild(g); });
  }
  function showSvgPanels(n) {
    if (!pvRows) return;
    var items = pvRows.children;
    for (var i = 0; i < items.length; i++) {
      var col = i % 10, row = Math.floor(i / 10);
      var order = row * 9 + col;                 /* 9 per row avoids the stair room */
      var visible = col < 9 && order < n;
      items[i].classList.toggle("off", !visible);
    }
  }

  function render() {
    var p = compute(); DL.plan = p;
    var b = inr(p.bill);
    set("billOut", b); set("billOut2", b);
    set("cKw", p.kw + " kW"); set("cPanels", String(p.panels)); set("cSub", p.cfa ? inr(p.cfa) : "–");
    set("oKw", p.kw + " kW");
    set("oSave", DL.t("month", { v: inr(p.save) }));
    set("oPanels", String(p.panels));
    set("oArea", DL.t("about", { v: DL.t("sqft", { n: p.areaSqft.toLocaleString("en-IN") }) }));
    set("oUnits", DL.t("about", { v: DL.t("units", { n: p.units.toLocaleString("en-IN") }) }));
    set("oPrice", inr(p.price));
    set("oCfa", p.cfa ? "− " + inr(p.cfa) : DL.t("notShop"));
    var sr = document.getElementById("oStateRow"); if (sr) sr.hidden = !p.top; set("oState", "− " + inr(p.top));
    set("oNet", inr(p.net));
    set("oPay", p.payback ? DL.t("years", { n: p.payback.toFixed(1) }) : "–");
    var warn = document.getElementById("roofWarn");
    if (warn) {
      var msg = p.roofSmall ? DL.t("roofSmall") : p.roofCapped ? DL.t("roofCap", { kw: p.kw }) : "";
      warn.textContent = msg; warn.hidden = !msg;
    }
    set("meterNote", DL.t("meterNote", { kw: p.kw, u: p.dayUnits }));
    if (!document.documentElement.classList.contains("js-motion")) set("meterN", String(p.dayUnits));
    var st = document.getElementById("state"); if (st) st.disabled = p.type !== "home";
    showSvgPanels(p.panels);
    DL.emit("plan", p);
  }

  /* inputs */
  function onBill(e) { state.bill = +e.target.value; var o = e.target.id === "bill" ? "bill2" : "bill"; var other = document.getElementById(o); if (other) other.value = state.bill; render(); }
  ["bill", "bill2"].forEach(function (id) { var el = document.getElementById(id); if (el) el.addEventListener("input", onBill); });
  DL.$$(".seg button[data-type]").forEach(function (b) {
    b.addEventListener("click", function () {
      DL.$$(".seg button[data-type]").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
      b.setAttribute("aria-pressed", "true"); state.type = b.getAttribute("data-type"); render();
    });
  });
  var roof = document.getElementById("roof");
  if (roof) roof.addEventListener("input", function () { state.roof = Math.max(0, +roof.value || 0); render(); });
  var st = document.getElementById("state");
  if (st) st.addEventListener("change", function () { state.topUp = st.checked; render(); });

  /* voice: the visitor's personal result, spoken in Hindi */
  /* every number is spoken as Hindi words and rounded the way people say it aloud */
  var W = DL.hiWords;
  DL.resultText = function () {
    var p = DL.plan; if (!p) return "";
    var v = { bill: W(p.bill), kw: W(p.kw), panels: W(p.panels), save: W(Math.round(p.save / 100) * 100),
      cfa: W(p.cfa), net: W(Math.round(p.net / 1000) * 1000) };
    return S.voice.result[p.type === "home" ? "home" : "shop"].replace(/\{(\w+)\}/g, function (_, k) { return v[k] != null ? v[k] : ""; });
  };
  /* lead: add the planner summary to the WhatsApp message */
  DL.leadExtra = function () {
    var p = DL.plan; if (!p) return [];
    return ["• " + DL.t("planLine", { kw: p.kw, panels: p.panels, bill: inr(p.bill), type: DL.t(p.type === "home" ? "typeHome" : "typeShop") })];
  };

  buildSvgPanels();
  DL.on("lang", render);
  render();
})();
