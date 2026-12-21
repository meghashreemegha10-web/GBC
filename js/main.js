(function () {
  "use strict";

  var cleanupFns = [];

  function runCleanup() {
    while (cleanupFns.length) {
      try {
        cleanupFns.pop()();
      } catch (e) { }
    }
  }

  function closeLightbox() {
    var lightbox = document.getElementById("lightbox");
    var lightboxImg = lightbox ? lightbox.querySelector("img") : null;
    if (!lightbox || !lightboxImg) return;
    lightbox.hidden = true;
    lightboxImg.src = "";
    document.body.style.overflow = "";
  }

  if (!window.__gbcEscBound) {
    window.__gbcEscBound = true;
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeLightbox();
    });
  }

  function initSite() {
    var mainEl = document.getElementById("main");
    if (mainEl && mainEl.dataset.gbcInit === "true") return;
    if (mainEl) mainEl.dataset.gbcInit = "true";

    runCleanup();

    var header = document.querySelector(".site-header");
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("site-nav");
    var form = document.getElementById("site-visit-form");
    var success = document.getElementById("form-success");
    var lightbox = document.getElementById("lightbox");
    var lightboxImg = lightbox ? lightbox.querySelector("img") : null;
    var lightboxCaption = lightbox ? lightbox.querySelector(".lightbox-caption") : null;
    var lightboxClose = lightbox ? lightbox.querySelector(".lightbox-close") : null;

    /* Mobile nav */
    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var open = nav.classList.toggle("open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      });

      nav.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
          nav.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.setAttribute("aria-label", "Open menu");
        });
      });
    }

    /* Soft header elevation, scroll progress bar & hero WhatsApp float visibility */
    var scrollProgress = document.getElementById("scroll-progress");
    var waFloat = document.querySelector(".wa-float");
    var homeHero = document.querySelector("section.hero");
    if (header || scrollProgress || (waFloat && homeHero)) {
      var onScroll = function () {
        if (header) {
          header.style.boxShadow =
            window.scrollY > 8 ? "0 10px 30px rgba(0,0,0,0.25)" : "none";
        }
        if (scrollProgress) {
          var docH = document.documentElement.scrollHeight - window.innerHeight;
          var pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
          scrollProgress.style.width = pct.toFixed(1) + "%";
        }
        if (waFloat && homeHero) {
          var hideInHero = window.scrollY < homeHero.offsetHeight * 0.55;
          waFloat.classList.toggle("is-hidden-in-hero", hideInHero);
        }
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      cleanupFns.push(function () {
        window.removeEventListener("scroll", onScroll);
      });
      onScroll();
    }

    /* Form validation */
    function showError(field, show) {
      field.classList.toggle("invalid", show);
      var err = field.querySelector(".field-error");
      if (err) err.hidden = !show;
    }

    function isValidPhone(value) {
      var digits = String(value || "").replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 13;
    }

    function isValidEmail(value) {
      if (!value) return true;
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var nameField = form.querySelector("#name").closest(".field");
        var phoneField = form.querySelector("#phone").closest(".field");
        var emailField = form.querySelector("#email").closest(".field");
        var sideField = form.querySelector("#side").closest(".field");

        var nameOk = form.name.value.trim().length > 1;
        var phoneOk = isValidPhone(form.phone.value);
        var emailOk = isValidEmail(form.email.value.trim());
        var sideOk = !!form.side.value;

        showError(nameField, !nameOk);
        showError(phoneField, !phoneOk);
        showError(emailField, !emailOk);
        showError(sideField, !sideOk);

        if (!(nameOk && phoneOk && emailOk && sideOk)) {
          if (success) success.hidden = true;
          return;
        }

        if (success) {
          success.hidden = false;
          success.focus && success.focus();
        }
        form.reset();
        [nameField, phoneField, emailField, sideField].forEach(function (f) {
          showError(f, false);
        });
      });
    }

    /* Lightbox */
    function openLightbox(src, alt, caption) {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = src;
      lightboxImg.alt = alt || "";
      if (lightboxCaption) lightboxCaption.textContent = caption || "";
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      if (lightboxClose) lightboxClose.focus();
    }

    document.querySelectorAll("[data-lightbox]").forEach(function (figure) {
      figure.addEventListener("click", function () {
        var img = figure.querySelector("img");
        var cap = figure.querySelector("figcaption");
        if (!img) return;
        openLightbox(img.src, img.alt, cap ? cap.textContent.trim() : "");
      });
      figure.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          figure.click();
        }
      });
      figure.setAttribute("tabindex", "0");
      figure.setAttribute("role", "button");
      figure.setAttribute("aria-label", "Enlarge image");
    });

    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    if (lightbox) {
      lightbox.addEventListener("click", function (e) {
        if (e.target === lightbox) closeLightbox();
      });
    }

    /* Scroll reveal: content appears when scrolling reaches it across all pages */
    var prefersReducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var revealSelector = [
      ".reveal",
      ".section-head",
      ".location-card",
      ".ig-carousel",
      ".ig-cta",
      ".gallery-item",
      ".project-showcase-card",
      ".project-actions",
      ".package-card",
      ".package-bonuses",
      ".bonus-pill",
      ".moment-card",
      ".team-card",
      ".team-pillar-card",
      ".about-photo",
      ".founder-monogram-card",
      ".about-copy",
      ".detail-card",
      ".split-media",
      ".split-copy",
      ".proof-list li",
      ".map-embed",
      ".contact-intro",
      ".contact-form",
      ".cta-band-inner",
      ".section-foot-link",
      ".site-footer .footer-inner > *"
    ].join(", ");

    var revealTargets = Array.prototype.slice.call(document.querySelectorAll(revealSelector));
    if (revealTargets.length && !prefersReducedMotion && "IntersectionObserver" in window) {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var rowCounts = new Map();
      var initialVisible = [];

      revealTargets.forEach(function (el) {
        var parent = el.parentElement;
        var siblingIdx = rowCounts.get(parent) || 0;
        rowCounts.set(parent, siblingIdx + 1);
        el.style.setProperty("--reveal-delay", Math.min(siblingIdx % 4, 3) * 85 + "ms");
        el.classList.add("reveal");

        var rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.82) {
          initialVisible.push(el);
        }
      });

      if (initialVisible.length) {
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            initialVisible.forEach(function (el) {
              el.classList.add("is-visible");
            });
          });
        });
      }

      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
      );

      revealTargets.forEach(function (el) {
        if (initialVisible.indexOf(el) === -1) {
          observer.observe(el);
        }
      });

      var revealPassedOnJump = function () {
        var curVh = window.innerHeight || document.documentElement.clientHeight;
        var atPageBottom =
          window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
        revealTargets.forEach(function (el) {
          if (
            !el.classList.contains("is-visible") &&
            (atPageBottom || el.getBoundingClientRect().top < curVh * 0.9)
          ) {
            el.classList.add("is-visible");
            observer.unobserve(el);
          }
        });
      };
      window.addEventListener("scroll", revealPassedOnJump, { passive: true });
      window.addEventListener("hashchange", revealPassedOnJump);
      cleanupFns.push(function () {
        observer.disconnect();
        window.removeEventListener("scroll", revealPassedOnJump);
        window.removeEventListener("hashchange", revealPassedOnJump);
      });
    }

    /* Hero background photo slideshow */
    var heroSlides = Array.prototype.slice.call(
      document.querySelectorAll(".hero-media .hero-slide")
    );
    if (heroSlides.length > 1 && !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      var activeSlide = 0;
      var slideTimer = setInterval(function () {
        if (document.hidden) return;
        var prevSlide = activeSlide;
        activeSlide = (activeSlide + 1) % heroSlides.length;
        heroSlides.forEach(function (s, idx) {
          s.classList.remove("is-leaving");
          if (idx === prevSlide) {
            s.classList.remove("is-active");
            s.classList.add("is-leaving");
          } else if (idx === activeSlide) {
            s.classList.add("is-active");
          } else {
            s.classList.remove("is-active");
          }
        });
      }, 4500);

      cleanupFns.push(function () {
        clearInterval(slideTimer);
      });
    }

    /* Hero metrics coordinated showcase animations (counting numbers + live pillar cycles) */
    var metricItems = Array.prototype.slice.call(
      document.querySelectorAll(".hero-metrics .hero-metric")
    );
    if (metricItems.length && !prefersReducedMotion) {
      var metricTimers = [];
      var clearMetricTimers = function () {
        while (metricTimers.length) {
          clearTimeout(metricTimers.pop());
        }
      };

      var metricConfigs = metricItems.map(function (item) {
        var strongEl = item.querySelector("strong");
        var spanEl = item.querySelector("span");
        var rawStrong = strongEl ? (strongEl.textContent || "").trim() : "";
        var rawSpan = spanEl ? (spanEl.textContent || "").trim() : "";
        if (strongEl) strongEl.setAttribute("aria-label", rawStrong);
        if (spanEl) spanEl.setAttribute("aria-label", rawSpan);
        return {
          item: item,
          strongEl: strongEl,
          spanEl: spanEl,
          rawStrong: rawStrong,
          rawSpan: rawSpan,
          match: rawStrong.match(/^(\D*)(\d+)(.*)$/)
        };
      });

      var animateCountMetric = function (cfg, startDelay, duration, subFrames) {
        if (!cfg.strongEl || !cfg.match) return;
        var prefix = cfg.match[1];
        var target = parseInt(cfg.match[2], 10);
        var suffix = cfg.match[3];

        cfg.strongEl.textContent = "";
        if (prefix) cfg.strongEl.appendChild(document.createTextNode(prefix));
        var numSpan = document.createElement("span");
        numSpan.className = "hero-metric-num";
        numSpan.textContent = "0";
        cfg.strongEl.appendChild(numSpan);
        if (suffix) cfg.strongEl.appendChild(document.createTextNode(suffix));

        var lastShown = -1;
        var startTime = null;
        var step = function (now) {
          if (startTime === null) startTime = now;
          var elapsed = now - startTime;
          var progress = Math.min(elapsed / duration, 1);
          var eased = 1 - Math.pow(1 - progress, 3);
          var current = Math.round(eased * target);

          if (current !== lastShown) {
            lastShown = current;
            numSpan.textContent = String(current);
            numSpan.classList.remove("is-ticking");
            void numSpan.offsetWidth;
            numSpan.classList.add("is-ticking");

            if (subFrames && subFrames.length && cfg.spanEl) {
              var frameIdx = Math.min(current, subFrames.length - 1);
              cfg.spanEl.textContent = subFrames[frameIdx];
            }
          }

          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            numSpan.textContent = String(target);
            numSpan.classList.remove("is-ticking");
            numSpan.classList.add("is-counted");
            if (cfg.spanEl) cfg.spanEl.textContent = cfg.rawSpan;
          }
        };

        metricTimers.push(
          setTimeout(function () {
            cfg.item.classList.add("is-active-metric");
            requestAnimationFrame(step);
            metricTimers.push(
              setTimeout(function () {
                cfg.item.classList.remove("is-active-metric");
              }, duration + 350)
            );
          }, startDelay)
        );
      };

      var animatePhraseSteps = function (cfg, startDelay, steps, stepMs, useProgress) {
        if (!cfg.spanEl || !cfg.strongEl) return;
        var progressBar = null;
        if (useProgress) {
          progressBar = cfg.item.querySelector(".hero-metric-progress");
          if (!progressBar) {
            progressBar = document.createElement("i");
            progressBar.className = "hero-metric-progress";
            progressBar.setAttribute("aria-hidden", "true");
            cfg.item.appendChild(progressBar);
          }
          progressBar.classList.remove("is-running");
        }

        metricTimers.push(
          setTimeout(function () {
            cfg.item.classList.add("is-active-metric");
            if (progressBar) {
              void progressBar.offsetWidth;
              progressBar.classList.add("is-running");
            }
            steps.forEach(function (label, i) {
              metricTimers.push(
                setTimeout(function () {
                  if (cfg.spanEl) {
                    cfg.spanEl.classList.remove("is-text-swap");
                    void cfg.spanEl.offsetWidth;
                    cfg.spanEl.textContent = label;
                    cfg.spanEl.classList.add("is-text-swap");
                  }
                }, i * stepMs)
              );
            });
            metricTimers.push(
              setTimeout(function () {
                if (cfg.spanEl) {
                  cfg.spanEl.textContent = cfg.rawSpan;
                  cfg.spanEl.classList.remove("is-text-swap");
                }
                cfg.item.classList.remove("is-active-metric");
                if (progressBar) progressBar.classList.remove("is-running");
              }, steps.length * stepMs + 220)
            );
          }, startDelay)
        );
      };

      var runMetricsShowcase = function () {
        clearMetricTimers();
        if (metricConfigs[0]) {
          animateCountMetric(metricConfigs[0], 60, 580, null);
        }
        if (metricConfigs[1]) {
          animateCountMetric(metricConfigs[1], 160, 550, [
            "Checking sides…",
            "1 · East Bangalore",
            "2 · North Bangalore",
            "3 · South Bangalore",
            "4 · West Bangalore"
          ]);
        }
        if (metricConfigs[2]) {
          animatePhraseSteps(
            metricConfigs[2],
            260,
            [
              "✓ Title Deed Check",
              "✓ Khata Verification",
              "✓ EC & Tax Records",
              "✓ Layout & Plan Checks"
            ],
            160,
            false
          );
        }
        if (metricConfigs[3]) {
          animatePhraseSteps(
            metricConfigs[3],
            360,
            [
              "1. Guided Site Visits →",
              "2. Legal Clarity →",
              "3. Smooth Registration ✓"
            ],
            200,
            true
          );
        }
      };

      var metricsBar = document.querySelector(".hero-metrics");
      var replayInterval = null;
      var startMetricsLoop = function () {
        runMetricsShowcase();
        if (replayInterval) clearInterval(replayInterval);
        replayInterval = setInterval(function () {
          if (!document.hidden) runMetricsShowcase();
        }, 5800);
      };

      if (metricsBar) {
        metricsBar.addEventListener("click", runMetricsShowcase);
      }

      if (metricsBar && "IntersectionObserver" in window) {
        var barRect = metricsBar.getBoundingClientRect();
        var curVh = window.innerHeight || document.documentElement.clientHeight;
        if (barRect.top < curVh * 0.98) {
          startMetricsLoop();
        } else {
          var metricObserver = new IntersectionObserver(
            function (entries) {
              entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                  startMetricsLoop();
                  metricObserver.disconnect();
                }
              });
            },
            { threshold: 0.2 }
          );
          metricObserver.observe(metricsBar);
          cleanupFns.push(function () {
            metricObserver.disconnect();
          });
        }
      } else {
        startMetricsLoop();
      }

      cleanupFns.push(function () {
        clearMetricTimers();
        if (replayInterval) clearInterval(replayInterval);
      });
    }
  }

  if (!window.__gbcMainEventsBound) {
    window.__gbcMainEventsBound = true;
    document.addEventListener("astro:before-swap", runCleanup);
    document.addEventListener("astro:page-load", initSite);
  }
  initSite();
})();
