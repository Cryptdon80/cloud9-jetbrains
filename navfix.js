/* Fearless single header nav 2026-12-25.
   Burger toggles one menu. Link tap lands and closes.
   Single active link from click and scroll position. */
(function () {
  var btn = document.getElementById("menuBtn");
  var menu = document.getElementById("menu");
  if (!btn || !menu) return;
  var links = Array.prototype.slice.call(menu.querySelectorAll('a[href^="#"]'));
  var lockUntil = 0;
  function setActive(link) {
    links.forEach(function (a) {
      var on = a === link;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }
  function close() {
    menu.classList.remove("open");
    btn.classList.remove("open");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Open menu");
  }
  links.forEach(function (a) {
    a.addEventListener("click", function () {
      lockUntil = Date.now() + 1200;
      setActive(a);
      close();
    });
  });
  document.addEventListener("click", function (e) {
    if (menu.classList.contains("open") && !e.target.closest(".topbar")) close();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") close();
  });
  window.addEventListener("hashchange", close);
  if ("IntersectionObserver" in window) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      if (Date.now() < lockUntil) return;
      entries.forEach(function (en) {
        if (en.isIntersecting && byId[en.target.id]) setActive(byId[en.target.id]);
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    Object.keys(byId).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }
})();
