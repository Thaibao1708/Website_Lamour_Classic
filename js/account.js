(function () {
  var L = window.Lamour;
  var esc = L.escapeHtml;

  function $(selector) {
    return document.querySelector(selector);
  }

  function load(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch (e) {
      return fallback;
    }
  }

  function loadList(key, fallback, valid) {
    var items = load(key, fallback);
    return Array.isArray(items) ? items.filter(valid) : fallback;
  }

  function store(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  function setupAddresses() {
    var list = $(".address-list");
    if (!list) return;
    var KEY = "lamour-addresses";
    var box = $(".address-add");
    var form = $(".address-add__form");
    var toggle = $(".address-add__toggle");
    var editing = null;
    var removing = null;
    var items = loadList(KEY, [
      { id: 1, fullname: "Lê Thiên", phone: "092******223", address: "12 Nguyễn Trãi, Phường 2, Quận 5, TP. Hồ Chí Minh", main: true },
      { id: 2, fullname: "Lê Thiên", phone: "092******223", address: "45 Tôn Đức Thắng, Phường Mỹ Bình, TP. Long Xuyên, An Giang", main: false }
    ], function (item) {
      return Boolean(item && item.id && item.fullname && item.phone && item.address);
    });

    function byId(id) {
      return items.filter(function (item) { return item.id === id; })[0];
    }

    function setMain(id) {
      items.forEach(function (item) { item.main = item.id === id; });
    }

    function render() {
      store(KEY, items);
      $(".address-empty").hidden = items.length > 0;
      list.innerHTML = items.map(function (item) {
        return (
          '<li class="address-card' + (item.main ? " is-default" : "") + '" data-id="' + Number(item.id) + '">' +
            '<div class="address-card__info">' +
              '<p class="address-card__name">' + esc(item.fullname) + " <span>|</span> " + esc(item.phone) + "</p>" +
              '<p class="address-card__text">' + esc(item.address) + "</p>" +
              (item.main ? '<span class="address-card__badge">Mặc định</span>' : "") +
            "</div>" +
            '<div class="address-card__actions">' +
              '<button type="button" class="address-card__edit">Sửa</button>' +
              '<a href="#delete-address" class="address-card__delete">Xóa</a>' +
              (item.main ? "" : '<button type="button" class="address-card__set">Đặt làm mặc định</button>') +
            "</div>" +
          "</li>"
        );
      }).join("");
    }

    function reset() {
      editing = null;
      form.reset();
      toggle.textContent = "+ Thêm địa chỉ mới";
      box.open = false;
    }

    toggle.addEventListener("click", function () {
      if (box.open) {
        editing = null;
        form.reset();
        toggle.textContent = "+ Thêm địa chỉ mới";
      }
    });

    list.addEventListener("click", function (event) {
      var card = event.target.closest(".address-card");
      if (!card) return;
      var id = Number(card.dataset.id);
      if (event.target.closest(".address-card__edit")) {
        var item = byId(id);
        editing = id;
        form.elements.fullname.value = item.fullname;
        form.elements.phone.value = item.phone.indexOf("*") === -1 ? item.phone : "";
        form.elements.address.value = item.address;
        form.elements.default.checked = item.main;
        toggle.textContent = "Đóng, không sửa nữa";
        box.open = true;
        form.elements.fullname.focus();
      } else if (event.target.closest(".address-card__delete")) {
        removing = id;
      } else if (event.target.closest(".address-card__set")) {
        setMain(id);
        render();
      }
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var item = editing ? byId(editing) : { id: Date.now(), main: false };
      item.fullname = form.elements.fullname.value.trim();
      item.phone = form.elements.phone.value.trim();
      item.address = form.elements.address.value.trim();
      if (!editing) items.push(item);
      if (form.elements.default.checked || items.length === 1) setMain(item.id);
      reset();
      render();
    });

    $(".delete-address__yes").addEventListener("click", function () {
      var wasMain = removing && byId(removing) && byId(removing).main;
      items = items.filter(function (item) { return item.id !== removing; });
      if (wasMain && items.length) setMain(items[0].id);
      if (editing === removing) reset();
      removing = null;
      render();
    });

    render();
  }

  var FAVORITES_KEY = "lamour-favorites";

  function readFavorites() {
    var P = "assets/images/products/";
    return loadList(FAVORITES_KEY, [
      { id: "croissant-bo-phap", name: "Croissant Bơ Pháp", price: 55000, image: P + "shop-croissant-bo-phap.png", url: "pages/products/product.html" },
      { id: "banh-macaron-dau", name: "Bánh Macaron Dâu", price: 85000, image: P + "shop-macaron-dau.png", url: "pages/products/product-banh-macaron-dau.html" },
      { id: "banh-kem-dau", name: "Bánh kem dâu", price: 85000, image: P + "shop-banh-kem-dau.png", url: "pages/products/product-banh-kem-dau.html" },
      { id: "strawberry-shortcake", name: "Strawberry Shortcake", price: 45000, image: P + "shop-strawberry-shortcake.png", url: "pages/products/product-strawberry-shortcake.html" }
    ], L.isProduct);
  }

  function setupFavorites() {
    var list = $(".favorites__grid");
    if (!list) return;

    function render() {
      var items = readFavorites();
      $(".favorites__empty").hidden = items.length > 0;
      $(".favorites__more").hidden = items.length === 0;
      list.innerHTML = items.map(function (item) {
        var name = esc(item.name);
        return (
          '<li class="shop-card" data-id="' + esc(item.id) + '">' +
            '<button type="button" class="favorite-remove" aria-label="Bỏ ' + name + ' khỏi danh sách yêu thích">' +
              '<img src="' + L.ROOT + 'assets/icons/heart-filled.svg" alt="" width="20" height="20">' +
            "</button>" +
            '<img src="' + esc(L.ROOT + item.image) + '" alt="" class="shop-card__image" width="233" height="182">' +
            '<div class="shop-card__info"><div>' +
              '<h2 class="shop-card__name">' + name + "</h2>" +
              '<p class="shop-card__price">' + L.vnd(item.price) + "</p></div>" +
              '<a href="' + esc(L.ROOT + item.url) + '" class="shop-card__cart" aria-label="Đặt ' + name + '">' +
                '<img src="' + L.ROOT + 'assets/icons/cart-white.svg" alt="" width="16" height="14">' +
              "</a>" +
            "</div>" +
          "</li>"
        );
      }).join("");
    }

    list.addEventListener("click", function (event) {
      if (!event.target.closest(".favorite-remove")) return;
      var id = event.target.closest(".shop-card").dataset.id;
      store(FAVORITES_KEY, readFavorites().filter(function (item) { return item.id !== id; }));
      render();
    });
    render();
  }

  function setupFavoriteButton() {
    var form = $(".buy[data-id]");
    var gallery = $(".gallery");
    if (!form || !gallery) return;
    var data = form.dataset;
    var button = document.createElement("button");
    button.type = "button";
    button.className = "favorite-toggle";
    button.innerHTML = '<img alt="" width="26" height="26">';
    gallery.append(button);

    function saved() {
      return readFavorites().some(function (item) { return item.id === data.id; });
    }

    function render() {
      var on = saved();
      button.setAttribute("aria-pressed", on);
      button.setAttribute("aria-label", "Yêu thích " + data.name);
      button.firstChild.src = L.ROOT + "assets/icons/" + (on ? "heart-filled.svg" : "heart-outline.svg");
    }

    button.addEventListener("click", function () {
      var items = readFavorites();
      if (saved()) {
        items = items.filter(function (item) { return item.id !== data.id; });
      } else {
        items.push({ id: data.id, name: data.name, price: Number(data.price), image: data.image, url: data.url });
      }
      store(FAVORITES_KEY, items);
      render();
    });
    render();
  }

  function setupProfile() {
    var form = $(".profile__form");
    if (!form || !form.elements.hometown) return;
    var KEY = "lamour-profile";
    var fields = ["fullname", "birthday", "hometown", "gender"];
    var data = load(KEY, {});
    fields.forEach(function (name) {
      if (data[name]) form.elements[name].value = data[name];
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      fields.forEach(function (name) { data[name] = form.elements[name].value.trim(); });
      store(KEY, data);
      location.hash = "profile-saved";
    });
    form.elements.avatar.addEventListener("change", function () {
      var file = this.files[0];
      if (!file || file.type.indexOf("image/") !== 0) return;
      var image = $(".avatar__image img");
      image.src = URL.createObjectURL(file);
      image.classList.add("is-photo");
    });
  }

  function setupNewPassword() {
    var form = $(".js-new-password");
    if (!form) return;
    var first = form.elements["new-password"];
    var second = form.elements["confirm-password"];
    function check() {
      second.setCustomValidity(second.value && second.value !== first.value ? form.dataset.mismatch : "");
    }
    first.addEventListener("input", check);
    second.addEventListener("input", check);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      form.reset();
      location.hash = form.dataset.done;
    });
  }

  function setupRegister() {
    var first = $("#reg-password");
    var second = $("#reg-password2");
    if (!first || !second) return;
    function check() {
      second.setCustomValidity(second.value && second.value !== first.value ? "Mật khẩu nhập lại chưa khớp" : "");
    }
    first.addEventListener("input", check);
    second.addEventListener("input", check);
  }

  setupRegister();
  setupAddresses();
  setupFavorites();
  setupFavoriteButton();
  setupProfile();
  setupNewPassword();
})();
