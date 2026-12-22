/* Festora website: small progressive enhancements. Every page still reads fine without this file.
   Live events on /explore come straight from the app's public Firestore events (read-only, no key needed),
   filtered with the same rule the app uses (Festora.kt isPublic). */
(function () {
  var doc = document.documentElement;
  doc.classList.add("js");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hover = window.matchMedia && window.matchMedia("(hover: hover)").matches;
  var PLAY = "https://play.google.com/store/apps/details?id=com.labs221.festora";

  // Header turns to glass once you scroll.
  var header = document.querySelector(".header");
  function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 12); }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Account link: "Sign in", or the person's first name once they have signed in on this browser (set by account.js).
  try {
    var me = localStorage.getItem("festora:name");
    if (me) document.querySelectorAll("a[data-account]").forEach(function (a) { a.textContent = me.slice(0, 20); a.href = "/account"; });
  } catch (e) {}

  // The owner asked for right-click and the Inspect shortcuts to be off. This only discourages casual looking: a browser's
  // own menu still opens Inspect. Security never depends on it; the database rules and the server decide everything.
  doc.addEventListener("contextmenu", function (e) {
    if (!e.target.closest("a, input, textarea") && !String(window.getSelection())) e.preventDefault();
  });
  document.addEventListener("keydown", function (e) {
    var k = String(e.key).toLowerCase(), c = e.code;
    if (k === "f12" || (e.ctrlKey && e.shiftKey && /^Key[IJC]$/.test(c)) || (e.metaKey && e.altKey && /^Key[IJCU]$/.test(c)) || (e.ctrlKey && !e.shiftKey && !e.altKey && c === "KeyU")) e.preventDefault();
  });

  // Mobile menu.
  var burger = document.querySelector(".burger");
  function closeMenu() { document.body.classList.remove("menu-open"); if (burger) burger.setAttribute("aria-expanded", "false"); }
  if (burger) {
    burger.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.querySelectorAll(".drawer a").forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  }

  // Reveal sections as they come into view.
  var io = null;
  if ("IntersectionObserver" in window && !reduce) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
  }
  function watch(root) {
    (root || document).querySelectorAll(".reveal:not(.in)").forEach(function (el) { if (io) io.observe(el); else el.classList.add("in"); });
  }
  watch();

  // Hero light bars, like stage lights breathing to music.
  var lights = document.querySelector(".lights");
  if (lights) {
    var n = window.innerWidth < 700 ? 26 : 56;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < n; i++) {
      var b = document.createElement("i");
      var t = i / (n - 1);
      var hill = Math.max(0, 1 - Math.abs(t - 0.72) * 2.1);
      b.style.setProperty("--h", Math.round(30 + Math.random() * 30 + hill * 45) + "%");
      b.style.setProperty("--d", (1.8 + Math.random() * 2.6).toFixed(2) + "s");
      b.style.setProperty("--dl", (-Math.random() * 4).toFixed(2) + "s");
      b.style.setProperty("--o", (0.25 + hill * 0.75).toFixed(2));
      frag.appendChild(b);
    }
    lights.appendChild(frag);
  }

  // Marquee pause button.
  document.querySelectorAll("[data-pause]").forEach(function (btn) {
    var target = document.getElementById(btn.getAttribute("data-pause"));
    if (!target) return;
    if (reduce) { target.classList.add("paused"); btn.textContent = "▶"; }
    btn.addEventListener("click", function () {
      var paused = target.classList.toggle("paused");
      btn.textContent = paused ? "▶" : "II";
      btn.setAttribute("aria-label", paused ? "Play the scrolling list" : "Pause the scrolling list");
    });
  });

  // Glow that follows the pointer on cards, and depth on the hero phones.
  if (!reduce && hover) {
    document.addEventListener("pointermove", function (e) {
      var c = e.target.closest && e.target.closest(".card");
      if (!c) return;
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", (e.clientX - r.left) + "px");
      c.style.setProperty("--my", (e.clientY - r.top) + "px");
    }, { passive: true });
    var layers = document.querySelectorAll("[data-depth]");
    if (layers.length) {
      window.addEventListener("pointermove", function (e) {
        var x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
        layers.forEach(function (l) {
          var d = parseFloat(l.getAttribute("data-depth"));
          l.style.transform = "translate3d(" + (x * d).toFixed(1) + "px," + (y * d).toFixed(1) + "px,0)";
        });
      }, { passive: true });
    }
  }

  // The ticket turns on its own; tap it to flip it yourself.
  var flip = document.querySelector(".tflip");
  if (flip) {
    var side = 0;
    flip.addEventListener("click", function () {
      side = side ? 0 : 1;
      flip.classList.add("manual");
      flip.style.transform = side ? "rotateY(180deg) rotateX(6deg)" : "rotateY(0deg) rotateX(6deg)";
    });
  }

  // Fee calculator. Same rule as the app and server: once per order, on the ticket total (₹4 under ₹100, else ₹10 + 2.5%).
  var calc = document.getElementById("calc-total");
  if (calc) {
    var out = document.getElementById("calc-out");
    var fmt = function (v) { var d = v % 1 ? 2 : 0; return "₹" + v.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d }); };
    var fee = function (t) { if (t <= 0) return 0; if (t < 100) return 4; return Math.round((10 + 0.025 * t) * 100) / 100; };
    var update = function () {
      var t = parseFloat(calc.value);
      if (!isFinite(t) || t < 0) { out.textContent = "Enter your order's ticket total."; return; }
      var f = fee(t);
      out.innerHTML = t === 0 ? "Free order: <b>no platform fee</b>." : "Platform fee <b>" + fmt(f) + "</b>. You pay <b>" + fmt(Math.round((t + f) * 100) / 100) + "</b> in all.";
    };
    calc.addEventListener("input", update);
    update();
  }

  // Event and organizer links opened on the web. On Android this goes straight on: to the app if it is installed,
  // otherwise to Festora's Google Play page. Elsewhere (iPhone, computer) the page stays and the buttons lead to Google Play.
  var openBtn = document.getElementById("open-app"), android = false, link = null, play = PLAY;
  if (openBtn) {
    // With "Desktop site" ticked, an Android phone calls itself a Linux computer; its main pointer is still a finger.
    android = /Android/i.test(navigator.userAgent) ||
      (/X11; Linux/i.test(navigator.userAgent) && navigator.maxTouchPoints > 0 && window.matchMedia("(pointer: coarse)").matches);
    // A note for Google Play saying which page was shared, so the app opens it right after installing.
    // The app reads it in data/InstallLink.kt; keep the words "shared_link", "event_" and "organizer_" the same there.
    link = /^\/(event|organizer)s\/([A-Za-z0-9_-]{1,128})$/.exec(location.pathname);
    play = link ? PLAY + "&referrer=" + encodeURIComponent("utm_source=festora&utm_medium=shared_link&utm_content=" + link[1] + "_" + link[2]) : PLAY;
    document.querySelectorAll('a[href="' + PLAY + '"]').forEach(function (a) { a.href = play; });
    var inApp = "intent://festora.221blabs.com" + location.pathname + "#Intent;scheme=https;package=com.labs221.festora;S.browser_fallback_url=" + encodeURIComponent(play) + ";end";
    openBtn.href = android ? inApp : play;
    // Once per link and tab, so Back from Google Play returns here instead of bouncing the person out again.
    var key = "opened:" + location.pathname, seen = false;
    try { seen = !!sessionStorage.getItem(key); sessionStorage.setItem(key, "1"); } catch (e) {}
    // Someone browsing this website wants to look at the event first, so only links from outside go straight to the app.
    var browsing = document.referrer.indexOf(location.origin + "/") === 0;
    if (android && !seen && !browsing && link) {
      location.replace(inApp);
      // Browsers inside other apps may ignore the line above: go to Google Play if we are still on screen.
      setTimeout(function () { if (document.visibilityState === "visible") location.href = play; }, 1800);
    }
  }

  // ---------------------------------------------------------------- reading events (public, read-only)
  var DB = "https://firestore.googleapis.com/v1/projects/festora-221blabsdotcom/databases/(default)/documents";
  // Only what the pages show. Contact details and the rest of an event are never downloaded here.
  var FIELDS = ["title", "status", "approvalStatus", "isPublished", "published", "isDemo", "startDate", "endDate", "dateTime", "venue", "venueType", "category", "categories", "tags", "shortDescription", "description", "organizationName", "organizerCity", "coverImage", "bannerImage", "image", "passes", "price", "isPaid"];
  var TEST_NAMES = ["sujit hbd", "221b conference", "test event"];
  var BAD_STATUS = ["draft", "pending", "rejected", "cancelled", "suspended", "removed"];
  function val(f) {
    if (!f) return null;
    if ("stringValue" in f) return f.stringValue;
    if ("booleanValue" in f) return f.booleanValue;
    if ("integerValue" in f) return Number(f.integerValue);
    if ("doubleValue" in f) return f.doubleValue;
    if ("timestampValue" in f) return f.timestampValue;
    if ("nullValue" in f) return null;
    if ("arrayValue" in f) return (f.arrayValue.values || []).map(val);
    if ("mapValue" in f) { var o = {}, m = f.mapValue.fields || {}; for (var k in m) o[k] = val(m[k]); return o; }
    return null;
  }
  function toEvent(d) {
    var o = {}, f = d.fields || {};
    for (var k in f) o[k] = val(f[k]);
    o.id = d.name.split("/").pop();
    return o;
  }
  function isPublic(e) {
    if (e.isPublished === false || e.published === false) return false;
    if (e.approvalStatus && e.approvalStatus !== "approved") return false;
    if (BAD_STATUS.indexOf(String(e.status || "").toLowerCase()) >= 0) return false;
    if (e.isDemo) return false;
    var t = String(e.title || "").toLowerCase();
    if (TEST_NAMES.some(function (x) { return t.indexOf(x) >= 0; })) return false;
    var end = Date.parse(e.endDate || (e.dateTime && e.dateTime.endDate) || e.startDate || "");
    return isFinite(end) ? end >= Date.now() - 3 * 3600e3 : true;
  }
  function online(e) { return (e.venue && e.venue.type === "online") || e.venueType === "online"; }
  function cats(e) { return [].concat(e.category || [], e.categories || [], e.tags || []).map(function (c) { return String(c).toLowerCase(); }); }
  function priceOf(e) {
    var ps = (e.passes || []).map(function (p) { return Number(p && p.price) || 0; });
    var paid = ps.filter(function (p) { return p > 0; });
    if (paid.length && paid.length === ps.length) return "From ₹" + Math.min.apply(null, paid).toLocaleString("en-IN");
    if (paid.length) return "Free · paid passes too";
    if (!ps.length && e.isPaid && Number(e.price) > 0) return "From ₹" + Number(e.price).toLocaleString("en-IN");
    return "Free";
  }
  var DF = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }


  // ---------------------------------------------------------------- one event, on /events/<id>
  var eventBox = document.getElementById("event");
  if (eventBox && link && link[1] === "event") {
    fetch(DB + "/events/" + link[2] + "?" + FIELDS.map(function (f) { return "mask.fieldPaths=" + f; }).join("&"))
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { var e = toEvent(d); if (isPublic(e)) showEvent(e); })
      .catch(function () {}); // the "Open in the app" card stays
  }
  // Descriptions are saved with simple formatting tags. Read them in a separate, inactive document (nothing in it can run
  // or load) and keep only the words and line breaks.
  function plain(html) {
    var d = new DOMParser().parseFromString(String(html || ""), "text/html");
    d.querySelectorAll("script, style, template").forEach(function (n) { n.remove(); });
    d.querySelectorAll("li").forEach(function (n) { n.prepend("\u2022 "); });
    d.querySelectorAll("br").forEach(function (n) { n.replaceWith("\n"); });
    d.querySelectorAll("p, li, div, h1, h2, h3, h4, ul, ol").forEach(function (n) { n.append("\n"); });
    return d.body.textContent.replace(/\n{3,}/g, "\n\n").trim();
  }
  function showEvent(e) {
    var price = priceOf(e), start = Date.parse(e.startDate || (e.dateTime && e.dateTime.startDate) || "");
    var pic = el("div", "pic"), src = e.coverImage || e.bannerImage || e.image;
    if (src && /^https:\/\//.test(src)) {
      var img = el("img"); img.src = src; img.alt = "Poster for " + (e.title || "this event"); img.referrerPolicy = "no-referrer"; pic.appendChild(img);
    }
    var info = el("div", "about");
    if (e.category) info.appendChild(el("span", "kicker", e.category));
    info.appendChild(el("h1", null, e.title || "Untitled event"));
    if (e.organizationName) info.appendChild(el("p", "muted", "By " + e.organizationName));
    var facts = el("ul", "facts");
    if (isFinite(start)) facts.appendChild(el("li", null, DF.format(start)));
    facts.appendChild(el("li", null, online(e) ? "Online" : [e.venue && e.venue.name, e.venue && e.venue.address].filter(Boolean).join(", ") || e.organizerCity || "Place in the app"));
    facts.appendChild(el("li", null, price));
    info.appendChild(facts);
    var btns = el("div", "btns");
    var go = el("a", "btn btn-primary", price === "Free" ? "Register in the app" : "Get tickets in the app"); go.href = openBtn.href; go.rel = "noopener";
    var get = el("a", "btn btn-ghost", "Get Festora"); get.href = play; get.rel = "noopener";
    btns.appendChild(go); if (android) btns.appendChild(get); info.appendChild(btns);
    info.appendChild(el("p", "small muted", "Registering and paying happen in the Festora app for Android. Use the same account there."));
    var text = plain(e.description) || plain(e.shortDescription);
    if (text) { info.appendChild(el("h2", null, "About")); info.appendChild(el("p", "desc", text.slice(0, 5000))); }
    eventBox.appendChild(pic); eventBox.appendChild(info);
    eventBox.hidden = false;
    document.getElementById("open-wrap").hidden = true;
    document.title = (e.title || "Event") + " | Festora";
  }

  // ---------------------------------------------------------------- live events on /explore
  var list = document.getElementById("events");
  if (!list) return;

  var KINDS = {
    all: { label: "Everything" },
    comedy: { label: "Comedy", kw: /comedy|stand[\s-]?up|open mic|improv|roast/ },
    music: { label: "Music", kw: /music|concert|gig|\bjam\b|\bdj\b|band|rhythm|singing|karaoke/ },
    parties: { label: "Parties", kw: /party|rave|night out|bash/ },
    fests: { label: "Fests", kw: /\bfest\b|festival|carnival|fiesta|utsav/ },
    hackathons: { label: "Hackathons", cats: ["hackathon"], kw: /hack/ },
    workshops: { label: "Workshops", cats: ["workshop"], kw: /workshop|bootcamp|masterclass|class\b/ },
    talks: { label: "Talks & conferences", cats: ["conference"], kw: /summit|conference|talk|keynote|panel/ },
    meetups: { label: "Meetups", cats: ["social"], kw: /meetup|meet-up|community|club|social/ },
    sports: { label: "Sports", cats: ["sports"], kw: /sport|cricket|football|run\b|marathon|turf|badminton|track meet/ },
    competitions: { label: "Competitions", cats: ["competition"], kw: /competition|contest|quiz|battle|tournament/ },
    entertainment: { label: "Entertainment", cats: ["entertainment"] },
    online: { label: "Online", online: true }
  };

  var params = new URLSearchParams(location.search);
  var kind = KINDS[params.get("kind")] ? params.get("kind") : "all";
  var q = (params.get("q") || "").trim().slice(0, 80);
  var chips = document.getElementById("kinds");
  var when = "";
  // Day filters, in India time: today, this Saturday and Sunday, the next 7 days, and free events.
  var IST = 330 * 60e3;
  function istDay(t) { return Math.floor((t + IST) / 864e5); }
  function inWhen(e) {
    if (!when) return true;
    if (when === "free") return priceOf(e) === "Free";
    var start = Date.parse(e.startDate || (e.dateTime && e.dateTime.startDate) || "");
    var end = Date.parse(e.endDate || (e.dateTime && e.dateTime.endDate) || "") || start;
    if (!isFinite(start)) return false;
    var today = istDay(Date.now()), a = istDay(start), b = istDay(end);
    var from = today, to = today;
    if (when === "week") to = today + 6;
    if (when === "weekend") { var dow = (today + 4) % 7; from = today + ((6 - dow + 7) % 7); to = from + 1; if (dow === 0) { from = today; to = today; } }
    return a <= to && b >= from;
  }
  (function labelDays() {
    var f = function (t) { return new Intl.DateTimeFormat("en-IN", { day: "numeric", timeZone: "Asia/Kolkata" }).format(t); };
    var now = Date.now(), dow = new Date(now + IST).getUTCDay();
    var sat = now + ((6 - dow + 7) % 7) * 864e5, sun = dow === 0 ? now : sat + 864e5;
    var set = function (id, txt) { var n = document.getElementById(id); if (n) n.textContent = txt; };
    set("w-today", f(now));
    set("w-weekend", dow === 0 ? f(now) : f(sat) + "–" + f(sun));
    set("w-week", f(now) + "–" + f(now + 6 * 864e5));
  })();
  var whenNav = document.getElementById("when");
  if (whenNav) whenNav.querySelectorAll("button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      when = when === btn.dataset.when ? "" : btn.dataset.when;
      whenNav.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x.dataset.when === when); x.setAttribute("aria-pressed", x.dataset.when === when); });
      if (cache) render(cache);
    });
  });
  var title = document.getElementById("ev-title");
  var qInput = document.getElementById("ev-q");
  if (qInput) qInput.value = q;

  function matches(e, k) {
    var K = KINDS[k];
    if (k === "all") return true;
    if (K.online) return online(e);
    var c = cats(e);
    if (K.cats && K.cats.some(function (x) { return c.indexOf(x) >= 0; })) return true;
    if (K.kw) return K.kw.test([e.title, e.shortDescription, c.join(" ")].join(" ").toLowerCase());
    return false;
  }
  function search(e) {
    if (!q) return true;
    var hay = [e.title, e.organizationName, e.venue && e.venue.name, e.venue && e.venue.address, e.organizerCity, cats(e).join(" ")].join(" ").toLowerCase();
    return q.toLowerCase().split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
  }
  function card(e, i) {
    var a = el("a", "ev"); a.href = "/events/" + encodeURIComponent(e.id); a.style.animationDelay = (i * 0.06) + "s";
    var pic = el("div", "pic");
    var src = e.coverImage || e.bannerImage || e.image;
    if (src && /^https:\/\//.test(src)) {
      var img = el("img"); img.src = src; img.alt = ""; img.loading = "lazy"; img.decoding = "async"; img.referrerPolicy = "no-referrer"; pic.appendChild(img);
    }
    var price = priceOf(e); pic.appendChild(el("span", "price" + (price === "Free" ? " free" : ""), price));
    a.appendChild(pic);
    var info = el("div", "info");
    info.appendChild(el("b", null, e.title || "Untitled event"));
    var start = Date.parse(e.startDate || (e.dateTime && e.dateTime.startDate) || "");
    if (isFinite(start)) info.appendChild(el("span", null, DF.format(start)));
    info.appendChild(el("span", null, online(e) ? "Online" : ((e.venue && (e.venue.name || e.venue.address)) || e.organizerCity || "")));
    if (e.category) info.appendChild(el("em", "cat", e.category));
    a.appendChild(info);
    return a;
  }

  function render(all) {
    var shown = all.filter(function (e) { return matches(e, kind) && search(e) && inWhen(e); });
    shown.sort(function (x, y) { return (Date.parse(x.startDate) || 0) - (Date.parse(y.startDate) || 0); });
    list.textContent = "";
    if (title) title.textContent = (q ? "“" + q + "” in " : "") + KINDS[kind].label.toLowerCase();
    if (!shown.length) {
      var box = el("div", "empty");
      box.appendChild(el("h3", null, kind === "all" && !q && !when ? "Nothing on the calendar right now" : when ? "Nothing on then yet" : "Nothing in " + KINDS[kind].label.toLowerCase() + " yet"));
      box.appendChild(el("p", null, "New events go live in the app as soon as Festora approves them. Get the app to see them first, or host one yourself."));
      var bb = el("div", "btns");
      var g = el("a", "btn btn-primary", "Get Festora"); g.href = PLAY; g.rel = "noopener";
      var h = el("a", "btn btn-ghost", "Host an event"); h.href = "/for-organizers";
      bb.appendChild(g); bb.appendChild(h); box.appendChild(bb); list.appendChild(box);
      list.classList.add("is-empty");
      return;
    }
    list.classList.remove("is-empty");
    shown.forEach(function (e, i) { list.appendChild(card(e, i)); });
  }

  if (chips) {
    chips.textContent = "";
    Object.keys(KINDS).forEach(function (k) {
      var c = el("a", "chip" + (k === kind ? " on" : ""), KINDS[k].label);
      c.href = "/explore" + (k === "all" ? "" : "?kind=" + k);
      if (k === kind) c.setAttribute("aria-current", "true");
      c.addEventListener("click", function (ev) {
        ev.preventDefault(); kind = k;
        chips.querySelectorAll(".chip").forEach(function (x) { x.classList.remove("on"); x.removeAttribute("aria-current"); });
        c.classList.add("on"); c.setAttribute("aria-current", "true");
        history.replaceState(null, "", c.href + (q ? (k === "all" ? "?" : "&") + "q=" + encodeURIComponent(q) : ""));
        if (cache) render(cache);
      });
      chips.appendChild(c);
    });
  }
  var cache = null;
  var form = document.getElementById("ev-search");
  if (form && qInput) form.addEventListener("submit", function (ev) { ev.preventDefault(); q = qInput.value.trim().slice(0, 80); if (cache) render(cache); });

  for (var s = 0; s < 4; s++) list.appendChild(el("div", "skeleton"));
  fetch(DB + ":runQuery", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ structuredQuery: { select: { fields: FIELDS.map(function (f) { return { fieldPath: f }; }) }, from: [{ collectionId: "events" }], where: { fieldFilter: { field: { fieldPath: "status" }, op: "EQUAL", value: { stringValue: "published" } } }, limit: 300 } })
  }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (rows) {
      cache = rows.filter(function (r) { return r.document; }).map(function (r) { return toEvent(r.document); }).filter(isPublic);
      render(cache);
    })
    .catch(function () {
      list.textContent = "";
      var box = el("div", "empty");
      box.appendChild(el("h3", null, "Couldn’t load events just now"));
      box.appendChild(el("p", null, "Every event is in the Festora app. Open it to browse what’s on."));
      var g = el("a", "btn btn-primary", "Open Festora"); g.href = PLAY; box.appendChild(g); list.appendChild(box);
    });
})();
