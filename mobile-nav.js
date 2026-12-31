// Mobile nav: under 760px the bubble nav collapses into a Minecraft
// block/chest-style Menu button; the links drop down in a panel.
// Desktop is untouched (links wrapper uses display:contents there).
(function () {
  "use strict";
  var BREAKPOINT = 760;

  function isMobileWidth(width) {
    return width <= BREAKPOINT;
  }
  function shouldCloseOnResize(width, open) {
    return !!open && !isMobileWidth(width);
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      BREAKPOINT: BREAKPOINT,
      isMobileWidth: isMobileWidth,
      shouldCloseOnResize: shouldCloseOnResize,
      init: init,
    };
  }
  if (typeof document === "undefined") return;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      init(document, window);
    });
  } else {
    init(document, window);
  }

  function init(doc, win) {
    var nav = doc.querySelector(".bubble-nav");
    if (!nav || nav.querySelector(".mc-menu-btn")) return null;

    var links = [].slice.call(nav.querySelectorAll("a.bubble"));
    if (!links.length) return null;

    // Wrap the links so they can become the dropdown panel on mobile.
    // On desktop .nav-links is display:contents, so layout is unchanged.
    var panel = doc.createElement("div");
    panel.className = "nav-links";
    panel.id = "nav-links-panel";
    nav.insertBefore(panel, links[0]);
    links.forEach(function (link) {
      panel.appendChild(link);
    });

    var button = doc.createElement("button");
    button.type = "button";
    button.className = "mc-menu-btn";
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", panel.id);
    button.setAttribute("aria-haspopup", "true");
    button.setAttribute("aria-label", "Open menu");
    button.innerHTML =
      '<span class="mc-chest" aria-hidden="true"><span class="mc-chest-lid"></span><span class="mc-chest-body"></span><span class="mc-chest-latch"></span></span>' +
      '<span class="mc-menu-label">Menu</span>';

    var logo = nav.querySelector(".logo");
    if (logo && logo.nextSibling) nav.insertBefore(button, logo.nextSibling);
    else if (logo) nav.appendChild(button);
    else nav.insertBefore(button, panel);

    nav.classList.add("has-mobile-menu");
    var open = false;

    function setOpen(next, focusButton) {
      open = !!next;
      nav.classList.toggle("nav-open", open);
      button.setAttribute("aria-expanded", open ? "true" : "false");
      button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      if (!open && focusButton && button.focus) button.focus();
    }
    function toggle() {
      setOpen(!open, false);
    }
    function close(focusButton) {
      if (open) setOpen(false, focusButton);
    }

    button.addEventListener("click", function (event) {
      if (event.stopPropagation) event.stopPropagation();
      toggle();
    });

    // Close when a link in the panel is tapped.
    panel.addEventListener("click", function (event) {
      var target = event.target;
      var link = target && target.closest ? target.closest("a") : null;
      if (link) close(false);
    });

    // Close on outside tap/click. Theme toggle lives inside nav, so
    // using it never closes (or is blocked by) the panel.
    doc.addEventListener("click", function (event) {
      if (open && nav.contains && !nav.contains(event.target)) close(false);
    });

    doc.addEventListener("keydown", function (event) {
      if (open && (event.key === "Escape" || event.key === "Esc")) close(true);
    });

    if (win && win.addEventListener) {
      win.addEventListener("resize", function () {
        if (shouldCloseOnResize(win.innerWidth, open)) close(false);
      });
    }

    return {
      nav: nav,
      panel: panel,
      button: button,
      isOpen: function () {
        return open;
      },
      setOpen: setOpen,
      toggle: toggle,
      close: close,
    };
  }
})();
