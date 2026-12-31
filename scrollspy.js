// Scrollspy: the bubble nav indicator slides to the section you're in,
// the active bubble expands, and the whole nav shifts subtly per section.
(function (root) {
  function pickActive(sections, scrollY, offset) {
    if (!sections || !sections.length) return null;
    var line = scrollY + (offset || 0),
      active = sections[0].id;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].top <= line) active = sections[i].id;
      else break;
    }
    return active;
  }
  function navShift(index, count) {
    if (count < 2) return 0;
    var mid = (count - 1) / 2;
    return Math.round((index - mid) * 5); // subtle: a few px toward the active side
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { pickActive: pickActive, navShift: navShift };
  }
  if (typeof document === "undefined") return;

  document.addEventListener("DOMContentLoaded", function () {
    var shell = document.querySelector(".nav-shell");
    var nav = document.querySelector(".bubble-nav");
    if (!shell || !nav) return;

    // Sliding bubble indicator behind the active link.
    var indicator = document.createElement("span");
    indicator.className = "nav-indicator";
    indicator.setAttribute("aria-hidden", "true");
    nav.insertBefore(indicator, nav.firstChild);

    // Same-page section links: #projects, #skills, ... plus the logo (#top).
    var links = [].slice.call(nav.querySelectorAll('a[href^="#"]'));
    var entries = [];
    links.forEach(function (a) {
      var id = a.getAttribute("href").slice(1);
      var el = id && document.getElementById(id);
      if (el) entries.push({ id: id, link: a, el: el });
    });

    // Project pages: no same-page sections, so light up the current page's bubble.
    if (!entries.length) {
      var here = location.pathname.split("/").pop();
      var current = [].slice
        .call(nav.querySelectorAll("a.bubble"))
        .filter(function (a) {
          return a.getAttribute("href") === here;
        })[0];
      if (current) {
        current.classList.add("active");
        current.setAttribute("aria-current", "page");
        nav.dataset.activeSection = here.replace(".html", "");
        moveIndicator(current);
        shell.style.setProperty("--nav-shift", "0px");
      }
      window.addEventListener("resize", function () {
        if (current) moveIndicator(current);
      });
      return;
    }

    var activeId = null,
      ticking = false;

    function moveIndicator(link) {
      if (!link) return;
      indicator.style.left = link.offsetLeft + "px";
      indicator.style.top = link.offsetTop + "px";
      indicator.style.width = link.offsetWidth + "px";
      indicator.style.height = link.offsetHeight + "px";
      indicator.classList.add("ready");
    }

    function setActive(id) {
      if (id === activeId) {
        // still re-place: layout may have shifted (wrap/resize)
        var cur = entries.filter(function (e) {
          return e.id === id;
        })[0];
        if (cur) moveIndicator(cur.link);
        return;
      }
      activeId = id;
      var index = 0;
      entries.forEach(function (e, i) {
        var on = e.id === id;
        e.link.classList.toggle("active", on);
        if (on) {
          e.link.setAttribute("aria-current", "true");
          index = i;
          moveIndicator(e.link);
        } else e.link.removeAttribute("aria-current");
      });
      nav.dataset.activeSection = id;
      shell.style.setProperty(
        "--nav-shift",
        navShift(index, entries.length) + "px",
      );
    }

    function update() {
      ticking = false;
      var navH = shell.offsetHeight || 90;
      var sections = entries
        .map(function (e) {
          return {
            id: e.id,
            top: e.el.getBoundingClientRect().top + window.scrollY,
          };
        })
        .sort(function (a, b) {
          return a.top - b.top;
        });
      // At the very bottom the last section wins even if it's short (Contact).
      var atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      setActive(
        atBottom
          ? sections[sections.length - 1].id
          : pickActive(sections, window.scrollY, navH + 70),
      );
      shell.classList.toggle("nav-scrolled", window.scrollY > 40);
    }
    function requestUpdate() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }

    entries.forEach(function (e) {
      e.link.addEventListener("click", function () {
        setActive(e.id);
      });
    });
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    window.addEventListener("load", update);
    update();
  });
})(this);
