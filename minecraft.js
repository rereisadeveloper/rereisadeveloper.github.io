// Pixel particles + blocky reveal. Generic pixel art, no game assets.
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  function burst(x, y, n, big) {
    for (var i = 0; i < n; i++) {
      var p = document.createElement("span");
      p.className = "px-particle";
      var s = (big ? 5 : 4) + Math.floor(Math.random() * 5);
      p.style.width = p.style.height = s + "px";
      p.style.left = x + "px";
      p.style.top = y + "px";
      if (Math.random() < 0.18) p.classList.add("grass");
      document.body.appendChild(p);
      var dx = (Math.random() - 0.5) * (big ? 190 : 90),
        dy = -(30 + Math.random() * (big ? 120 : 60));
      p.animate(
        [
          { transform: "translate(-50%,-50%)", opacity: 1 },
          {
            transform:
              "translate(calc(-50% + " +
              dx +
              "px)," +
              (dy + 130) +
              "px) rotate(" +
              (Math.random() * 180 - 90) +
              "deg)",
            opacity: 0,
          },
        ],
        {
          duration: 520 + Math.random() * 420,
          easing: "cubic-bezier(.2,.8,.4,1)",
        },
      ).onfinish = (function (el) {
        return function () {
          el.remove();
        };
      })(p);
    }
  }
  document.addEventListener("pointerdown", function (e) {
    burst(e.clientX, e.clientY, 14, true);
  });
  var last = 0;
  document.addEventListener("pointerover", function (e) {
    if (
      !e.target.closest ||
      !e.target.closest(".card,.btn,.pill,.mc-block,.bubble")
    )
      return;
    var now = Date.now();
    if (now - last < 260) return;
    last = now;
    burst(e.clientX, e.clientY, 4, false);
  });
  // Sections pop in block-by-block on scroll
  var secs = document.querySelectorAll("section,.hero,.page");
  secs.forEach(function (s) {
    s.classList.add("mc-reveal");
  });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("mc-in");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    secs.forEach(function (s) {
      io.observe(s);
    });
  } else
    secs.forEach(function (s) {
      s.classList.add("mc-in");
    });
})();
