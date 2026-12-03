/* Motion layer (Motion and 3D levels). Loaded only when the visitor has not asked for reduced motion.
   Every animation explains something: the sun's path drives the units counter; panels appear as the bill grows. */
(function () {
  "use strict";
  var DL = window.DL, gsap = window.gsap, ST = window.ScrollTrigger;
  if (!gsap || !ST) { document.documentElement.classList.remove("js-motion"); return; }
  gsap.registerPlugin(ST);

  /* 1. gentle reveals, batched so long pages stay cheap */
  ST.batch("[data-reveal]", {
    start: "top 88%", once: true,
    onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: 0.55, ease: "power2.out", stagger: 0.07, overwrite: true }); }
  });
  /* safety: anything still hidden after 3 s (e.g. print, odd viewport) becomes visible */
  setTimeout(function () { gsap.set("[data-reveal]", { opacity: 1, y: 0 }); }, 3000);

  /* 2. section headings rise in once */
  DL.$$("h2[data-split]").forEach(function (h) {
    gsap.from(h, { y: 22, opacity: 0, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: h, start: "top 85%", once: true } });
  });

  /* 3. hero: the SVG sun travels along its arc once on load (Motion level; the 3D level has its own sun) */
  var sun = DL.$(".house-svg .sun");
  if (sun && DL.rank === 1) {
    var arc = { t: 0.05 };
    gsap.to(arc, { t: 0.42, duration: 2.4, ease: "power2.inOut", onUpdate: function () {
      var t = arc.t, x = (1 - t) * (1 - t) * 60 + 2 * (1 - t) * t * 280 + t * t * 500, y = (1 - t) * (1 - t) * 300 + 2 * (1 - t) * t * -40 + t * t * 300;
      sun.setAttribute("transform", "translate(" + (x - 150) + " " + (y - 120) + ")");
    } });
  }

  /* 4. a day on your roof: scroll position = time of day; the meter counts the area under the sun curve */
  var day = DL.$("#day"), meter = DL.$("#meterN"), daySun = DL.$("#daySun"), steps = DL.$$(".day-steps li");
  if (day && meter) {
    var prog = { p: 0 };
    var draw = function () {
      var p = prog.p, plan = DL.plan || { dayUnits: 12 };
      var made = plan.dayUnits * (1 - Math.cos(Math.PI * p)) / 2;     /* cumulative of a sine-shaped day */
      meter.textContent = made.toFixed(1);
      if (daySun) {
        var x = (1 - p) * (1 - p) * 10 + 2 * (1 - p) * p * 150 + p * p * 290, y = (1 - p) * (1 - p) * 110 + 2 * (1 - p) * p * -30 + p * p * 110;
        daySun.setAttribute("cx", x.toFixed(1)); daySun.setAttribute("cy", y.toFixed(1));
      }
      steps.forEach(function (li, i) { li.style.opacity = (p >= i / 3 - 0.05 || p > 0.98) ? 1 : 0.45; });
    };
    ST.create({ trigger: day, start: "top 60%", end: "bottom 70%", scrub: 0.6,
      onUpdate: function (self) { prog.p = self.progress; draw(); } });
    DL.on("plan", draw);
    draw();
  }

  /* 5. layout can change with language and fonts: recalculate trigger positions */
  DL.on("lang", function () { ST.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
})();
