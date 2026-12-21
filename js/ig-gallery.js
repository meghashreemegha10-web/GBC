/* Global Brand Creaters: auto-rotating Instagram gallery. Images come from gallery.json. */
(function () {
  "use strict";
  var galleryCleanup = null;

  function initIgGallery() {
    if (galleryCleanup) {
      galleryCleanup();
      galleryCleanup = null;
    }

    var root = document.querySelector(".ig-carousel");
    if (!root || root.dataset.igInit === "true") return;
    root.dataset.igInit = "true";

    var section = root.closest("section");
    var track = root.querySelector(".ig-track");
    var viewport = root.querySelector(".ig-viewport");
    var dotsWrap = root.querySelector(".ig-dots");
    var prev = root.querySelector(".ig-prev");
    var next = root.querySelector(".ig-next");
    var INTERVAL = 3000;
    var items = [], slides = [], dots = [], index = 0, per = 3, timer = null, paused = false;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function shuffle(a) {
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    }
    function perView() {
      var w = window.innerWidth;
      return w <= 640 ? 1 : w <= 960 ? 2 : 3;
    }
    function maxIndex() { return Math.max(0, items.length - per); }

    function loadImg(i) {
      var s = slides[i];
      if (!s) return;
      var img = s.querySelector("img");
      if (img && !img.getAttribute("src")) {
        img.setAttribute("src", img.getAttribute("data-src"));
        if (img.getAttribute("data-srcset")) img.setAttribute("srcset", img.getAttribute("data-srcset"));
      }
    }
    function loadAround() {
      for (var k = index - 1; k <= index + per + 1; k++) {
        loadImg((k + items.length) % items.length);
      }
    }

    function render() {
      track.style.transform = "translateX(" + (-index * 100 / per) + "%)";
      var activeIdx = per === 1 ? index : per === 2 ? index : index + 1;
      slides.forEach(function (s, i) {
        var visible = i >= index && i < index + per;
        s.classList.toggle("is-active", i === Math.min(activeIdx, items.length - 1));
        s.setAttribute("aria-hidden", visible ? "false" : "true");
        var c = s.querySelector(".ig-card");
        if (c) c.tabIndex = visible ? 0 : -1;
      });
      dots.forEach(function (d, i) { d.setAttribute("aria-selected", i === index ? "true" : "false"); });
      loadAround();
    }
    function go(i) {
      var m = maxIndex();
      var prevIndex = index;
      if (i > m) i = 0;
      if (i < 0) i = m;
      index = i;
      render();
      if (!reduce && slides.length) {
        var enteringIdx = index > prevIndex || (prevIndex === m && index === 0)
          ? Math.min(index + per - 1, slides.length - 1)
          : index;
        var enteringSlide = slides[enteringIdx];
        if (enteringSlide) {
          enteringSlide.classList.remove("is-slide-left-enter");
          void enteringSlide.offsetWidth;
          enteringSlide.classList.add("is-slide-left-enter");
        }
      }
    }
    function start() {
      stop();
      if (reduce || items.length <= per) return;
      timer = setInterval(function () { if (!paused && !document.hidden) go(index + 1); }, INTERVAL);
    }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    function restart() { start(); }

    function buildDots() {
      dotsWrap.innerHTML = "";
      dots = [];
      for (var i = 0; i <= maxIndex(); i++) {
        var d = document.createElement("button");
        d.type = "button";
        d.className = "ig-dot";
        d.setAttribute("role", "tab");
        d.setAttribute("aria-label", "Show image " + (i + 1));
        (function (n) { d.addEventListener("click", function () { go(n); restart(); }); })(i);
        dotsWrap.appendChild(d);
        dots.push(d);
      }
    }

    function openLightbox(item) {
      var lb = document.getElementById("lightbox");
      if (!lb) { window.open(item.full, "_blank", "noopener"); return; }
      var img = lb.querySelector("img"), cap = lb.querySelector(".lightbox-caption");
      img.src = item.full;
      img.alt = item.alt || "";
      if (cap) cap.textContent = item.title || "";
      lb.hidden = false;
      document.body.style.overflow = "hidden";
      var c = lb.querySelector(".lightbox-close");
      if (c) c.focus();
    }

    function build(data) {
      items = shuffle((data && data.items ? data.items : []).filter(function (x) { return x && x.src; }));
      if (!items.length) { if (section) section.classList.add("is-empty"); return; }
      track.innerHTML = "";
      slides = items.map(function (it, i) {
        var fig = document.createElement("figure");
        fig.className = "ig-slide";
        fig.setAttribute("role", "group");
        fig.setAttribute("aria-roledescription", "slide");
        fig.setAttribute("aria-label", (i + 1) + " of " + items.length);
        var card = document.createElement("div");
        card.className = "ig-card";
        card.setAttribute("role", "button");
        card.setAttribute("aria-label", "Enlarge: " + (it.title || "Instagram post"));
        var img = document.createElement("img");
        img.alt = it.alt || it.title || "Global Brand Creaters Instagram post";
        img.width = 720; img.height = 900;
        img.decoding = "async";
        img.setAttribute("data-src", it.src);
        if (it.srcset) {
          img.setAttribute("data-srcset", it.srcset);
          img.setAttribute("sizes", "(max-width: 640px) 92vw, (max-width: 960px) 45vw, 31vw");
        }
        img.addEventListener("load", function () { img.classList.add("is-loaded"); });
        card.appendChild(img);
        if (it.title) {
          var cap = document.createElement("figcaption");
          var sp = document.createElement("span"); sp.textContent = it.title; cap.appendChild(sp);
          if (it.label) { var em = document.createElement("em"); em.textContent = it.label; cap.appendChild(em); }
          card.appendChild(cap);
        }
        card.addEventListener("click", function () { openLightbox(it); });
        card.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(it); }
        });
        fig.appendChild(card);
        track.appendChild(fig);
        return fig;
      });
      per = perView();
      root.style.setProperty("--ig-per", per);
      track.style.setProperty("--ig-per", per);
      buildDots();
      index = 0;
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (entries) {
          if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); render(); start(); }
        }, { rootMargin: "400px 0px" });
        io.observe(root);
        track.style.transform = "translateX(0)";
      } else { render(); start(); }
    }

    prev.addEventListener("click", function () { go(index - 1); restart(); });
    next.addEventListener("click", function () { go(index + 1); restart(); });
    root.addEventListener("mouseenter", function () { paused = true; });
    root.addEventListener("mouseleave", function () { paused = false; });
    root.addEventListener("focusin", function () { paused = true; });
    root.addEventListener("focusout", function () { paused = false; });
    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { go(index - 1); restart(); }
      if (e.key === "ArrowRight") { go(index + 1); restart(); }
    });

    var x0 = null, y0 = null;
    viewport.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; paused = true; }, { passive: true });
    viewport.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { go(index + (dx < 0 ? 1 : -1)); restart(); }
      x0 = null; paused = false;
    }, { passive: true });

    var rt;
    var onResize = function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        var p = perView();
        if (p !== per && items.length) {
          per = p;
          root.style.setProperty("--ig-per", per);
          track.style.setProperty("--ig-per", per);
          buildDots();
          go(Math.min(index, maxIndex()));
          start();
        }
      }, 150);
    };
    window.addEventListener("resize", onResize);

    galleryCleanup = function () {
      stop();
      clearTimeout(rt);
      window.removeEventListener("resize", onResize);
    };

    var src = root.getAttribute("data-src") || "gallery.json";
    fetch(src + "?v=" + Math.floor(Date.now() / 600000), { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(build)
      .catch(function () { if (section) section.classList.add("is-empty"); });
  }

  if (!window.__gbcIgEventsBound) {
    window.__gbcIgEventsBound = true;
    document.addEventListener("astro:before-swap", function () {
      if (galleryCleanup) {
        galleryCleanup();
        galleryCleanup = null;
      }
    });
    document.addEventListener("astro:page-load", initIgGallery);
  }
  initIgGallery();
})();
