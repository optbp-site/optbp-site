(function () {
  "use strict";

  var measurementId = "G-Q7MJJGJZ68";
  var storageKey = "optbp_analytics_consent";
  var themeOnly = document.currentScript.hasAttribute("data-theme-only");
  var supportsTheme = !document.currentScript.hasAttribute("data-no-theme");
  var themeKey = "optbp_theme";
  var themeQuery = window.matchMedia("(prefers-color-scheme: dark)");
  var themeChoice = readPreference(themeKey);
  var themeSelect;
  var panel;
  var settingsButton;
  var openedFromSettings = false;

  if (supportsTheme) {
    applyTheme();
    themeQuery.addEventListener("change", applyTheme);
    window.addEventListener("storage", function (event) {
      if (event.key === themeKey || event.key === null) {
        themeChoice = readPreference(themeKey);
        applyTheme();
      }
    });
  }

  if (!themeOnly) {
    // Keep existing event handlers safe while analytics is unavailable.
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {};
  }

  function readPreference(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function savePreference(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {
      // The current page still reflects the selected preference.
    }
  }

  function applyTheme() {
    var mode = themeChoice === "dark" || themeChoice === "light"
      ? themeChoice
      : "system";
    var theme = mode === "system" ? (themeQuery.matches ? "dark" : "light") : mode;
    document.documentElement.dataset.theme = theme;
    if (themeSelect) themeSelect.value = mode;
  }

  function changeTheme() {
    themeChoice = themeSelect.value;
    savePreference(themeKey, themeChoice);
    applyTheme();
  }

  function loadAnalytics() {
    window["ga-disable-" + measurementId] = false;
    if (document.querySelector('script[data-optbp-ga="true"]')) {
      window.gtag("event", "page_view");
      return;
    }

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", measurementId);

    var script = document.createElement("script");
    script.async = true;
    script.dataset.optbpGa = "true";
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
    document.head.appendChild(script);
  }

  function removeAnalyticsCookies() {
    var hostname = window.location.hostname;
    var domains = [hostname];
    var parts = hostname.split(".");
    if (parts.length > 2) domains.push("." + parts.slice(-2).join("."));
    if (hostname.indexOf(".") !== -1) domains.push("." + hostname);

    document.cookie.split(";").forEach(function (cookie) {
      var name = cookie.trim().split("=")[0];
      if (name !== "_ga" && name.indexOf("_ga_") !== 0) return;

      domains.forEach(function (domain) {
        document.cookie = name + "=; Max-Age=0; path=/; domain=" + domain + "; SameSite=Lax";
      });
      document.cookie = name + "=; Max-Age=0; path=/; SameSite=Lax";
    });
  }

  function dismiss() {
    if (!panel) return;
    panel.remove();
    panel = null;
    settingsButton.setAttribute("aria-expanded", "false");
    settingsButton.removeAttribute("aria-controls");
    if (openedFromSettings) settingsButton.focus({ preventScroll: true });
    openedFromSettings = false;
  }

  function dismissForSession() {
    try {
      window.sessionStorage.setItem(storageKey + "_dismissed", "true");
    } catch (_) {
      // The prompt can still be dismissed on this page.
    }
    dismiss();
  }

  function wasDismissed() {
    try {
      return window.sessionStorage.getItem(storageKey + "_dismissed") === "true";
    } catch (_) {
      return false;
    }
  }

  function choose(value) {
    savePreference(storageKey, value);
    if (value === "accepted") loadAnalytics();
    else {
      window["ga-disable-" + measurementId] = true;
      removeAnalyticsCookies();
    }
    dismiss();
  }

  function showPrompt(fromSettings) {
    if (panel) return;
    openedFromSettings = fromSettings;
    settingsButton.setAttribute("aria-expanded", "true");
    settingsButton.setAttribute("aria-controls", "optbp-analytics-preferences");

    panel = document.createElement("section");
    panel.id = "optbp-analytics-preferences";
    panel.className = "optbp-consent";
    panel.tabIndex = -1;
    panel.setAttribute("aria-label", "Analytics preferences");
    panel.setAttribute("role", "region");
    panel.innerHTML =
      '<div class="optbp-consent__copy"><strong>Help us improve this website</strong>' +
      '<p>Optional Google Analytics helps us understand how visitors use the site. It is off unless you choose to allow it. Your choice is saved in this browser.</p>' +
      '<a href="/privacy.html">Read our privacy notice</a></div>' +
      '<div class="optbp-consent__actions">' +
      '<button type="button" class="optbp-consent__accept">Allow analytics</button>' +
      '<button type="button" class="optbp-consent__reject">Reject analytics</button>' +
      '</div>' +
      '<button type="button" class="optbp-consent__close" aria-label="Close analytics preferences">&times;</button>';

    panel.querySelector(".optbp-consent__accept").addEventListener("click", function () { choose("accepted"); });
    panel.querySelector(".optbp-consent__reject").addEventListener("click", function () { choose("rejected"); });
    panel.querySelector(".optbp-consent__close").addEventListener("click", dismissForSession);
    panel.addEventListener("keydown", function (event) {
      if (event.key === "Escape") dismissForSession();
    });
    document.body.appendChild(panel);
    if (fromSettings) panel.focus();
  }

  function addControls() {
    var controls = document.createElement("div");
    controls.className = "site-utilities";

    if (!themeOnly) {
      settingsButton = document.createElement("button");
      settingsButton.type = "button";
      settingsButton.className = "optbp-consent-settings";
      settingsButton.textContent = "Privacy settings";
      settingsButton.setAttribute("aria-expanded", "false");
      settingsButton.addEventListener("click", function () {
        if (panel) dismissForSession();
        else showPrompt(true);
      });
      controls.appendChild(settingsButton);
    }

    if (supportsTheme) {
      var appearance = document.createElement("div");
      appearance.className = "site-appearance";
      appearance.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor"/></svg>' +
        '<select aria-label="Appearance"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select>';
      themeSelect = appearance.querySelector("select");
      themeSelect.addEventListener("change", changeTheme);
      applyTheme();
      controls.appendChild(appearance);
    }

    (document.querySelector(".site-footer") || document.body).appendChild(controls);
  }

  function start() {
    addControls();
    if (themeOnly) return;

    var choice = readPreference(storageKey);
    if (choice === "accepted") loadAnalytics();
    else if (choice !== "rejected" && !wasDismissed()) showPrompt(false);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
