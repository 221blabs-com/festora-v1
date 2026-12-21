/* Festora website: small progressive enhancements. The site works without this file. */
(function () {
  var doc = document.documentElement;
  doc.classList.add("js");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Header turns solid once you scroll.
  var header = document.querySelector(".header");
  function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 12); }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Mobile menu.
  var burger = document.querySelector(".burger");
  if (burger) {
    burger.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.querySelectorAll(".drawer a").forEach(function (a) {
      a.addEventListener("click", function () { document.body.classList.remove("menu-open"); burger.setAttribute("aria-expanded", "false"); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { document.body.classList.remove("menu-open"); burger.setAttribute("aria-expanded", "false"); }
    });
  }

  // Reveal sections as they come into view.
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // Hero light bars: random heights and timing, drawn once.
  var lights = document.querySelector(".lights");
  if (lights) {
    var n = window.innerWidth < 700 ? 22 : 44;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < n; i++) {
      var b = document.createElement("i");
      var mid = 1 - Math.abs(i / n - 0.62) * 1.3;
      b.style.setProperty("--h", Math.round(35 + Math.random() * 45 + mid * 25) + "%");
      b.style.setProperty("--d", (2.6 + Math.random() * 3.4).toFixed(2) + "s");
      b.style.setProperty("--dl", (-Math.random() * 5).toFixed(2) + "s");
      b.style.setProperty("--o", (0.22 + Math.max(0, mid) * 0.6).toFixed(2));
      frag.appendChild(b);
    }
    lights.appendChild(frag);
  }

  // Marquee pause button.
  document.querySelectorAll("[data-pause]").forEach(function (btn) {
    var target = document.getElementById(btn.getAttribute("data-pause"));
    if (!target) return;
    if (reduce) { target.classList.add("paused"); btn.textContent = "▶"; btn.setAttribute("aria-label", "Play the scrolling list"); }
    btn.addEventListener("click", function () {
      var paused = target.classList.toggle("paused");
      btn.textContent = paused ? "▶" : "II";
      btn.setAttribute("aria-label", paused ? "Play the scrolling list" : "Pause the scrolling list");
    });
  });

  // Soft glow that follows the pointer on cards.
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".card").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty("--mx", (e.clientX - r.left) + "px");
        c.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
    // Gentle parallax on the hero phones.
    var phones = document.querySelector(".hero-phones");
    if (phones) {
      window.addEventListener("pointermove", function (e) {
        var x = (e.clientX / window.innerWidth - 0.5) * 10;
        var y = (e.clientY / window.innerHeight - 0.5) * 10;
        phones.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
      }, { passive: true });
      phones.style.transition = "transform .6s cubic-bezier(.22,1,.36,1)";
    }
  }

  // Fee calculator (fees page). Same table as the app and server: once per order, on the ticket total.
  var calc = document.getElementById("calc-total");
  if (calc) {
    var out = document.getElementById("calc-out");
    var fmt = function (v) { var d = v % 1 ? 2 : 0; return "₹" + v.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d }); };
    var fee = function (t) { if (t <= 0) return 0; if (t < 100) return 4; if (t < 500) return 15; if (t <= 1000) return 18; return 26; };
    var update = function () {
      var t = parseFloat(calc.value);
      if (!isFinite(t) || t < 0) { out.innerHTML = "Enter your order's ticket total."; return; }
      var f = fee(t);
      out.innerHTML = t === 0 ? "Free order: <b>no platform fee</b>." : "Platform fee <b>" + fmt(f) + "</b>. You pay <b>" + fmt(Math.round((t + f) * 100) / 100) + "</b> in all.";
    };
    calc.addEventListener("input", update);
    update();
  }

  // Event / organizer links opened on the web: try the app on Android, else point to Play.
  var openBtn = document.getElementById("open-app");
  if (openBtn) {
    var path = location.pathname;
    var play = "https://play.google.com/store/apps/details?id=com.labs221.festora";
    if (/Android/i.test(navigator.userAgent)) {
      openBtn.href = "intent://festora.221blabs.com" + path + "#Intent;scheme=https;package=com.labs221.festora;S.browser_fallback_url=" + encodeURIComponent(play) + ";end";
    } else {
      openBtn.href = play;
    }
  }

  // Hero search: hands the words to Explore.
  var q = new URLSearchParams(location.search).get("q");
  var qOut = document.getElementById("q-echo");
  if (q && qOut) { qOut.textContent = "“" + q.slice(0, 80) + "”"; qOut.parentElement.hidden = false; }
})();
