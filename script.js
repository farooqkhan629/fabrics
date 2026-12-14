(function () {
  "use strict";

  var header = document.getElementById("header");
  var drawer = document.getElementById("drawer");
  var overlay = document.getElementById("overlay");
  var toggle = document.getElementById("menuToggle");
  var closeBtn = document.getElementById("drawerClose");
  var searchBtn = document.getElementById("searchBtn");
  var searchPanel = document.getElementById("searchPanel");
  var searchInput = document.getElementById("searchInput");
  var cartCount = document.getElementById("cartCount");

  /* ---------- side menu ---------- */
  function setMenu(open) {
    if (!drawer) return;
    drawer.classList.toggle("is-open", open);
    if (overlay) overlay.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    if (toggle) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }
    if (open && closeBtn) closeBtn.focus({ preventScroll: true });
  }

  /* ---------- search panel ---------- */
  function setSearch(open) {
    if (!searchPanel || !searchBtn) return;
    searchPanel.hidden = !open;
    searchBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open && searchInput) searchInput.focus();
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      setSearch(false);
      setMenu(true);
    });
  }
  if (closeBtn) closeBtn.addEventListener("click", function () { setMenu(false); });
  if (overlay) overlay.addEventListener("click", function () { setMenu(false); });

  if (drawer) {
    drawer.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
  }

  if (searchBtn) {
    searchBtn.addEventListener("click", function () {
      setSearch(searchPanel.hidden);
    });
  }

  document.addEventListener("click", function (e) {
    if (searchPanel && !searchPanel.hidden && header && !header.contains(e.target)) {
      setSearch(false);
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      setMenu(false);
      setSearch(false);
    }
  });

  /* ---------- shadow under the header after scrolling ---------- */
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- top banner: rotate messages ---------- */
  var msgs = document.querySelectorAll(".topbar__msg");
  if (msgs.length > 1) {
    var current = 0;
    setInterval(function () {
      msgs[current].classList.remove("is-active");
      current = (current + 1) % msgs.length;
      msgs[current].classList.add("is-active");
    }, 3800);
  }

  /* ---------- cart count ---------- */
  if (cartCount) {
    try {
      var saved = parseInt(localStorage.getItem("cartCount"), 10);
      cartCount.textContent = isNaN(saved) ? 0 : saved;
    } catch (err) {
      cartCount.textContent = 0;
    }
  }
})();


/* ==========================================================================
   COLLECTION - cards, colour circles, arrows, drag
   (paste at the VERY END of script.js)
   ========================================================================== */
(function () {
  "use strict";

  var track = document.getElementById("fcTrack");
  if (!track) return;

  var TAG = "New arrival";          /* write "" to hide the tag */
  var PRICE = "Rs.7,500.00";        /* default price for every card */
  var PRICES = {                    /* price of a single colour, e.g. black: "Rs.8,200.00" */
  };

  /*
    Each card:  [ name, photo-name, shades, start, photos ]
      shades = [light, medium, dark], each = [shade name, circle colour]
      start  = which shade is shown first (0 light, 1 medium, 2 dark)
      photos = your own photo for each shade (light, medium, dark). Use null where you have none.
               A card without "photos" uses images/photo-name-1.jpg, -2.jpg, -3.jpg
  */
  var COLORS = [
    ["Black",  "black",  [["Ash", "#8a8a8a"],      ["Charcoal", "#2e2e2e"],  ["Jet", "#0b0b0b"]],        2, [null, null, "assets/images/f1.png"]],
    ["Grey",   "grey",   [["Silver", "#c9c9c9"],   ["Slate", "#8a8d91"],     ["Graphite", "#4a4d52"]],   2, [null, null, "assets/images/f2.png"]],
    ["Blue",   "blue",   [["Sky", "#9cc3e6"],      ["Royal", "#2f5fb3"],     ["Midnight", "#14264d"]],   1, [null, null, "assets/images/f3.png"]],
    ["Green",  "green",  [["Mint", "#a8d5b5"],     ["Emerald", "#2e8b57"],   ["Forest", "#12432b"]],      2, [null, null, "assets/images/f4.png"]],
    ["Red",    "red",    [["Coral", "#e8837a"],    ["Crimson", "#c4262e"],   ["Maroon", "#6e1218"]],      2, [null, null, "assets/images/f5.png"]],
    ["White",  "white",  [["Snow", "#fbfbf8"],     ["Pearl", "#efece4"],     ["Ivory", "#e0d9c6"]],       1, [null, null, "assets/images/white.png"]], 
    ["Navy",   "navy",   [["Denim", "#6d86b3"],    ["Navy", "#1f2f5c"],      ["Ink", "#0b1230"]],         1, [null, null, "assets/images/navy.png"]],
    ["Olive",  "olive",  [["Sage", "#b5bd8f"],     ["Olive", "#7a7f3b"],     ["Moss", "#444a1f"]],        1, [null, null, "assets/images/olive.png"]],
    ["Teal",   "teal",   [["Aqua", "#9ad6d3"],     ["Teal", "#1f8a8a"],      ["Petrol", "#0e4a52"]],      1, [null, null, "assets/images/teal.png"]],
    ["Pink",   "pink",   [["Blush", "#f0c4cf"],    ["Rose", "#d4708a"],      ["Berry", "#8e2f55"]],       1, [null, null, "assets/images/white.png"]],
    ["Purple", "purple", [["Lilac", "#c6b3e0"],    ["Plum", "#7b4b94"],      ["Aubergine", "#3f1f52"]],   1, [null, null, "assets/images/white.png"]],
    ["Orange", "orange", [["Peach", "#f4bf93"],    ["Rust", "#c8661f"],      ["Burnt", "#7a3410"]],       1],
    ["Yellow", "yellow", [["Lemon", "#f2dc7c"],    ["Mustard", "#d3a21f"],   ["Ochre", "#8f6a10"]],       1],
    ["Brown",  "brown",  [["Sand", "#cdb08a"],     ["Coffee", "#7b5237"],    ["Espresso", "#3d2517"]],    1],
    ["Cream",  "cream",  [["Ecru", "#f3e9d2"],     ["Beige", "#d8c3a0"],     ["Camel", "#b58b55"]],       1]
  ];

  var CHEV_L = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  var CHEV_R = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';

  /* photo of a shade (null = keep the photo that is already shown) */
  function photoFor(c, i) {
    if (c[4]) return c[4][i] || null;
    return "images/" + c[1] + "-" + (i + 1) + ".jpg";
  }

  /* first photo to show on a card */
  function firstPhoto(c) {
    var s = c[3];
    if (c[4]) {
      for (var k = 0; k < 3; k++) { if (c[4][s] || c[4][k]) return c[4][s] || c[4][k]; }
      return "images/" + c[1] + "-" + (s + 1) + ".jpg";
    }
    return photoFor(c, s);
  }

  /* ---------- build the cards ---------- */
  var html = "";
  COLORS.forEach(function (c) {
    var slug = c[1];
    var start = c[3];
    var file = firstPhoto(c);
    var dots = "";
    c[2].forEach(function (s, i) {
      dots += '<button type="button" class="fc-dot' + (i === start ? " is-active" : "") +
        '" style="--dot:' + s[1] + '" data-i="' + i + '" aria-label="' + c[0] + " - " + s[0] + '"></button>';
    });
    html +=
      '<article class="fc-card" data-slug="' + slug + '" data-i="' + start + '">' +
        '<div class="fc-card__media">' +
          '<img class="fc-card__img" src="' + file + '" alt="' + c[0] + ' fabric" draggable="false">' +
          '<span class="fc-card__ph">' + file + '</span>' +
          '<a class="fc-card__link" href="shop.html?color=' + slug + '" aria-label="' + c[0] + ' fabric"></a>' +
          (TAG ? '<span class="fc-card__tag">' + TAG + "</span>" : "") +
          '<button type="button" class="fc-card__nav fc-card__nav--prev" aria-label="Previous shade">' + CHEV_L + "</button>" +
          '<button type="button" class="fc-card__nav fc-card__nav--next" aria-label="Next shade">' + CHEV_R + "</button>" +
        "</div>" +
        '<div class="fc-card__body">' +
          '<h3 class="fc-card__name"><a href="shop.html?color=' + slug + '">' + c[0] + "</a></h3>" +
          '<p class="fc-card__price">' + (PRICES[slug] || PRICE) + "</p>" +
          '<div class="fc-card__swatches">' + dots + '<p class="fc-card__shade">' + c[2][start][0] + "</p></div>" +
        "</div>" +
      "</article>";
  });
  track.innerHTML = html;

  /* if a photo is missing, show the neutral box with the file name */
  track.querySelectorAll(".fc-card__img").forEach(function (img) {
    img.addEventListener("error", function () { img.parentNode.classList.add("no-img"); });
  });

  var byslug = {};
  COLORS.forEach(function (c) { byslug[c[1]] = c; });

  /* show shade number i (0 light, 1 medium, 2 dark) on a card */
  function setShade(card, i) {
    var c = byslug[card.getAttribute("data-slug")];
    var s = c[2][i];
    var file = photoFor(c, i);
    var media = card.querySelector(".fc-card__media");
    if (file) {
      media.classList.remove("no-img");
      media.querySelector(".fc-card__img").src = file;
      media.querySelector(".fc-card__ph").textContent = file;
    }
    card.setAttribute("data-i", i);
    card.querySelector(".fc-card__shade").textContent = s[0];
    card.querySelectorAll(".fc-dot").forEach(function (d, n) {
      d.classList.toggle("is-active", n === i);
    });
  }

  track.addEventListener("click", function (e) {
    var card = e.target.closest(".fc-card");
    if (!card) return;
    var cur = parseInt(card.getAttribute("data-i"), 10);
    var dot = e.target.closest(".fc-dot");
    if (dot) { setShade(card, parseInt(dot.getAttribute("data-i"), 10)); return; }
    if (e.target.closest(".fc-card__nav--next")) setShade(card, (cur + 1) % 3);
    if (e.target.closest(".fc-card__nav--prev")) setShade(card, (cur + 2) % 3);
  });

  /* ---------- row arrows ---------- */
  var prev = document.getElementById("fcPrev");
  var next = document.getElementById("fcNext");

  function step() {
    var card = track.querySelector(".fc-card");
    var gap = parseFloat(getComputedStyle(track).columnGap) || 24;
    return card ? card.getBoundingClientRect().width + gap : 300;
  }

  function updateArrows() {
    if (!prev || !next) return;
    prev.disabled = track.scrollLeft <= 4;
    next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 4;
  }

  if (prev) prev.addEventListener("click", function () { track.scrollBy({ left: -step() * 2, behavior: "smooth" }); });
  if (next) next.addEventListener("click", function () { track.scrollBy({ left: step() * 2, behavior: "smooth" }); });
  track.addEventListener("scroll", updateArrows, { passive: true });
  window.addEventListener("resize", updateArrows);
  updateArrows();

  /* ---------- mouse drag (desktop) ---------- */
  var down = false, startX = 0, startLeft = 0, moved = false;

  track.addEventListener("mousedown", function (e) {
    if (e.target.closest(".fc-dot, .fc-card__nav")) return;
    down = true; moved = false;
    startX = e.pageX; startLeft = track.scrollLeft;
  });

  window.addEventListener("mousemove", function (e) {
    if (!down) return;
    var dx = e.pageX - startX;
    if (Math.abs(dx) > 5) { moved = true; track.classList.add("is-dragging"); }
    if (moved) track.scrollLeft = startLeft - dx;
  });

  window.addEventListener("mouseup", function () {
    if (!down) return;
    down = false;
    track.classList.remove("is-dragging");
  });

  track.addEventListener("dragstart", function (e) { e.preventDefault(); });
})();



/* ==========================================================================
   SUMMER SECTION - 5 images that change by themselves
   (paste at the VERY END of script.js)
   ========================================================================== */
(function () {
  "use strict";

  var track = document.getElementById("smTrack");
  var viewport = document.getElementById("smViewport");
  if (!track || !viewport) return;

  var DELAY = 3500;                 /* time between changes, in milliseconds */

  /* title, link word, photo file (put the photos in the images folder) */
  var ITEMS = [
    ["Wash & Wear", "wash-wear", "assets/images/1st.jpg"],
    ["Cotton",      "cotton",    "assets/images/2nd.jpg"],
    ["Boski",       "boski",     "assets/images/3rd.jpg"],
    ["Karandi",     "karandi",   "assets/images/4th.jpg"],
    ["Premium Blend", "blend",   "assets/images/5th.jpg"]
  ];
  var N = ITEMS.length;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var prevBtn = document.getElementById("smPrev");
  var nextBtn = document.getElementById("smNext");
  var numEl = document.getElementById("smNum");
  var barEl = document.getElementById("smBar");

  /* ---------- build the cards (+ copies of the first ones for an endless loop) ---------- */
  function cardHtml(it) {
    return '<article class="sm-card">' +
      '<img class="sm-card__img" src="' + it[2] + '" alt="' + it[0] + '" draggable="false">' +
      '<span class="sm-card__ph">' + it[2] + "</span>" +
      '<div class="sm-card__shade"></div>' +
      '<a class="sm-card__link" href="shop.html?category=' + it[1] + '">' +
        '<span class="sm-card__name">' + it[0] + "</span>" +
        '<span class="sm-card__more">View all</span>' +
      "</a>" +
    "</article>";
  }

  var html = "";
  for (var i = 0; i < N; i++) html += cardHtml(ITEMS[i]);
  for (var j = 0; j < 3; j++) html += cardHtml(ITEMS[j]);      /* copies */
  track.innerHTML = html;

  track.querySelectorAll(".sm-card__img").forEach(function (img) {
    img.addEventListener("error", function () { img.parentNode.classList.add("no-img"); });
  });

  /* ---------- slider ---------- */
  var index = 0;
  var timer = null;
  var paused = false;
  var busy = false;

  function stepSize() {
    var card = track.querySelector(".sm-card");
    var gap = parseFloat(getComputedStyle(track).columnGap) || 14;
    return card.getBoundingClientRect().width + gap;
  }

  function place(animate) {
    if (animate) track.classList.add("is-anim");
    else track.classList.remove("is-anim");
    track.style.transform = "translateX(" + (-index * stepSize()) + "px)";
  }

  function updateInfo() {
    var n = ((index % N) + N) % N + 1;
    if (numEl) numEl.textContent = (n < 10 ? "0" : "") + n;
  }

  function runBar() {
    if (!barEl) return;
    barEl.classList.remove("is-run");
    barEl.style.setProperty("--sm-time", DELAY + "ms");
    void barEl.offsetWidth;                                   /* restart the animation */
    if (!paused && !reduce) barEl.classList.add("is-run");
  }

  function go(dir) {
    if (busy) return;
    busy = true;

    if (dir > 0) {
      index += 1;
      place(true);
    } else {
      if (index === 0) {                                      /* jump to the copies, then slide back */
        index = N;
        place(false);
        void track.offsetWidth;
      }
      index -= 1;
      place(true);
    }
    updateInfo();
    runBar();

    setTimeout(function () {
      if (index >= N) {                                       /* reached the copies: jump to the start */
        index = index - N;
        place(false);
      }
      busy = false;
    }, 850);
  }

  function start() {
    stop();
    if (reduce) return;
    timer = setInterval(function () { if (!paused) go(1); }, DELAY);
    runBar();
  }

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  if (nextBtn) nextBtn.addEventListener("click", function () { go(1); start(); });
  if (prevBtn) prevBtn.addEventListener("click", function () { go(-1); start(); });

  /* pause while the mouse is over the images */
  viewport.addEventListener("mouseenter", function () { paused = true; if (barEl) barEl.classList.remove("is-run"); });
  viewport.addEventListener("mouseleave", function () { paused = false; runBar(); });

  /* swipe on touch screens */
  var sx = 0, sy = 0;
  viewport.addEventListener("touchstart", function (e) {
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  viewport.addEventListener("touchend", function (e) {
    var dx = e.changedTouches[0].clientX - sx;
    var dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { go(dx < 0 ? 1 : -1); start(); }
  }, { passive: true });

  /* keep the position correct when the screen size changes */
  window.addEventListener("resize", function () { place(false); });

  /* stop the timer when the tab is hidden */
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop(); else start();
  });

  place(false);
  updateInfo();
  start();
})();



/* ==========================================================================
   LOOKBOOK (new) - open a panel on hover / tap, fade-in on scroll
   ========================================================================== */
(function () {
  "use strict";

  var section = document.getElementById("styles");
  var row = document.getElementById("lkRow");
  if (!section || !row) return;

  var panels = [].slice.call(row.querySelectorAll(".lk__panel"));
  var canHover = window.matchMedia && window.matchMedia("(hover: hover)").matches;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function open(p) {
    panels.forEach(function (x) { x.classList.toggle("is-active", x === p); });
  }

  /* while a panel is sliding open, panels move under the mouse - so hover is paused for a moment
     and then the panel that is really under the mouse is opened */
  var locked = false, mx = -1, my = -1;

  function hoverOpen(p) {
    if (locked || p.classList.contains("is-active")) return;
    open(p);
    locked = true;
    setTimeout(function () {
      locked = false;
      if (mx < 0) return;
      var el = document.elementFromPoint(mx, my);
      var q = el && el.closest ? el.closest(".lk__panel") : null;
      if (q) hoverOpen(q);
    }, 850);
  }

  row.addEventListener("mousemove", function (e) { mx = e.clientX; my = e.clientY; });
  row.addEventListener("mouseleave", function () { mx = -1; my = -1; });

  panels.forEach(function (p) {
    p.addEventListener("click", function () { open(p); });
    p.addEventListener("focus", function () { open(p); });
    if (canHover) p.addEventListener("mouseenter", function () { hoverOpen(p); });
  });

  /* fade-in when scrolled into view */
  if ("IntersectionObserver" in window && !reduce) {
    section.classList.add("is-ready");
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { section.classList.add("is-in"); io.disconnect(); }
    }, { threshold: 0.15 });
    io.observe(section);
  }
})();


/* ==========================================================================
   WHY GULJEE - fade-in on scroll
   ========================================================================== */
(function () {
  "use strict";
  var section = document.getElementById("why");
  if (!section) return;
  var items = section.querySelectorAll(".why__item");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!("IntersectionObserver" in window) || reduce) return;
  section.classList.add("is-ready");
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    });
  }, { threshold: 0.2 });
  items.forEach(function (el) { io.observe(el); });
})();


/* ==========================================================================
   DUO - fade-in on scroll
   ========================================================================== */
(function () {
  "use strict";
  var section = document.getElementById("duo");
  if (!section) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!("IntersectionObserver" in window) || reduce) return;

  section.classList.add("is-ready");
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    });
  }, { threshold: 0.15 });
  section.querySelectorAll(".duo__text, .duo__fig").forEach(function (el) { io.observe(el); });
})();



/* ==========================================================================
   CUSTOMER REVIEWS + NEWSLETTER
   ========================================================================== */
(function () {
  "use strict";

  /* >>> Write your WhatsApp number here: country code + number, no + and no spaces (e.g. 923001234567) */
  var WHATSAPP = "923000000000";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canReveal = "IntersectionObserver" in window && !reduce;

  /* ---------- fade-in on scroll ---------- */
  function reveal(section, targets) {
    if (!section || !canReveal) return;
    section.classList.add("is-ready");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.15 });
    section.querySelectorAll(targets).forEach(function (el) { io.observe(el); });
  }

  /* ---------- reviews slider ---------- */
  var rev = document.getElementById("reviews");
  var track = document.getElementById("revTrack");
  if (rev && track) {
    reveal(rev, ".rev__head, .rev__track");

    var prev = document.getElementById("revPrev");
    var next = document.getElementById("revNext");

    var step = function () {
      var card = track.querySelector(".rev__card");
      var gap = parseFloat(getComputedStyle(track).columnGap) || 20;
      return card ? card.getBoundingClientRect().width + gap : 320;
    };
    var update = function () {
      if (!prev || !next) return;
      prev.disabled = track.scrollLeft <= 4;
      next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 4;
    };

    if (prev) prev.addEventListener("click", function () { track.scrollBy({ left: -step(), behavior: "smooth" }); });
    if (next) next.addEventListener("click", function () { track.scrollBy({ left: step(), behavior: "smooth" }); });
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();

    /* mouse drag (desktop) */
    var down = false, startX = 0, startLeft = 0, moved = false;
    track.addEventListener("mousedown", function (e) {
      down = true; moved = false; startX = e.pageX; startLeft = track.scrollLeft;
    });
    window.addEventListener("mousemove", function (e) {
      if (!down) return;
      var dx = e.pageX - startX;
      if (Math.abs(dx) > 5) { moved = true; track.classList.add("is-dragging"); }
      if (moved) track.scrollLeft = startLeft - dx;
    });
    window.addEventListener("mouseup", function () {
      if (!down) return;
      down = false;
      track.classList.remove("is-dragging");
    });
  }

  /* ---------- newsletter ---------- */
  var nl = document.getElementById("newsletter");
  if (nl) {
    reveal(nl, ".nl__inner");

    var form = document.getElementById("nlForm");
    var email = document.getElementById("nlEmail");
    var msg = document.getElementById("nlMsg");

    if (form && email && msg) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var v = email.value.trim();
        var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
        if (!ok) {
          msg.textContent = "Please enter a valid email address.";
          msg.classList.add("is-error");
          email.focus();
          return;
        }
        msg.classList.remove("is-error");
        msg.textContent = "Thank you! Opening WhatsApp to confirm...";
        var text = "Hello GulJee Fabric, please keep me updated about new arrivals and offers. My email: " + v;
        window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(text), "_blank", "noopener");
        form.reset();
      });
    }
  }
})();


/* ==========================================================================
   FOOTER - current year
   ========================================================================== */
(function () {
  "use strict";
  var year = document.getElementById("ftYear");
  if (year) year.textContent = new Date().getFullYear();
})();