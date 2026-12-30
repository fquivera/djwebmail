/* Global accessible password visibility toggle for [data-password-toggle] buttons.
 *
 * Uses event delegation so both full-page renders and HTMX-swapped partials work
 * without inline scripts (strict CSP compliant). All labels are read from the
 * server-translated data-label-show / data-label-hide attributes.
 */
(function () {
  "use strict";

  function setPasswordVisibility(btn, input, visible) {
    input.type = visible ? "text" : "password";
    btn.setAttribute("aria-pressed", visible ? "true" : "false");

    var label = btn.getAttribute(visible ? "data-label-hide" : "data-label-show");
    if (label) {
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
    }

    var showIcon = btn.querySelector('[data-password-icon="show"]');
    var hideIcon = btn.querySelector('[data-password-icon="hide"]');
    if (showIcon) {
      showIcon.classList.toggle("hidden", visible);
    }
    if (hideIcon) {
      hideIcon.classList.toggle("hidden", !visible);
    }
  }

  function resetFormPasswords(root) {
    if (!root || typeof root.querySelectorAll !== "function") {
      return;
    }
    var buttons = root.querySelectorAll("[data-password-toggle]");
    buttons.forEach(function (btn) {
      var targetId = btn.getAttribute("data-password-toggle");
      var input = targetId ? document.getElementById(targetId) : null;
      if (input && input.type !== "password") {
        setPasswordVisibility(btn, input, false);
      }
    });
  }

  document.addEventListener("click", function (event) {
    if (!(event.target instanceof Element)) {
      return;
    }
    var btn = event.target.closest("[data-password-toggle]");
    if (!btn) {
      return;
    }
    var targetId = btn.getAttribute("data-password-toggle");
    var input = targetId ? document.getElementById(targetId) : null;
    if (!input) {
      return;
    }
    setPasswordVisibility(btn, input, input.type === "password");
  });

  document.addEventListener("submit", function (event) {
    resetFormPasswords(event.target);
  });

  document.addEventListener("htmx:beforeRequest", function (event) {
    var elt = event.detail && event.detail.elt;
    if (elt && typeof elt.closest === "function") {
      var form = elt.tagName === "FORM" ? elt : elt.closest("form");
      if (form) {
        resetFormPasswords(form);
      }
    }
  });
})();
