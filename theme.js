(function () {
  var k = "rf-theme";
  function get() {
    try {
      return localStorage.getItem(k) || "dark";
    } catch (e) {
      return "dark";
    }
  }
  function apply(t) {
    var root = document.documentElement;
    if (root.dataset.theme && root.dataset.theme !== t) {
      root.classList.remove("theme-flipping");
      void root.offsetWidth;
      root.classList.add("theme-flipping");
      setTimeout(function () {
        root.classList.remove("theme-flipping");
      }, 650);
    }
    root.dataset.theme = t;
    document.querySelectorAll("[data-theme-toggle]").forEach(function (b) {
      b.setAttribute("aria-pressed", t === "light");
      b.querySelector(".theme-label").textContent =
        t === "light" ? "Dark" : "Light";
    });
  }
  window.__rfTheme = { get: get, apply: apply };
  document.addEventListener("DOMContentLoaded", function () {
    apply(get());
    document.querySelectorAll("[data-theme-toggle]").forEach(function (b) {
      b.addEventListener("click", function () {
        var t = get() === "light" ? "dark" : "light";
        try {
          localStorage.setItem(k, t);
        } catch (e) {}
        apply(t);
      });
    });
  });
})();
