(function () {
  "use strict";

  var root = document.getElementById("admin-app");
  if (!root) return;

  // Session token kept strictly in JS memory (never in localStorage or sessionStorage)
  var state = {
    token: null,
    username: "",
    authSource: "unclaimed",
    usernameHint: "admin@surbhikripapariwar.com",
    config: null,
    activeLang: "en",
    generatedPassword: "",
    statusMessage: null
  };

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "className") node.className = attrs[k];
        else if (k === "textContent") node.textContent = attrs[k];
        else if (k === "value") node.value = attrs[k];
        else if (k === "type") node.type = attrs[k];
        else if (k.indexOf("on") === 0 && typeof attrs[k] === "function") {
          node.addEventListener(k.slice(2).toLowerCase(), attrs[k]);
        } else {
          node.setAttribute(k, attrs[k]);
        }
      });
    }
    if (Array.isArray(children)) {
      children.forEach(function (c) {
        if (c !== null && c !== undefined) {
          node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
        }
      });
    }
    return node;
  }

  function generateStrongPassword(length) {
    var len = length || 16;
    var upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    var lower = "abcdefghijkmnopqrstuvwxyz";
    var digits = "23456789";
    var symbols = "!@#$%^&*-_=+";
    var all = upper + lower + digits + symbols;

    function pick(charset) {
      var arr = new Uint32Array(1);
      window.crypto.getRandomValues(arr);
      return charset.charAt(arr[0] % charset.length);
    }

    var chars = [pick(upper), pick(lower), pick(digits), pick(symbols)];
    while (chars.length < len) {
      chars.push(pick(all));
    }

    // Fisher-Yates shuffle using crypto.getRandomValues
    for (var i = chars.length - 1; i > 0; i--) {
      var r = new Uint32Array(1);
      window.crypto.getRandomValues(r);
      var j = r[0] % (i + 1);
      var tmp = chars[i];
      chars[i] = chars[j];
      chars[j] = tmp;
    }
    return chars.join("");
  }

  function extractYouTubeId(rawUrl) {
    var trimmed = (rawUrl || "").trim();
    if (!trimmed) return null;
    var parsed;
    try {
      parsed = new URL(trimmed);
    } catch (e) {
      return null;
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    var host = parsed.hostname.toLowerCase();
    var allowed = {
      "youtube.com": true,
      "www.youtube.com": true,
      "m.youtube.com": true,
      "youtu.be": true,
      "youtube-nocookie.com": true,
      "www.youtube-nocookie.com": true
    };
    if (!allowed[host]) return null;
    var parts = parsed.pathname.split("/").filter(Boolean);
    var id = "";
    if (host === "youtu.be") id = parts[0] || "";
    else if (parts[0] === "live" || parts[0] === "embed" || parts[0] === "shorts") id = parts[1] || "";
    else id = parsed.searchParams.get("v") || "";
    return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  }

  function apiFetch(url, options) {
    var opts = options || {};
    var headers = Object.assign({ "Content-Type": "application/json" }, opts.headers || {});
    if (state.token) {
      headers.Authorization = "Bearer " + state.token;
    }
    return fetch(url, Object.assign({}, opts, { headers: headers })).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) {
          var err = new Error(data.error || "Request failed");
          err.status = res.status;
          throw err;
        }
        return data;
      });
    });
  }

  function copyText(text, btn) {
    var orig = btn.textContent;
    function done() {
      btn.textContent = "Copied";
      window.setTimeout(function () { btn.textContent = orig; }, 1800);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(done);
    } else {
      done();
    }
  }

  function renderAlert(msg) {
    if (!msg) return null;
    var cls = "admin-alert " + (msg.type === "error" ? "admin-alert--error" : msg.type === "success" ? "admin-alert--success" : "admin-alert--info");
    return el("div", { className: cls, role: "status", "aria-live": "polite", textContent: msg.text });
  }

  function renderSetupView() {
    root.innerHTML = "";
    if (!state.generatedPassword) {
      state.generatedPassword = generateStrongPassword(16);
    }

    var wrap = el("div", { className: "admin-auth-wrap" });
    var card = el("section", { className: "admin-card" });

    var head = el("div", { className: "admin-card__head" }, [
      el("p", { className: "eyebrow", textContent: "First-Time Admin Setup" }),
      el("h1", { textContent: "Claim Admin Access" }),
      el("p", {
        className: "admin-card__desc",
        textContent: "Set your administrator username and a strong password to manage the Live Katha hero broadcast. Save these credentials before continuing."
      })
    ]);
    card.appendChild(head);

    var alertSlot = el("div", {});
    if (state.statusMessage) alertSlot.appendChild(renderAlert(state.statusMessage));
    card.appendChild(alertSlot);

    var userInput = el("input", {
      id: "setup-username",
      type: "text",
      autocomplete: "username",
      required: "required",
      value: state.usernameHint
    });

    var pwInput = el("input", {
      id: "setup-password",
      type: "password",
      autocomplete: "new-password",
      required: "required",
      minlength: "12",
      value: state.generatedPassword
    });

    var toggleBtn = el("button", {
      type: "button",
      className: "admin-btn-sm",
      textContent: "Show",
      onClick: function () {
        var showing = pwInput.type === "text";
        pwInput.type = showing ? "password" : "text";
        toggleBtn.textContent = showing ? "Show" : "Hide";
      }
    });

    var generatedValSpan = el("code", { textContent: state.generatedPassword });

    var copyCredsBtn = el("button", {
      type: "button",
      className: "admin-btn-sm",
      textContent: "Copy Credentials",
      onClick: function () {
        var creds = "Admin URL: " + window.location.origin + "/admin\nUsername: " + userInput.value.trim() + "\nPassword: " + pwInput.value;
        copyText(creds, copyCredsBtn);
      }
    });

    var regenBtn = el("button", {
      type: "button",
      className: "admin-btn-sm",
      textContent: "Generate New Strong Password",
      onClick: function () {
        var nextPw = generateStrongPassword(16);
        state.generatedPassword = nextPw;
        pwInput.value = nextPw;
        pwInput.type = "text";
        toggleBtn.textContent = "Hide";
        generatedValSpan.textContent = nextPw;
      }
    });

    var generatedBox = el("div", { className: "admin-generated-box" }, [
      el("span", { className: "admin-generated-box__label", textContent: "Generated Strong Password (16 chars · Upper, Lower, Number & Symbol)" }),
      el("div", { className: "admin-generated-box__val" }, [generatedValSpan, copyCredsBtn])
    ]);

    var submitBtn = el("button", {
      type: "submit",
      className: "btn btn--dark",
      textContent: "Claim Admin Account & Sign In →"
    });

    var form = el("form", {
      className: "admin-form",
      onSubmit: function (e) {
        e.preventDefault();
        alertSlot.innerHTML = "";
        submitBtn.disabled = true;
        apiFetch("/api/admin/setup", {
          method: "POST",
          body: JSON.stringify({
            username: userInput.value.trim(),
            password: pwInput.value
          })
        })
          .then(function (data) {
            state.token = data.token;
            state.username = data.username;
            state.authSource = data.authSource;
            state.statusMessage = { type: "success", text: "Admin account created and signed in. Store your credentials safely." };
            return loadConfigAndRenderDashboard();
          })
          .catch(function (err) {
            alertSlot.appendChild(renderAlert({ type: "error", text: err.message }));
            submitBtn.disabled = false;
          });
      }
    }, [
      el("div", { className: "admin-field" }, [
        el("label", { for: "setup-username", textContent: "Admin Username / Email" }),
        userInput
      ]),
      el("div", { className: "admin-field" }, [
        el("label", { for: "setup-password", textContent: "Strong Password" }),
        el("div", { className: "admin-pw-row" }, [pwInput, toggleBtn]),
        el("div", { className: "admin-pw-tools" }, [regenBtn]),
        el("p", {
          className: "admin-field__hint",
          textContent: "Minimum 12 characters with uppercase, lowercase, number, and symbol. Stored on server as a salted scrypt hash."
        })
      ]),
      generatedBox,
      submitBtn
    ]);

    card.appendChild(form);
    wrap.appendChild(card);
    root.appendChild(wrap);
  }

  function renderLoginView() {
    root.innerHTML = "";
    var wrap = el("div", { className: "admin-auth-wrap" });
    var card = el("section", { className: "admin-card" });

    card.appendChild(el("div", { className: "admin-card__head" }, [
      el("p", { className: "eyebrow", textContent: "Broadcast Administration" }),
      el("h1", { textContent: "Admin Sign In" }),
      el("p", {
        className: "admin-card__desc",
        textContent: "Sign in to configure the Live Katha YouTube stream, status toggle, dates, timings, and venue."
      })
    ]));

    var alertSlot = el("div", {});
    if (state.statusMessage) alertSlot.appendChild(renderAlert(state.statusMessage));
    card.appendChild(alertSlot);

    var userInput = el("input", {
      id: "login-username",
      type: "text",
      autocomplete: "username",
      required: "required",
      value: state.usernameHint || "admin@surbhikripapariwar.com"
    });

    var pwInput = el("input", {
      id: "login-password",
      type: "password",
      autocomplete: "current-password",
      required: "required",
      placeholder: "Enter admin password"
    });

    var toggleBtn = el("button", {
      type: "button",
      className: "admin-btn-sm",
      textContent: "Show",
      onClick: function () {
        var showing = pwInput.type === "text";
        pwInput.type = showing ? "password" : "text";
        toggleBtn.textContent = showing ? "Show" : "Hide";
      }
    });

    var submitBtn = el("button", {
      type: "submit",
      className: "btn btn--dark",
      textContent: "Sign In →"
    });

    var form = el("form", {
      className: "admin-form",
      onSubmit: function (e) {
        e.preventDefault();
        alertSlot.innerHTML = "";
        submitBtn.disabled = true;
        apiFetch("/api/admin/login", {
          method: "POST",
          body: JSON.stringify({
            username: userInput.value.trim(),
            password: pwInput.value
          })
        })
          .then(function (data) {
            state.token = data.token;
            state.username = data.username;
            state.authSource = data.authSource;
            state.statusMessage = null;
            return loadConfigAndRenderDashboard();
          })
          .catch(function (err) {
            alertSlot.appendChild(renderAlert({ type: "error", text: err.message }));
            submitBtn.disabled = false;
          });
      }
    }, [
      el("div", { className: "admin-field" }, [
        el("label", { for: "login-username", textContent: "Admin Username / Email" }),
        userInput
      ]),
      el("div", { className: "admin-field" }, [
        el("label", { for: "login-password", textContent: "Password" }),
        el("div", { className: "admin-pw-row" }, [pwInput, toggleBtn])
      ]),
      submitBtn
    ]);

    card.appendChild(form);
    wrap.appendChild(card);
    root.appendChild(wrap);
  }

  function renderDashboardView() {
    root.innerHTML = "";
    var cfg = JSON.parse(JSON.stringify(state.config));

    var headerBar = el("div", { className: "admin-header-bar" }, [
      el("div", {}, [
        el("p", { className: "eyebrow", textContent: "Live Katha Configuration" }),
        el("h1", { textContent: "Broadcast & Hero Controls" })
      ]),
      el("div", { className: "admin-header-actions" }, [
        el("span", { className: "admin-user-meta", textContent: "Signed in as " + state.username }),
        el("a", { className: "admin-btn-sm", href: "/index.html", textContent: "View Homepage ↗" }),
        el("button", {
          type: "button",
          className: "admin-btn-sm",
          textContent: "Sign Out",
          onClick: function () {
            state.token = null;
            state.statusMessage = { type: "info", text: "You have signed out." };
            renderLoginView();
          }
        })
      ])
    ]);
    root.appendChild(headerBar);

    var alertSlot = el("div", { style: "margin-bottom: 20px;" });
    if (state.statusMessage) alertSlot.appendChild(renderAlert(state.statusMessage));
    root.appendChild(alertSlot);

    var grid = el("div", { className: "admin-grid" });

    // Left column: Configuration form
    var formCard = el("section", { className: "admin-card" });
    var modeButtons = {};
    var segmented = el("div", { className: "admin-segmented", role: "group", "aria-label": "Hero Display Mode" });

    var previewFrame = el("div", { className: "admin-preview-frame" });
    var previewMeta = el("div", { className: "admin-preview-meta" });

    function updatePreview() {
      var id = extractYouTubeId(cfg.youtubeUrl);
      previewFrame.innerHTML = "";
      if (id) {
        var iframe = document.createElement("iframe");
        iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?rel=0";
        iframe.title = "YouTube Broadcast Preview";
        iframe.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
        iframe.setAttribute("allowfullscreen", "");
        previewFrame.appendChild(iframe);
      } else {
        previewFrame.textContent = "Enter a valid YouTube URL to preview stream";
      }

      var activeCopy = cfg[state.activeLang];
      previewMeta.innerHTML = "";
      previewMeta.appendChild(el("div", {}, [
        el("strong", { textContent: "Homepage Hero: " }),
        document.createTextNode(
          cfg.mode === "live"
            ? "Live Katha Active (Streams on primary hero)"
            : cfg.mode === "upcoming"
              ? "Upcoming Katha Active (Featured on primary hero)"
              : "Off (Shows default Gau Seva hero)"
        )
      ]));
      previewMeta.appendChild(el("div", {}, [
        el("strong", { textContent: "Title (" + state.activeLang.toUpperCase() + "): " }),
        document.createTextNode(activeCopy.title + (activeCopy.subtitle ? " — " + activeCopy.subtitle : ""))
      ]));
      previewMeta.appendChild(el("div", {}, [
        el("strong", { textContent: "Schedule: " }),
        document.createTextNode(activeCopy.dates + " · " + activeCopy.timings)
      ]));
      previewMeta.appendChild(el("div", {}, [
        el("strong", { textContent: "Venue: " }),
        document.createTextNode(activeCopy.venue)
      ]));
    }

    [
      { value: "live", label: "Live Now" },
      { value: "upcoming", label: "Upcoming" },
      { value: "off", label: "Off (Default Hero)" }
    ].forEach(function (opt) {
      var btn = el("button", {
        type: "button",
        className: "admin-segmented__btn" + (cfg.mode === opt.value ? " is-active" : ""),
        textContent: opt.label,
        onClick: function () {
          cfg.mode = opt.value;
          Object.keys(modeButtons).forEach(function (k) {
            modeButtons[k].classList.toggle("is-active", k === opt.value);
          });
          updatePreview();
        }
      });
      modeButtons[opt.value] = btn;
      segmented.appendChild(btn);
    });

    var urlInput = el("input", {
      id: "katha-yt-url",
      type: "url",
      required: "required",
      value: cfg.youtubeUrl,
      placeholder: "https://www.youtube.com/live/oAj72FVWEsM"
    });
    urlInput.addEventListener("input", function () {
      cfg.youtubeUrl = urlInput.value;
      updatePreview();
    });

    var langTabsWrap = el("div", { style: "display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;" });
    var tabs = el("div", { className: "admin-tabs", role: "tablist" });
    var localeFieldsWrap = el("div", { className: "admin-form" });

    function renderLocaleFields() {
      localeFieldsWrap.innerHTML = "";
      var copy = cfg[state.activeLang];

      function makeField(labelText, key, isTextarea) {
        var inputId = "field-" + state.activeLang + "-" + key;
        var control = isTextarea
          ? el("textarea", { id: inputId, rows: "3", value: copy[key] || "" })
          : el("input", { id: inputId, type: "text", value: copy[key] || "" });
        if (isTextarea) control.textContent = copy[key] || "";
        control.addEventListener("input", function () {
          copy[key] = control.value;
          updatePreview();
        });
        return el("div", { className: "admin-field" }, [
          el("label", { for: inputId, textContent: labelText }),
          control
        ]);
      }

      var isHi = state.activeLang === "hi";
      localeFieldsWrap.appendChild(makeField(isHi ? "Status / Eyebrow (Hindi)" : "Status / Eyebrow", "eyebrow", false));
      localeFieldsWrap.appendChild(el("div", { className: "admin-row-2" }, [
        makeField(isHi ? "Katha Title (Hindi)" : "Katha Title", "title", false),
        makeField(isHi ? "Highlight Subtitle (Hindi)" : "Highlight Subtitle", "subtitle", false)
      ]));
      localeFieldsWrap.appendChild(makeField(isHi ? "Description (Hindi)" : "Description", "description", true));
      localeFieldsWrap.appendChild(el("div", { className: "admin-row-2" }, [
        makeField(isHi ? "Dates (Hindi)" : "Dates", "dates", false),
        makeField(isHi ? "Timings (Hindi)" : "Timings", "timings", false)
      ]));
      localeFieldsWrap.appendChild(makeField(isHi ? "Venue (Hindi)" : "Venue", "venue", false));
      localeFieldsWrap.appendChild(el("div", { className: "admin-row-2" }, [
        makeField(isHi ? "Primary Button (Hindi)" : "Primary Button Label", "ctaPrimaryLabel", false),
        makeField(isHi ? "Secondary Button (Hindi)" : "Secondary Button Label", "ctaSecondaryLabel", false)
      ]));
    }

    var enTab = el("button", { type: "button", className: "admin-tab" + (state.activeLang === "en" ? " is-active" : ""), textContent: "English" });
    var hiTab = el("button", { type: "button", className: "admin-tab" + (state.activeLang === "hi" ? " is-active" : ""), textContent: "हिन्दी (Hindi)" });

    enTab.addEventListener("click", function () {
      state.activeLang = "en";
      enTab.classList.add("is-active");
      hiTab.classList.remove("is-active");
      renderLocaleFields();
      updatePreview();
    });
    hiTab.addEventListener("click", function () {
      state.activeLang = "hi";
      hiTab.classList.add("is-active");
      enTab.classList.remove("is-active");
      renderLocaleFields();
      updatePreview();
    });

    tabs.appendChild(enTab);
    tabs.appendChild(hiTab);
    langTabsWrap.appendChild(el("span", { style: "font-size:0.72rem;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:var(--color-maroon);", textContent: "Hero Copy Language" }));
    langTabsWrap.appendChild(tabs);

    var saveBtn = el("button", {
      type: "submit",
      className: "btn btn--dark",
      textContent: "Save & Publish Live Katha →"
    });

    var configForm = el("form", {
      className: "admin-form",
      onSubmit: function (e) {
        e.preventDefault();
        alertSlot.innerHTML = "";
        saveBtn.disabled = true;
        apiFetch("/api/admin/live-katha", {
          method: "PUT",
          body: JSON.stringify(cfg)
        })
          .then(function (saved) {
            state.config = saved;
            cfg = JSON.parse(JSON.stringify(saved));
            alertSlot.appendChild(renderAlert({
              type: "success",
              text: "Saved and published. Updated at " + new Date(saved.updatedAt).toLocaleTimeString() + "."
            }));
            updatePreview();
          })
          .catch(function (err) {
            if (err.status === 401) {
              state.token = null;
              state.statusMessage = { type: "error", text: err.message };
              renderLoginView();
              return;
            }
            alertSlot.appendChild(renderAlert({ type: "error", text: err.message }));
          })
          .then(function () {
            saveBtn.disabled = false;
          });
      }
    }, [
      el("div", { className: "admin-field" }, [
        el("label", { textContent: "Homepage Hero Mode" }),
        segmented,
        el("p", {
          className: "admin-field__hint",
          textContent: "When Live Now or Upcoming is selected, the homepage primary hero switches to the Live Katha broadcast."
        })
      ]),
      el("div", { className: "admin-field" }, [
        el("label", { for: "katha-yt-url", textContent: "YouTube Live or Video URL" }),
        urlInput,
        el("p", {
          className: "admin-field__hint",
          textContent: "Supports youtube.com/live/..., youtube.com/watch?v=..., and youtu.be/... links."
        })
      ]),
      langTabsWrap,
      localeFieldsWrap,
      saveBtn
    ]);

    formCard.appendChild(configForm);

    // Right column: Preview + Password Security
    var rightStack = el("div", { className: "admin-stack" });

    var previewCard = el("section", { className: "admin-card" }, [
      el("div", { className: "admin-card__head" }, [
        el("p", { className: "eyebrow", textContent: "Stream Preview" }),
        el("h2", { textContent: "Embedded Player" })
      ]),
      previewFrame,
      previewMeta
    ]);
    rightStack.appendChild(previewCard);

    var securityCard = el("section", { className: "admin-card" });
    securityCard.appendChild(el("div", { className: "admin-card__head" }, [
      el("p", { className: "eyebrow", textContent: "Account Security" }),
      el("h2", { textContent: "Admin Credentials" })
    ]));

    if (state.authSource === "env") {
      securityCard.appendChild(el("p", {
        className: "admin-card__desc",
        textContent: "Admin credentials are managed via server environment secrets (ADMIN_USERNAME and ADMIN_PASSWORD)."
      }));
    } else {
      var pwAlertSlot = el("div", { style: "margin-bottom: 12px;" });
      var curPw = el("input", { id: "cur-pw", type: "password", autocomplete: "current-password", required: "required" });
      var newPw = el("input", { id: "new-pw", type: "password", autocomplete: "new-password", required: "required", minlength: "12" });
      var genNewBtn = el("button", {
        type: "button",
        className: "admin-btn-sm",
        textContent: "Generate Strong Password",
        onClick: function () {
          var g = generateStrongPassword(16);
          newPw.value = g;
          newPw.type = "text";
        }
      });
      var copyNewBtn = el("button", {
        type: "button",
        className: "admin-btn-sm",
        textContent: "Copy New Password",
        onClick: function () {
          if (newPw.value) copyText(newPw.value, copyNewBtn);
        }
      });
      var changeBtn = el("button", {
        type: "submit",
        className: "btn btn--outline",
        textContent: "Update Password"
      });

      var pwForm = el("form", {
        className: "admin-form",
        onSubmit: function (e) {
          e.preventDefault();
          pwAlertSlot.innerHTML = "";
          changeBtn.disabled = true;
          apiFetch("/api/admin/change-password", {
            method: "POST",
            body: JSON.stringify({ currentPassword: curPw.value, newPassword: newPw.value })
          })
            .then(function () {
              curPw.value = "";
              newPw.value = "";
              pwAlertSlot.appendChild(renderAlert({ type: "success", text: "Admin password updated securely." }));
            })
            .catch(function (err) {
              pwAlertSlot.appendChild(renderAlert({ type: "error", text: err.message }));
            })
            .then(function () {
              changeBtn.disabled = false;
            });
        }
      }, [
        pwAlertSlot,
        el("div", { className: "admin-field" }, [
          el("label", { for: "cur-pw", textContent: "Current Password" }),
          curPw
        ]),
        el("div", { className: "admin-field" }, [
          el("label", { for: "new-pw", textContent: "New Strong Password" }),
          newPw,
          el("div", { className: "admin-pw-tools" }, [genNewBtn, copyNewBtn])
        ]),
        changeBtn
      ]);
      securityCard.appendChild(pwForm);
    }

    rightStack.appendChild(securityCard);

    grid.appendChild(formCard);
    grid.appendChild(rightStack);
    root.appendChild(grid);

    renderLocaleFields();
    updatePreview();
  }

  function loadConfigAndRenderDashboard() {
    return apiFetch("/api/live-katha", { method: "GET" }).then(function (config) {
      state.config = config;
      renderDashboardView();
    });
  }

  apiFetch("/api/admin/status", { method: "GET" })
    .then(function (status) {
      state.authSource = status.authSource;
      state.usernameHint = status.usernameHint || "admin@surbhikripapariwar.com";
      if (status.authSource === "unclaimed") {
        renderSetupView();
      } else {
        renderLoginView();
      }
    })
    .catch(function () {
      root.innerHTML = "";
      root.appendChild(el("div", { className: "admin-auth-wrap" }, [
        el("section", { className: "admin-card" }, [
          renderAlert({ type: "error", text: "Unable to connect to the server. Please refresh the page." })
        ])
      ]));
    });
})();
