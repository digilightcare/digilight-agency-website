/* Digilight Site Engine v1 (Dec 2026). One file shared by every industry page. No build step, no paid services.
   A page provides window.SITE (its config) and HTML marked with data-t (text keys), data-min (tier gates),
   data-voice (Hindi narration clips) and data-lead (WhatsApp enquiry form). Industry tools (calculator, 3D)
   live in their own files and talk to the engine through DL.on / DL.emit. */
(function () {
  "use strict";
  var S = window.SITE || {};
  var DL = window.DL = window.DL || {};
  var root = document.documentElement;
  var TIERS = ["basic", "pro", "premium"];
  var params = new URLSearchParams(location.search);

  /* ---------- tiny event bus ---------- */
  var handlers = {};
  DL.on = function (n, fn) { (handlers[n] = handlers[n] || []).push(fn); };
  DL.emit = function (n, d) { (handlers[n] || []).forEach(function (fn) { try { fn(d); } catch (e) { console.error(e); } }); };

  /* ---------- storage that never throws ---------- */
  DL.store = {
    get: function (k) { try { return localStorage.getItem("dl:" + k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem("dl:" + k, v); } catch (e) {} }
  };

  /* ---------- tier ---------- */
  var tier = params.get("tier");
  if (TIERS.indexOf(tier) < 0) tier = S.defaultTier || "premium";
  DL.tier = tier; DL.rank = TIERS.indexOf(tier);
  root.setAttribute("data-tier", tier);
  DL.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  DL.coarse = matchMedia("(pointer: coarse)").matches;
  DL.saveData = !!(navigator.connection && navigator.connection.saveData);

  /* ---------- helpers ---------- */
  DL.$ = function (s, el) { return (el || document).querySelector(s); };
  DL.$$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  DL.inr = function (n) { return "₹" + Math.round(n).toLocaleString("en-IN"); };
  /* Numbers for the Hindi voice, written as words. Device voices misread digits with Indian commas
     (tested 3 Dec 2026: Google Hindi read "1,02,000" so it was heard as "2000"), so speech never gets digits. */
  var HI = ("शून्य एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस " +
    "सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस " +
    "सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ " +
    "उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उनासी अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी " +
    "अट्ठासी नवासी नब्बे इक्यानबे बानबे तिरानबे चौरानबे पंचानबे छियानबे सत्तानबे अट्ठानबे निन्यानबे").split(" ");
  DL.hiWords = function (n) {
    n = Math.round(Math.abs(n)); if (n < 100) return HI[n];
    var out = [], units = [[10000000, "करोड़"], [100000, "लाख"], [1000, "हज़ार"], [100, "सौ"]];
    units.forEach(function (u) { var q = Math.floor(n / u[0]); if (q) { out.push(DL.hiWords(q) + " " + u[1]); n -= q * u[0]; } });
    if (n) out.push(HI[n]);
    return out.join(" ");
  };
  DL.loadScript = function (src) {
    return new Promise(function (ok, bad) {
      var s = document.createElement("script"); s.src = src; s.async = true;
      s.onload = ok; s.onerror = function () { bad(new Error("load failed: " + src)); };
      document.head.appendChild(s);
    });
  };

  /* ---------- language: English is in the HTML; other languages come from SITE.i18n ---------- */
  var original = new WeakMap();
  DL.lang = "en";
  DL.t = function (key, vars) {
    var table = (S.text && S.text[DL.lang]) || {};
    var s = table[key] != null ? table[key] : ((S.text && S.text.en && S.text.en[key]) || key);
    if (vars) s = s.replace(/\{(\w+)\}/g, function (_, k) { return vars[k] != null ? vars[k] : ""; });
    return s;
  };
  DL.setLang = function (lang) {
    var dict = (S.i18n && S.i18n[lang]) || null;
    if (lang !== "en" && !dict) lang = "en";
    DL.lang = lang;
    root.lang = lang === "hi" ? "hi" : "en-IN";
    DL.$$("[data-t]").forEach(function (el) {
      if (!original.has(el)) original.set(el, el.innerHTML);
      var k = el.getAttribute("data-t");
      el.innerHTML = lang === "en" ? original.get(el) : (dict[k] != null ? dict[k] : original.get(el));
    });
    DL.$$("[data-tp]").forEach(function (el) { /* placeholders and aria-labels */
      var k = el.getAttribute("data-tp"), attr = el.getAttribute("data-tp-attr") || "placeholder";
      if (!el.hasAttribute("data-tp-en")) el.setAttribute("data-tp-en", el.getAttribute(attr) || "");
      el.setAttribute(attr, lang === "en" ? el.getAttribute("data-tp-en") : (dict[k] || el.getAttribute("data-tp-en")));
    });
    DL.$$(".lang button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang)); });
    DL.store.set("lang", lang);
    syncTierLinks();
    DL.emit("lang", lang);
  };
  /* list keys that have no translation (used by the QA script) */
  DL.missingTranslations = function (lang) {
    var dict = (S.i18n && S.i18n[lang]) || {};
    return DL.$$("[data-t]").map(function (e) { return e.getAttribute("data-t"); }).filter(function (k) { return dict[k] == null; });
  };

  /* ---------- showcase bar (identifies the page as a sample; switches tiers) ---------- */
  function syncTierLinks() {
    DL.$$("[data-tier-link]").forEach(function (a) {
      var p = new URLSearchParams(); p.set("tier", a.getAttribute("data-tier-link"));
      if (DL.lang !== "en") p.set("lang", DL.lang);
      a.href = "?" + p.toString() + (a.getAttribute("data-hash") || "");
      if (a.getAttribute("data-tier-link") === tier) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }

  /* ---------- business details from config ---------- */
  function applyBusiness() {
    var b = S.business || {};
    DL.$$("[data-biz]").forEach(function (el) { var k = el.getAttribute("data-biz"); if (b[k] != null) el.textContent = b[k]; });
    DL.$$(".js-call").forEach(function (a) { a.href = "tel:" + b.phone; });
    DL.$$(".js-wa").forEach(function (a) { a.href = DL.waLink(DL.t("waHello", { name: b.name })); a.target = "_blank"; a.rel = "noopener"; });
  }
  DL.waLink = function (text) { return "https://wa.me/" + (S.business || {}).whatsapp + "?text=" + encodeURIComponent(text); };

  /* ---------- Hindi voice guide ----------
     Source 1: recorded clips listed in SITE.voice.clips (a real voice artist, or approved TTS audio).
     Source 2: the visitor's own device voice for Hindi (Web Speech API: Google Hindi on Android/Chrome,
               Microsoft Swara/Madhur in Edge, Lekha on iPhone). Costs nothing, downloads nothing, speaks any text,
               so it can also read out the visitor's personal calculator result.
     If neither is available the buttons stay hidden. Nothing ever autoplays. */
  var audio = null, current = null, queue = [], hiVoice = null, synth = window.speechSynthesis || null;
  function vbtnState(btn, on) { if (btn) btn.setAttribute("aria-pressed", String(on)); }
  function pickVoice() {
    if (!synth) return null;
    var vs = synth.getVoices() || [];
    var hi = vs.filter(function (v) { return /^hi(-|_|$)/i.test(v.lang); });
    hi.sort(function (a, b) { return score(b) - score(a); });
    function score(v) { return (/natural|online|google/i.test(v.name) ? 2 : 0) + (v.localService ? 0 : 1); }
    return hi[0] || null;
  }
  function allOff() { DL.$$(".vbtn[aria-pressed='true']").forEach(function (b) { vbtnState(b, false); }); }
  DL.voice = {
    available: function () { return !!hiVoice; },
    name: function () { return hiVoice ? hiVoice.name : ""; },
    stop: function () { queue = []; if (audio) audio.pause(); if (synth) synth.cancel(); allOff(); current = null; },
    /* item = {clip:"url"} or {text:"Hindi text"} */
    play: function (item, btn, onEnd) {
      if (current === btn && btn && btn.getAttribute("aria-pressed") === "true") { DL.voice.stop(); return; }
      if (audio) audio.pause(); if (synth) synth.cancel(); allOff();
      current = btn; vbtnState(btn, true);
      var done = function () { if (current === btn) { vbtnState(btn, false); current = null; } if (onEnd) onEnd(); };
      if (item.clip) {
        if (!audio) { audio = new Audio(); audio.preload = "none"; }
        audio.src = item.clip; audio.onended = done; audio.onerror = function () { vbtnState(btn, false); current = null; };
        var p = audio.play(); if (p && p.catch) p.catch(function () { vbtnState(btn, false); current = null; });
      } else if (item.text && hiVoice) {
        /* speak sentence by sentence: long utterances get cut off on some Android builds. A short silence after
           each sentence stops a voice from clipping the last word or running it into the next sentence. */
        var parts = item.text.split(/(?<=[।!?])\s+/).filter(Boolean), i = 0;
        (function say() {
          if (current !== btn) return;
          if (i >= parts.length) { done(); return; }
          var u = new SpeechSynthesisUtterance(parts[i++]);
          u.lang = hiVoice.lang || "hi-IN"; u.rate = 0.9; u.pitch = 1;
          try { u.voice = hiVoice; } catch (e) { /* some browsers reject the object; the language code still selects a Hindi voice */ }
          u.onend = function () { setTimeout(say, 300); }; u.onerror = function () { vbtnState(btn, false); current = null; };
          synth.speak(u);
        })();
      } else { vbtnState(btn, false); current = null; }
    }
  };
  function itemFor(id) {
    var v = S.voice || {};
    if (v.clips && v.clips[id]) return { clip: v.clips[id] };
    if (v.script && v.script[id]) return { text: v.script[id] };
    return null;
  }
  function bindVoice() {
    if (DL.rank < 1) return;
    var btns = DL.$$("[data-voice]");
    var hasClips = !!(S.voice && S.voice.clips && Object.keys(S.voice.clips).length);
    function refresh() {
      hiVoice = pickVoice();
      btns.forEach(function (btn) {
        var id = btn.getAttribute("data-voice");
        var it = id === "result" ? (hiVoice ? { text: "x" } : null) : id === "tour" ? (hiVoice || hasClips ? {} : null) : itemFor(id);
        btn.hidden = !(it && (it.clip || hiVoice));
      });
      DL.$$("[data-voice-name]").forEach(function (e) { e.textContent = hasClips ? "" : DL.voice.name(); });
      DL.emit("voice", !!hiVoice || hasClips);
    }
    btns.forEach(function (btn) { btn.hidden = true; });
    refresh();
    if (synth && "onvoiceschanged" in synth) synth.addEventListener("voiceschanged", refresh);
    btns.forEach(function (btn) {
      var id = btn.getAttribute("data-voice");
      btn.addEventListener("click", function () {
        if (id === "tour") {
          if (btn.getAttribute("aria-pressed") === "true") { DL.voice.stop(); return; }
          queue = ((S.voice && S.voice.tour) || []).slice();
          (function next() {
            var c = queue.shift(); if (!c) { vbtnState(btn, false); current = null; return; }
            var sec = document.getElementById(c); if (sec) sec.scrollIntoView({ behavior: DL.reduced ? "auto" : "smooth", block: "start" });
            var it = itemFor(c); if (!it) { next(); return; }
            current = null; DL.voice.play(it, btn, next);
          })();
        } else if (id === "result") {
          var txt = DL.resultText && DL.resultText(); if (txt) DL.voice.play({ text: txt }, btn);
        } else { var it2 = itemFor(id); if (it2) DL.voice.play(it2, btn); }
      });
    });
    addEventListener("pagehide", function () { DL.voice.stop(); });
  }

  /* ---------- lead form: builds a structured WhatsApp message, nothing is stored or sent elsewhere ---------- */
  function bindLead() {
    DL.$$("form[data-lead]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var ok = true, lines = [DL.t("leadIntro", { name: (S.business || {}).name })];
        DL.$$("[data-err]", form).forEach(function (x) { x.textContent = ""; });
        DL.$$("[name]", form).forEach(function (f) {
          var v = (f.value || "").trim(), err = DL.$("[data-err='" + f.name + "']", form);
          if (f.required && !v) { ok = false; if (err) err.textContent = DL.t("errRequired"); }
          if (f.type === "tel" && v && v.replace(/\D/g, "").length < 10) { ok = false; if (err) err.textContent = DL.t("errPhone"); }
          var lab = DL.$("label[for='" + f.id + "']", form);
          if (v) lines.push("• " + (lab ? lab.textContent.replace(/\s*\*$/, "") : f.name) + ": " + v);
        });
        if (!ok) { var bad = DL.$("[data-err]:not(:empty)", form); if (bad) { var fld = bad.parentNode.querySelector("input,select,textarea"); if (fld) fld.focus(); } return; }
        if (DL.leadExtra) lines = lines.concat(DL.leadExtra());
        window.open(DL.waLink(lines.join("\n")), "_blank", "noopener");
        var done = DL.$("[data-lead-done]", form); if (done) { done.hidden = false; done.focus && done.focus(); }
      });
    });
  }

  /* ---------- header shadow ---------- */
  function bindHeader() {
    var top = DL.$(".top"); if (!top) return;
    addEventListener("scroll", function () { top.classList.toggle("scrolled", scrollY > 8); }, { passive: true });
  }

  /* ---------- progressive layers: motion (pro+) and 3D (premium) load only when useful ---------- */
  function loadLayers() {
    var libs = S.libs || {};
    if (DL.rank >= 1 && !DL.reduced && libs.gsap) {
      root.classList.add("js-motion");
      DL.loadScript(libs.gsap).then(function () { return DL.loadScript(libs.scrollTrigger); })
        .then(function () { return libs.story ? DL.loadScript(libs.story) : null; })
        .catch(function (e) { root.classList.remove("js-motion"); console.warn(e); });
    }
    if (DL.rank >= 2 && libs.scene) {
      var host = DL.$("[data-scene]");
      var webgl = (function () { try { var c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } })();
      if (host && webgl && !DL.saveData) {
        var start = function () { var s = document.createElement("script"); s.type = "module"; s.src = libs.scene; document.head.appendChild(s); };
        if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 1200 }); else setTimeout(start, 300);
      } else if (host) { host.setAttribute("data-scene-off", webgl ? "save-data" : "no-webgl"); DL.$$(".scene-ui,.scene-cap", host).forEach(function (e) { e.hidden = true; }); }
    }
  }

  /* ---------- boot ---------- */
  function boot() {
    applyBusiness();
    DL.$$(".lang button").forEach(function (b) { b.addEventListener("click", function () { DL.setLang(b.getAttribute("data-lang")); }); });
    var startLang = params.get("lang") || DL.store.get("lang") || "en";
    if (S.langMinTier && DL.rank < TIERS.indexOf(S.langMinTier)) startLang = "en";
    DL.setLang(startLang);
    bindVoice(); bindLead(); bindHeader();
    DL.emit("ready");
    loadLayers();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
