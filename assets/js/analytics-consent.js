(function () {
  "use strict";

  var measurementId = "G-Q7MJJGJZ68";
  var storageKey = "optbp_analytics_consent";
  var choice;
  var panel;
  var settingsButton;

  // Keep existing event handlers safe while analytics is unavailable.
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {};

  function readChoice() {
    try {
      return window.localStorage.getItem(storageKey);
    } catch (_) {
      return null;
    }
  }

  function saveChoice(value) {
    try {
      window.localStorage.setItem(storageKey, value);
      return true;
    } catch (_) {
      return false;
    }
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
    if (panel) panel.remove();
    panel = null;
    if (settingsButton) settingsButton.hidden = false;
  }

  function choose(value) {
    choice = value;
    saveChoice(value);
    if (value === "accepted") loadAnalytics();
    else {
      window["ga-disable-" + measurementId] = true;
      removeAnalyticsCookies();
    }
    dismiss();
  }

  function showPrompt() {
    if (panel) return;
    if (settingsButton) settingsButton.hidden = true;

    panel = document.createElement("section");
    panel.className = "optbp-consent";
    panel.setAttribute("aria-label", "Analytics preferences");
    panel.setAttribute("role", "region");
    panel.innerHTML =
      '<div class="optbp-consent__copy"><strong>Help us improve this website</strong>' +
      '<p>Optional Google Analytics helps us understand how visitors use the site. It is off unless you choose to allow it. Your choice is saved in this browser.</p>' +
      '<a href="/privacy.html">Read our privacy notice</a></div>' +
      '<div class="optbp-consent__actions">' +
      '<button type="button" class="optbp-consent__accept">Allow analytics</button>' +
      '<button type="button" class="optbp-consent__reject">Reject analytics</button>' +
      '</div>';

    panel.querySelector(".optbp-consent__accept").addEventListener("click", function () { choose("accepted"); });
    panel.querySelector(".optbp-consent__reject").addEventListener("click", function () { choose("rejected"); });
    document.body.appendChild(panel);
  }

  function addSettingsControl() {
    settingsButton = document.createElement("button");
    settingsButton.type = "button";
    settingsButton.className = "optbp-consent-settings";
    settingsButton.textContent = "Privacy settings";
    settingsButton.setAttribute("aria-label", "Change analytics preferences");
    settingsButton.addEventListener("click", showPrompt);
    document.body.appendChild(settingsButton);
  }

  function start() {
    choice = readChoice();
    addSettingsControl();

    if (choice === "accepted") loadAnalytics();
    else if (choice !== "rejected") showPrompt();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
