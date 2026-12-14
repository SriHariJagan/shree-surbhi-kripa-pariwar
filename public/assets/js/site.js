/* ==========================================================================
   SHREE SURBHI KRIPA PARIWAR — SITE BEHAVIOUR
   Progressive enhancement only. Every page remains readable without this file.
   ========================================================================== */
(function () {
  "use strict";

  document.documentElement.classList.remove("no-js");

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Analytics: push useful events to GTM --------------------------- */
  window.dataLayer = window.dataLayer || [];

  function track(name, params) {
    var payload = { event: name };
    if (params) {
      Object.keys(params).forEach(function (key) {
        if (params[key] !== undefined && params[key] !== null && params[key] !== "") {
          payload[key] = params[key];
        }
      });
    }
    window.dataLayer.push(payload);
  }

  var campaign = {};
  try {
    var query = new URLSearchParams(window.location.search);
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (key) {
      var value = query.get(key);
      if (value) campaign[key] = value;
    });
    if (Object.keys(campaign).length) {
      sessionStorage.setItem("skp_campaign", JSON.stringify(campaign));
    } else {
      var saved = sessionStorage.getItem("skp_campaign");
      if (saved) campaign = JSON.parse(saved) || {};
    }
  } catch (error) { /* storage may be unavailable */ }

  if (Object.keys(campaign).length) track("campaign_landing", campaign);

  document.addEventListener("click", function (event) {
    var link = event.target.closest("a");
    if (!link) return;
    var href = link.getAttribute("href") || "";
    var area = link.getAttribute("data-area") || "";
    if (href.indexOf("tel:") === 0) {
      track("phone_click", { phone: href.replace("tel:", ""), area: area, page: window.location.pathname });
    } else if (href.indexOf("wa.me") !== -1 || href.indexOf("whatsapp") !== -1) {
      track("whatsapp_click", { area: area, page: window.location.pathname });
    } else if (href.indexOf("upi:") === 0) {
      track("donate_click", { method: "upi", page: window.location.pathname });
    } else if (href.indexOf("google.com/maps") !== -1 || href.indexOf("maps.app.goo.gl") !== -1 || href.indexOf("goo.gl/maps") !== -1) {
      track("directions_click", { area: area, page: window.location.pathname });
    } else if (href.indexOf("youtube.com") !== -1 || href.indexOf("instagram.com") !== -1 || href.indexOf("facebook.com") !== -1) {
      track("social_click", {
        network: href.indexOf("youtube") !== -1 ? "youtube" : (href.indexOf("instagram") !== -1 ? "instagram" : "facebook"),
        page: window.location.pathname
      });
    }
  });

  document.addEventListener("click", function (event) {
    var item = event.target.closest(".gallery-item");
    if (!item) return;
    track("gallery_open", { caption: item.getAttribute("data-caption") || "", category: item.getAttribute("data-cat") || "" });
  });

  document.addEventListener("click", function (event) {
    if (!event.target.closest("[data-copy]")) return;
    track("copy_payment_details", { page: window.location.pathname });
  });

  /* ---- Sticky header -------------------------------------------------- */
  var header = document.querySelector("[data-header]");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- Mobile menu ---------------------------------------------------- */
  var menu = document.getElementById("site-menu");
  var openBtn = document.querySelector("[data-menu-open]");
  var closeBtn = document.querySelector("[data-menu-close]");
  var lastFocus = null;

  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("is-locked", open);
    if (openBtn) openBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      lastFocus = document.activeElement;
      if (closeBtn) closeBtn.focus();
    } else if (lastFocus) {
      lastFocus.focus();
    }
  }

  if (openBtn) openBtn.addEventListener("click", function () { setMenu(true); });
  if (closeBtn) closeBtn.addEventListener("click", function () { setMenu(false); });
  if (menu) {
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setMenu(false); });
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (menu && menu.classList.contains("is-open")) setMenu(false);
      closeLightbox();
    }
  });

  /* ---- Reveal on scroll ----------------------------------------------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (!("IntersectionObserver" in window) || reduced) {
    revealItems.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealItems.forEach(function (el) { observer.observe(el); });
    // Safety: if something goes wrong, never leave content invisible.
    window.setTimeout(function () {
      revealItems.forEach(function (el) {
        var box = el.getBoundingClientRect();
        if (box.top < window.innerHeight * 1.2) el.classList.add("is-visible");
      });
    }, 2200);
  }

  /* ---- Seva pillars: image follows the active item -------------------- */
  var pillars = Array.prototype.slice.call(document.querySelectorAll(".pillar"));
  var pillarImages = Array.prototype.slice.call(document.querySelectorAll(".pillar__img"));
  function activatePillar(index) {
    pillarImages.forEach(function (image, i) {
      image.classList.toggle("is-active", i === index);
    });
  }
  pillars.forEach(function (pillar, index) {
    ["mouseenter", "focusin", "click"].forEach(function (type) {
      pillar.addEventListener(type, function () { activatePillar(index); });
    });
  });

  /* ---- Gallery filter ------------------------------------------------- */
  var gallery = document.querySelector("[data-gallery]");
  var filterBar = document.querySelector("[data-filters]");
  var emptyState = document.querySelector("[data-gallery-empty]");

  function visibleGalleryItems() {
    if (!gallery) return [];
    return Array.prototype.slice
      .call(gallery.querySelectorAll(".gallery-item"))
      .filter(function (item) { return !item.hidden; });
  }

  if (filterBar && gallery) {
    filterBar.addEventListener("click", function (event) {
      var button = event.target.closest("[data-filter]");
      if (!button) return;
      var filter = button.getAttribute("data-filter");
      filterBar.querySelectorAll("[data-filter]").forEach(function (item) {
        item.classList.toggle("is-active", item === button);
      });
      var shown = 0;
      gallery.querySelectorAll(".gallery-item").forEach(function (item) {
        var match = filter === "all" || item.getAttribute("data-cat") === filter;
        item.hidden = !match;
        if (match) shown += 1;
      });
      if (emptyState) emptyState.hidden = shown !== 0;
    });
  }

  /* ---- Lightbox ------------------------------------------------------- */
  var lightbox = document.getElementById("lightbox");
  var lbImage = lightbox ? lightbox.querySelector("[data-lb-img]") : null;
  var lbCaption = lightbox ? lightbox.querySelector("[data-lb-caption]") : null;
  var lbCat = lightbox ? lightbox.querySelector("[data-lb-cat]") : null;
  var lbCount = lightbox ? lightbox.querySelector("[data-lb-count]") : null;
  var lbItems = [];
  var lbIndex = 0;
  var lbReturnFocus = null;

  function renderLightbox() {
    if (!lbItems.length) return;
    var item = lbItems[lbIndex];
    var source = item.getAttribute("data-full");
    var caption = item.getAttribute("data-caption") || "";
    var category = item.getAttribute("data-cat") || "";
    if (lbImage) {
      lbImage.src = source;
      lbImage.alt = caption;
    }
    if (lbCaption) lbCaption.textContent = caption;
    if (lbCat) lbCat.textContent = category.replace("-", " ");
    if (lbCount) lbCount.textContent = (lbIndex + 1) + " / " + lbItems.length;
  }

  function openLightbox(item) {
    if (!lightbox) return;
    lbItems = visibleGalleryItems();
    lbIndex = Math.max(0, lbItems.indexOf(item));
    lbReturnFocus = document.activeElement;
    renderLightbox();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    var close = lightbox.querySelector("[data-lb-close]");
    if (close) close.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");
    if (lbReturnFocus) lbReturnFocus.focus();
  }

  function stepLightbox(direction) {
    if (!lbItems.length) return;
    lbIndex = (lbIndex + direction + lbItems.length) % lbItems.length;
    renderLightbox();
  }

  if (gallery && lightbox) {
    gallery.addEventListener("click", function (event) {
      var item = event.target.closest(".gallery-item");
      if (item) openLightbox(item);
    });
    gallery.addEventListener("keydown", function (event) {
      if (event.key !== "Enter" && event.key !== " ") return;
      var item = event.target.closest(".gallery-item");
      if (!item) return;
      event.preventDefault();
      openLightbox(item);
    });

    lightbox.querySelector("[data-lb-close]").addEventListener("click", closeLightbox);
    lightbox.querySelector("[data-lb-prev]").addEventListener("click", function () { stepLightbox(-1); });
    lightbox.querySelector("[data-lb-next]").addEventListener("click", function () { stepLightbox(1); });

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", function (event) {
      if (!lightbox.classList.contains("is-open")) return;
      if (event.key === "ArrowLeft") stepLightbox(-1);
      if (event.key === "ArrowRight") stepLightbox(1);
    });

    var touchStart = null;
    lightbox.addEventListener("touchstart", function (event) {
      touchStart = event.changedTouches[0].clientX;
    }, { passive: true });
    lightbox.addEventListener("touchend", function (event) {
      if (touchStart === null) return;
      var delta = event.changedTouches[0].clientX - touchStart;
      if (Math.abs(delta) > 48) stepLightbox(delta > 0 ? -1 : 1);
      touchStart = null;
    }, { passive: true });
  }

  /* ---- Copy to clipboard ---------------------------------------------- */
  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try { document.execCommand("copy"); } catch (error) { /* ignore */ }
    document.body.removeChild(area);
  }

  document.addEventListener("click", function (event) {
    var button = event.target.closest("[data-copy]");
    if (!button) return;
    var value = button.getAttribute("data-copy");
    var original = button.getAttribute("data-copy-label") || button.textContent;
    var copied = button.getAttribute("data-copied-label") || "Copied";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).catch(function () { fallbackCopy(value); });
    } else {
      fallbackCopy(value);
    }
    button.textContent = copied;
    button.classList.add("is-copied");
    window.setTimeout(function () {
      button.textContent = original;
      button.classList.remove("is-copied");
    }, 1800);
  });

  /* ---- Forms: deliver by email without a server of our own ------------ */
  document.addEventListener("submit", function (event) {
    var form = event.target.closest("form[data-form]");
    if (!form) return;
    event.preventDefault();
    track("form_submit", {
      form: form.getAttribute("data-form") || "form",
      subject: form.getAttribute("data-subject") || ""
    });

    var data = new FormData(form);
    var lines = [];
    data.forEach(function (value, key) {
      if (key.charAt(0) === "_") return;
      var text = String(value).trim();
      if (text) lines.push(key.replace(/([A-Z])/g, " $1").replace(/^./, function (c) { return c.toUpperCase(); }) + ": " + text);
    });

    var email = form.getAttribute("data-email") || "";
    var subject = form.getAttribute("data-subject") || "Website enquiry";
    var endpoint = form.getAttribute("data-ajax") || "";
    var success = form.querySelector("[data-success]");
    var error = form.querySelector("[data-error]");
    var button = form.querySelector('button[type="submit"]');

    function openMailApp() {
      if (!email) return;
      window.location.href = "mailto:" + email +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(lines.join("\n\n"));
    }

    function show(el) {
      if (success) success.classList.remove("is-visible");
      if (error) error.classList.remove("is-visible");
      if (!el) return;
      el.classList.add("is-visible");
      el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    }

    if (!/^https?:/i.test(endpoint)) {
      openMailApp();
      show(success);
      form.reset();
      return;
    }

    if (button) button.disabled = true;
    fetch(endpoint, {
      method: "POST",
      body: data,
      headers: { Accept: "application/json" }
    })
      .then(function (response) {
        return response.json().then(function (payload) {
          if (!response.ok || payload.success === "false") throw new Error("Delivery failed");
          return payload;
        });
      })
      .then(function () {
        show(success);
        form.reset();
      })
      .catch(function () {
        openMailApp();
        show(error);
      })
      .then(function () {
        if (button) button.disabled = false;
      });
  });

  /* ---- Open a linked accordion ---------------------------------------- */
  if (window.location.hash) {
    var target = document.querySelector(window.location.hash);
    if (target && target.tagName === "DETAILS") target.open = true;
  }

  /* ---- Subtle footer Sign In link across all pages -------------------- */
  (function initFooterSignIn() {
    var legalNav = document.querySelector(".footer__legal");
    if (!legalNav || legalNav.querySelector(".footer__signin")) return;
    var isHindi = (document.documentElement.getAttribute("lang") || "").toLowerCase().indexOf("hi") === 0;
    var link = document.createElement("a");
    link.className = "footer__signin";
    link.href = "/admin";
    link.textContent = isHindi ? "प्रवेश" : "Sign In";
    legalNav.appendChild(link);
  })();

  /* ---- Live Katha Hero Switcher (Homepages) --------------------------- */
  (function initLiveKathaHero() {
    var defaultHero = document.querySelector("main > section.hero");
    if (!defaultHero || document.querySelector("[data-admin-root]")) return;

    var lang = (document.documentElement.getAttribute("lang") || "en").toLowerCase().indexOf("hi") === 0 ? "hi" : "en";

    function createEl(tag, className, text) {
      var el = document.createElement(tag);
      if (className) el.className = className;
      if (text !== undefined && text !== null) el.textContent = text;
      return el;
    }

    function syncAnnouncement(config, copy) {
      var bar = document.querySelector(".announcement");
      if (!bar) return;
      var label = bar.querySelector(".announcement__label");
      var when = bar.querySelector(".announcement__when");
      var where = bar.querySelector(".announcement__where");
      if (label) {
        label.textContent = config.mode === "live"
          ? (lang === "hi" ? "सीधा प्रसारण" : "Live Now")
          : copy.title;
      }
      if (when && copy.dates) when.textContent = copy.dates;
      if (where && copy.venue) where.textContent = copy.venue;
    }

    function renderLiveHero(config) {
      if (!config || (config.mode !== "live" && config.mode !== "upcoming")) {
        defaultHero.hidden = false;
        return;
      }

      var videoId = typeof config.youtubeVideoId === "string" ? config.youtubeVideoId.trim() : "";
      if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
        defaultHero.hidden = false;
        return;
      }

      var copy = (config[lang] && typeof config[lang] === "object") ? config[lang] : config.en;
      if (!copy) {
        defaultHero.hidden = false;
        return;
      }

      syncAnnouncement(config, copy);

      var section = createEl("section", "hero hero--live grain");
      section.setAttribute("aria-label", copy.title || "Live Katha");

      var inner = createEl("div", "container hero__inner");
      var left = createEl("div", "hero__copy");

      var statusEl = createEl("p", "hero-katha__status");
      if (config.mode === "live") {
        var dot = createEl("span", "hero-katha__live-dot");
        dot.setAttribute("aria-hidden", "true");
        statusEl.appendChild(dot);
      }
      statusEl.appendChild(document.createTextNode(copy.eyebrow || (config.mode === "live" ? "Live Broadcast" : "Upcoming Katha")));
      left.appendChild(statusEl);

      var h1 = createEl("h1", "hero__title");
      h1.appendChild(document.createTextNode(copy.title || "Shrimad Bhagwat Katha"));
      if (copy.subtitle) {
        var em = createEl("em", "", copy.subtitle);
        h1.appendChild(em);
      }
      left.appendChild(h1);

      if (copy.description) {
        left.appendChild(createEl("p", "hero__body", copy.description));
      }

      var facts = createEl("dl", "hero-katha__facts");
      var labels = lang === "hi"
        ? { dates: "तिथि", timings: "समय", venue: "स्थान" }
        : { dates: "Dates", timings: "Timings", venue: "Venue" };

      [
        { key: labels.dates, val: copy.dates },
        { key: labels.timings, val: copy.timings },
        { key: labels.venue, val: copy.venue }
      ].forEach(function (item) {
        if (!item.val) return;
        var row = createEl("div", "hero-katha__fact");
        row.appendChild(createEl("dt", "", item.key));
        row.appendChild(createEl("dd", "", item.val));
        facts.appendChild(row);
      });
      left.appendChild(facts);

      var actions = createEl("div", "hero__actions");
      var donateHref = lang === "hi" ? "donate.html" : "donate.html";
      var primaryBtn = createEl("a", "btn btn--primary");
      primaryBtn.href = donateHref;
      primaryBtn.appendChild(document.createTextNode((copy.ctaPrimaryLabel || (lang === "hi" ? "गौ सेवा में सहयोग करें" : "Support Gau Seva")) + " "));
      var arrow = createEl("span", "btn__arrow", "→");
      arrow.setAttribute("aria-hidden", "true");
      primaryBtn.appendChild(arrow);
      actions.appendChild(primaryBtn);

      var ytUrl = "https://www.youtube.com/watch?v=" + encodeURIComponent(videoId);
      var secondaryBtn = createEl("a", "btn btn--ghost");
      secondaryBtn.href = ytUrl;
      secondaryBtn.target = "_blank";
      secondaryBtn.rel = "noopener noreferrer";
      secondaryBtn.appendChild(document.createTextNode((copy.ctaSecondaryLabel || (lang === "hi" ? "यूट्यूब पर देखें" : "Watch on YouTube")) + " ↗"));
      actions.appendChild(secondaryBtn);

      left.appendChild(actions);

      var right = createEl("div", "hero-katha__stage");
      var frame = createEl("div", "hero-katha__frame");
      var frameInner = createEl("div", "hero-katha__frame-inner");
      var iframe = document.createElement("iframe");
      var embedParams = "rel=0&playsinline=1";
      if (/^https?:$/.test(window.location.protocol)) {
        embedParams += "&origin=" + encodeURIComponent(window.location.origin);
      }
      iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(videoId) + "?" + embedParams;
      iframe.title = copy.title || "Shrimad Bhagwat Katha Live Stream";
      iframe.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
      iframe.setAttribute("allowfullscreen", "");
      iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
      iframe.loading = "eager";
      frameInner.appendChild(iframe);
      frame.appendChild(frameInner);
      right.appendChild(frame);

      var caption = createEl("div", "hero-katha__caption");
      caption.appendChild(createEl("span", "hero-katha__venue", copy.venue || "Gurugram, Haryana"));
      var captionLink = createEl("a", "hero-katha__yt-link", lang === "hi" ? "यूट्यूब पर खोलें ↗" : "Open on YouTube ↗");
      captionLink.href = ytUrl;
      captionLink.target = "_blank";
      captionLink.rel = "noopener noreferrer";
      caption.appendChild(captionLink);
      right.appendChild(caption);

      inner.appendChild(left);
      inner.appendChild(right);
      section.appendChild(inner);

      var rail = createEl("span", "hero__rail", "गौ सेवा · कथा · सत्संग");
      rail.setAttribute("aria-hidden", "true");
      section.appendChild(rail);

      defaultHero.parentNode.insertBefore(section, defaultHero);
      defaultHero.hidden = true;
    }

    /* The API is only available when the Node server is running. On a plain
       static host (or a local file preview) fall back to the committed config
       so the player still renders. Keep both in sync via /admin. */
    function fetchConfig(url) {
      return fetch(url, { cache: "no-store" }).then(function (res) {
        if (!res.ok) throw new Error("Failed to load katha config: " + url);
        return res.json();
      });
    }

    fetchConfig("/api/live-katha")
      .catch(function () {
        return fetchConfig(lang === "hi" ? "../assets/data/live-katha.json" : "assets/data/live-katha.json");
      })
      .then(renderLiveHero)
      .catch(function () {
        defaultHero.hidden = false;
      });
  })();
})();

