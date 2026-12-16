(function () {
  var KEY = "lamour-cart-v2";
  var ROOT = document.currentScript.getAttribute("src").replace(/js\/cart\.js.*$/, "");
  var SHIPPING = 20000;

  function isProduct(item) {
    return Boolean(item && item.id && item.name && item.price > 0 && item.image && item.url);
  }

  function read() {
    try {
      var items = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(items) ? items.filter(function (item) {
        return isProduct(item) && item.qty > 0;
      }) : [];
    } catch (e) {
      return [];
    }
  }

  function save(items) {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch (e) {}
    updateBadge(items);
  }

  function vnd(n) {
    return n.toLocaleString("vi-VN") + "đ";
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function clampQty(n) {
    return Math.min(99, Math.max(1, parseInt(n, 10) || 1));
  }

  function totals(items) {
    var count = 0;
    var subtotal = 0;
    items.forEach(function (item) {
      count += item.qty;
      subtotal += item.qty * item.price;
    });
    var shipping = items.length ? SHIPPING : 0;
    return { count: count, subtotal: subtotal, shipping: shipping, grand: subtotal + shipping };
  }

  function updateBadge(items) {
    var count = totals(items || read()).count;
    document.querySelectorAll(".header__badge").forEach(function (badge) {
      badge.textContent = count;
    });
  }

  function addItem(data, qty) {
    var items = read();
    var found = items.filter(function (item) { return item.id === data.id; })[0];
    if (found) {
      found.qty = clampQty(found.qty + qty);
    } else {
      items.push({
        id: data.id,
        name: data.name,
        price: Number(data.price),
        image: data.image,
        url: data.url,
        qty: clampQty(qty)
      });
    }
    save(items);
  }

  function setupProductPage() {
    var form = document.querySelector(".buy[data-id]");
    if (!form) return;
    var qtyInput = form.querySelector(".quantity__input");
    var cartLink = form.querySelector(".buy__cart");

    function addFromForm() {
      addItem(form.dataset, clampQty(qtyInput.value));
    }

    form.addEventListener("submit", addFromForm);
    if (cartLink) {
      cartLink.addEventListener("click", function (e) {
        e.preventDefault();
        addFromForm();
        location.href = cartLink.getAttribute("href");
      });
    }
  }

  function setupCartPage() {
    var list = document.querySelector(".cart__items");
    if (!list) return;

    function render() {
      var items = read();
      list.innerHTML = items.map(function (item) {
        var name = escapeHtml(item.name);
        return (
          '<li class="cart-item" data-id="' + escapeHtml(item.id) + '">' +
            '<img src="' + escapeHtml(ROOT + item.image) + '" alt="" width="120" height="105" class="cart-item__image">' +
            '<div class="cart-item__info">' +
              '<a href="' + escapeHtml(ROOT + item.url) + '" class="cart-item__name">' + name + "</a>" +
              '<p class="cart-item__price">' + vnd(item.price) + "</p>" +
            "</div>" +
            '<div class="quantity quantity--small">' +
              '<button type="button" class="quantity__btn" aria-label="Giảm số lượng ' + name + '" data-step="-1">−</button>' +
              '<input type="number" value="' + item.qty + '" min="1" max="99" class="quantity__input" aria-label="Số lượng ' + name + '">' +
              '<button type="button" class="quantity__btn" aria-label="Tăng số lượng ' + name + '" data-step="1">+</button>' +
            "</div>" +
            '<p class="cart-item__total">' + vnd(item.qty * item.price) + "</p>" +
            '<button type="button" class="cart-item__remove" aria-label="Xóa ' + name + ' khỏi giỏ">' +
              '<img src="' + ROOT + 'assets/icons/trash.svg" alt="" width="22" height="22">' +
            "</button>" +
          "</li>"
        );
      }).join("");

      var t = totals(items);
      var empty = items.length === 0;
      document.querySelector(".cart__count").textContent = t.count;
      document.querySelector(".cart__subtotal").textContent = vnd(t.subtotal);
      document.querySelector(".cart__shipping").textContent = vnd(t.shipping);
      document.querySelector(".cart__grand").textContent = vnd(t.grand);
      document.querySelector(".cart__empty").hidden = !empty;
      document.querySelector(".cart__checkout").classList.toggle("is-disabled", empty);
    }

    function change(id, fn) {
      var items = read();
      items = fn(items, id);
      save(items);
      render();
    }

    list.addEventListener("click", function (e) {
      var button = e.target.closest("button");
      if (!button) return;
      var id = button.closest(".cart-item").dataset.id;
      if (button.dataset.step) {
        var step = Number(button.dataset.step);
        change(id, function (items) {
          items.forEach(function (item) {
            if (item.id === id) item.qty = clampQty(item.qty + step);
          });
          return items;
        });
      } else if (button.classList.contains("cart-item__remove")) {
        change(id, function (items) {
          return items.filter(function (item) { return item.id !== id; });
        });
      }
    });

    list.addEventListener("change", function (e) {
      if (!e.target.classList.contains("quantity__input")) return;
      var id = e.target.closest(".cart-item").dataset.id;
      var qty = clampQty(e.target.value);
      change(id, function (items) {
        items.forEach(function (item) {
          if (item.id === id) item.qty = qty;
        });
        return items;
      });
    });

    render();
  }

  function setupCheckoutPage() {
    var list = document.querySelector(".checkout__layout .summary__items");
    if (!list) return;
    var items = read();
    var t = totals(items);
    var empty = items.length === 0;

    list.innerHTML = items.map(function (item) {
      return (
        '<li class="summary__item">' +
          '<img src="' + escapeHtml(ROOT + item.image) + '" alt="" width="98" height="86">' +
          "<div>" +
            '<p class="summary__name">' + escapeHtml(item.name) + "</p>" +
            "<p>" + vnd(item.price) + " × " + item.qty + "</p>" +
          "</div>" +
          '<p class="summary__line-total">' + vnd(item.qty * item.price) + "</p>" +
        "</li>"
      );
    }).join("");

    document.querySelector(".summary__subtotal").textContent = vnd(t.subtotal);
    document.querySelector(".summary__shipping").textContent = vnd(t.shipping);
    document.querySelector(".summary__grand").textContent = vnd(t.grand);
    document.querySelector(".summary__empty").hidden = !empty;

    var submit = document.querySelector(".summary__submit");
    submit.disabled = empty;
  }

  window.Lamour = {
    ROOT: ROOT,
    isProduct: isProduct,
    read: read,
    save: save,
    addItem: addItem,
    clampQty: clampQty,
    totals: totals,
    vnd: vnd,
    escapeHtml: escapeHtml
  };

  updateBadge();
  setupProductPage();
  setupCartPage();
  setupCheckoutPage();
})();
