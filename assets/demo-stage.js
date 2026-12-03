/* "Work you can try": the bill slider from the solar demo, running inside Digilight's own page.
   Same sample figures as showcase/solar/config.js (₹7 a unit, 85% energy share, about 120 units per kW a month,
   540 W panels, PM Surya Ghar central rates checked 3 Dec 2026). Plain script, no libraries. */
(function () {
  "use strict";
  var root = document.querySelector("[data-demo-stage]");
  if (!root) return;
  var range = root.querySelector(".ds-range"), out = function (k) { return root.querySelector("[data-o='" + k + "']"); };
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var inr = function (n) { return "₹" + Math.round(n).toLocaleString("en-IN"); };

  /* roof drawing: a flat RCC roof seen from the street, 3 rows x 6 panel slots; stair room and tank take two slots */
  var svg = root.querySelector(".ds-roof svg"), slots = [];
  var BL = [128, 118], BR = [468, 118], FL = [84, 226];
  function pt(u, v) { return [BL[0] + u * (BR[0] - BL[0]) + v * (FL[0] - BL[0]), BL[1] + u * (BR[1] - BL[1]) + v * (FL[1] - BL[1])]; }
  function quad(u0, v0, u1, v1) { return [pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1)].map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "); }
  var NS = "http://www.w3.org/2000/svg", layer = svg.querySelector(".ds-panels");
  var order = [];
  for (var r = 2; r >= 0; r--) for (var c = 0; c < 6; c++) { if (r === 0 && (c === 0 || c === 5)) continue; order.push([r, c]); }
  order.forEach(function (rc) {
    var u0 = 0.06 + rc[1] * 0.149, v0 = 0.1 + rc[0] * 0.29, g = document.createElementNS(NS, "g");
    g.setAttribute("class", "ds-pv off");
    var a = quad(u0, v0, u0 + 0.135, v0 + 0.22), b = quad(u0, v0 + 0.012, u0 + 0.135, v0 + 0.2);
    g.innerHTML = '<polygon points="' + a + '" fill="#0e2240" opacity=".35" transform="translate(4 5)"/>' +
      '<polygon class="ds-cell" points="' + a + '" fill="url(#dsCell)" stroke="#a9c3e6" stroke-width=".9"/>' +
      '<polygon points="' + b + '" fill="url(#dsGrid)" opacity=".55"/>';
    layer.appendChild(g); slots.push(g);
  });

  function cfa(kw) { return Math.min(kw, 2) * 30000 + Math.max(0, Math.min(kw, 3) - 2) * 18000; }
  var shown = {};
  function tween(key, to, fmt) {
    var el = out(key); if (!el) return;
    var from = shown[key] == null ? to : shown[key]; shown[key] = to;
    if (reduced || from === to) { el.textContent = fmt(to); return; }
    var t0 = performance.now();
    (function step(t) { var k = Math.min(1, (t - t0) / 260); el.textContent = fmt(from + (to - from) * k); if (k < 1) requestAnimationFrame(step); })(t0);
  }
  function render() {
    var bill = +range.value, units = bill * 0.85 / 7;
    var kw = Math.max(1, Math.min(10, Math.round(units / 120))), panels = Math.ceil(kw * 1000 / 540);
    var save = Math.min(kw * 120, units) * 7;
    range.style.setProperty("--p", ((bill - range.min) / (range.max - range.min) * 100) + "%");
    out("bill").textContent = inr(bill);
    tween("kw", kw, function (v) { return Math.round(v) + " kW"; });
    tween("panels", panels, function (v) { return String(Math.round(v)); });
    tween("save", Math.round(save / 10) * 10, function (v) { return inr(v / 10 * 10) + "/mo"; });
    tween("cfa", cfa(kw), function (v) { return inr(v); });
    slots.forEach(function (g, i) { g.classList.toggle("off", i >= panels); g.style.transitionDelay = reduced ? "0s" : (i * 0.025) + "s"; });
    var more = root.querySelector("[data-o='more']");
    if (more) { more.textContent = panels > slots.length ? "+" + (panels - slots.length) + " more on a bigger roof" : ""; }
    range.setAttribute("aria-valuetext", inr(bill) + " a month: about " + kw + " kilowatt, " + panels + " panels");
  }
  range.addEventListener("input", render);
  render();

  /* first-view nudge: the slider moves itself once, so a scrolling visitor sees that this is a working tool */
  if (!reduced && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io.disconnect();
      var start = +range.value, peak = 6500, t0 = performance.now(), touched = false, last = start;
      range.addEventListener("pointerdown", function () { touched = true; }, { once: true });
      range.addEventListener("keydown", function () { touched = true; }, { once: true });
      (function step(t) {
        if (touched || +range.value !== last) return;   /* stop if anything else moved the slider */
        var k = Math.min(1, (t - t0) / 2200), e = Math.sin(k * Math.PI);
        range.value = last = Math.round((start + (peak - start) * e) / 100) * 100; render();
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }, { threshold: 0.55 });
    io.observe(root);
  }

  /* screenshot cards: pan the full-page screenshot on hover by exactly its extra height */
  document.querySelectorAll(".ds-shot img").forEach(function (img) {
    function set() { var box = img.parentNode.clientHeight - 18, h = img.clientHeight; if (h > box) img.parentNode.parentNode.style.setProperty("--pan", "-" + (h - box) + "px"); }
    if (img.complete) set(); else img.addEventListener("load", set);
    addEventListener("resize", set);
  });
})();
