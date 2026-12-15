(function () {
  var header = document.querySelector(".header");
  var toggle = document.querySelector(".header__toggle");
  var nav = document.querySelector(".nav");
  if (!header || !toggle || !nav) return;

  var small = window.matchMedia("(max-width: 900px)");

  function setMenu(open) {
    header.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "Đóng menu" : "Mở menu");
    if (!open) closeGroups();
  }

  function setGroup(item, open) {
    item.classList.toggle("is-open", open);
    item.querySelector(".nav__expand").setAttribute("aria-expanded", open);
  }

  function closeGroups() {
    nav.querySelectorAll(".nav__item.is-open").forEach(function (item) {
      setGroup(item, false);
    });
  }

  nav.querySelectorAll(".nav__item").forEach(function (item) {
    var link = item.querySelector(".nav__link");
    var button = document.createElement("button");
    button.type = "button";
    button.className = "nav__expand";
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", "Mục con của " + link.textContent.trim());
    link.after(button);

    button.addEventListener("click", function () {
      var open = !item.classList.contains("is-open");
      closeGroups();
      setGroup(item, open);
    });
  });

  toggle.addEventListener("click", function () {
    setMenu(!header.classList.contains("is-open"));
  });

  nav.addEventListener("click", function (event) {
    if (event.target.closest("a")) setMenu(false);
  });

  document.addEventListener("click", function (event) {
    if (!header.contains(event.target)) setMenu(false);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && header.classList.contains("is-open")) {
      setMenu(false);
      toggle.focus();
    }
  });

  small.addEventListener("change", function () {
    setMenu(false);
  });
})();
