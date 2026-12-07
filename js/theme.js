/*
 * theme.js — light / dark theme. Loaded in <head> so the right colours are there
 * before the page is drawn (no flash).
 *
 * By default the site follows the device setting. The toggle in the nav bar
 * (see main.js) saves a choice; choosing the same theme as the device clears it
 * again, so the site goes back to following the device.
 */
(function () {
  var KEY = "theme";
  var device = window.matchMedia("(prefers-color-scheme: dark)");
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* storage off */ }

  function deviceTheme() { return device.matches ? "dark" : "light"; }

  function apply() {
    document.documentElement.setAttribute("data-theme", saved || deviceTheme());
    document.dispatchEvent(new CustomEvent("themechange"));
  }

  window.getTheme = function () { return saved || deviceTheme(); };

  window.setTheme = function (theme) {
    saved = theme === deviceTheme() ? null : theme;
    try {
      if (saved) localStorage.setItem(KEY, saved);
      else localStorage.removeItem(KEY);
    } catch (e) { /* storage off */ }
    apply();
  };

  device.addEventListener("change", function () { if (!saved) apply(); });
  apply();
})();
