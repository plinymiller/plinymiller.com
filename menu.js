(function () {
  var toggle = document.querySelector(".menu-toggle");
  var panel = document.getElementById("site-menu");
  if (!toggle || !panel) return;

  function isOpen() {
    return toggle.getAttribute("aria-expanded") === "true";
  }

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    panel.hidden = !open;
  }

  toggle.addEventListener("click", function (event) {
    event.stopPropagation();
    setOpen(!isOpen());
  });

  document.addEventListener("click", function (event) {
    if (!isOpen()) return;
    if (toggle.contains(event.target) || panel.contains(event.target)) return;
    setOpen(false);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });
})();
