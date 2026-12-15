(function () {
  var PER_PAGE = 8;
  var filter = document.querySelector(".filter");
  var nav = document.querySelector(".pagination");
  var cards = Array.prototype.slice.call(document.querySelectorAll(".shop-card"));
  var page = 1;

  function readHash() {
    var radio = document.getElementById("cat-" + location.hash.slice(1));
    if (radio) radio.checked = true;
  }

  function render() {
    var category = filter.querySelector("input:checked").id.replace("cat-", "");
    var matches = cards.filter(function (card) {
      return category === "all" || card.classList.contains(category);
    });
    var pages = Math.max(1, Math.ceil(matches.length / PER_PAGE));
    page = Math.min(page, pages);
    cards.forEach(function (card) {
      var index = matches.indexOf(card);
      card.hidden = index < (page - 1) * PER_PAGE || index >= page * PER_PAGE;
    });

    var html = "";
    for (var i = 1; i <= pages; i++) {
      html += '<button type="button" class="pagination__item' + (i === page ? ' is-active" aria-current="page' : "") + '" data-page="' + i + '" aria-label="Trang ' + i + '">' + i + "</button>";
    }
    if (page < pages) {
      html += '<button type="button" class="pagination__item pagination__next" data-page="' + (page + 1) + '">Next <img src="../../assets/icons/chevron-right.svg" alt="" width="6" height="9"></button>';
    }
    nav.innerHTML = html;
  }

  filter.addEventListener("change", function () {
    page = 1;
    render();
  });

  nav.addEventListener("click", function (event) {
    var button = event.target.closest("[data-page]");
    if (!button) return;
    page = Number(button.dataset.page);
    render();
    filter.scrollIntoView({ block: "center" });
    nav.querySelector(".is-active").focus({ preventScroll: true });
  });

  window.addEventListener("hashchange", function () {
    readHash();
    page = 1;
    render();
  });

  readHash();
  render();
})();
