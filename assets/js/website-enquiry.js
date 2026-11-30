(function () {
  "use strict";

  var config = window.OPTBP_SITE_CONFIG;
  var recaptchaScript;

  function loadRecaptcha() {
    if (window.grecaptcha && typeof window.grecaptcha.execute === "function") {
      return Promise.resolve();
    }
    if (recaptchaScript) {
      return recaptchaScript;
    }

    recaptchaScript = new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = "https://www.google.com/recaptcha/api.js?render=" + encodeURIComponent(config.recaptchaSiteKey);
      script.async = true;
      script.onload = function () {
        if (!window.grecaptcha || typeof window.grecaptcha.ready !== "function") {
          recaptchaScript = null;
          reject(new Error("reCAPTCHA did not load"));
          return;
        }
        window.grecaptcha.ready(resolve);
      };
      script.onerror = function () {
        recaptchaScript = null;
        reject(new Error("reCAPTCHA could not load"));
      };
      document.head.appendChild(script);
    });
    return recaptchaScript;
  }

  function showMessage(form, text, isError) {
    var message = form.querySelector(".form-message");
    if (message) {
      message.textContent = text;
      message.classList.toggle("form-error", Boolean(isError));
    }
  }

  function setBusy(form, busy) {
    var button = form.querySelector('button[type="submit"]');
    if (button) {
      button.disabled = busy;
      button.setAttribute("aria-busy", String(busy));
    }
  }

  function formValue(form, name) {
    var field = form.elements.namedItem(name);
    return field ? field.value.trim() : "";
  }

  function submit(form) {
    showMessage(form, "", false);
    setBusy(form, true);

    loadRecaptcha()
      .then(function () {
        return window.grecaptcha.execute(config.recaptchaSiteKey, { action: "website_enquiry" });
      })
      .then(function (captchaToken) {
        return fetch(config.websiteEnquiryUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formValue(form, "name"),
            workEmail: formValue(form, "workEmail"),
            organisation: formValue(form, "organisation"),
            message: formValue(form, "message"),
            subject: formValue(form, "subject"),
            captchaToken: captchaToken,
            website: formValue(form, "website")
          })
        });
      })
      .then(function (response) {
        return response.json().catch(function () { return null; }).then(function (body) {
          if (!response.ok || !body || body.success !== true) {
            throw new Error("The enquiry was not accepted");
          }
          return body;
        });
      })
      .then(function () {
        if (typeof window.gtag === "function") {
          window.gtag("event", "demo_request_success", { form_id: form.id });
        }
        form.reset();
        var message = form.querySelector(".form-message");
        if (message) { message.textContent = ""; }
        var confirmation = form.querySelector(".thankyou_message");
        if (confirmation) { confirmation.hidden = false; }
        form.querySelectorAll("label, input, textarea, button, .captcha-notice").forEach(function (element) {
          if (!element.closest(".website-field")) { element.hidden = true; }
        });
      })
      .catch(function () {
        showMessage(form, "We couldn't send your enquiry. Please try again or email support@optbp.com.", true);
        setBusy(form, false);
      });
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!config || !config.websiteEnquiryUrl || !config.recaptchaSiteKey) { return; }
    document.querySelectorAll("form[data-website-enquiry]").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!form.reportValidity()) { return; }
        submit(form);
      });
    });
  });
})();
