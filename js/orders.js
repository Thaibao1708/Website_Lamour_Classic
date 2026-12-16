(function () {
  var L = window.Lamour;
  var ORDERS_KEY = "lamour-orders";
  var DRAFT_KEY = "lamour-delivery";
  var PAYMENTS = {
    cod: "Thanh toán khi nhận hàng (COD)",
    bank: "Chuyển khoản ngân hàng",
    online: "Thanh toán trực tuyến"
  };
  var BANK = {
    name: "",
    number: "",
    owner: ""
  };
  var STATUS = {
    pending: "Chờ xác nhận",
    shipping: "Đang giao",
    delivered: "Đã giao",
    cancelled: "Đã hủy"
  };
  var SAMPLE = {
    code: "LC2611001",
    date: "2026-11-01",
    processed: "2026-11-02",
    status: "shipping",
    sample: true,
    items: [
      { id: "croissant-bo-phap", name: "Croissant Bơ Pháp", price: 55000, qty: 1, image: "assets/images/products/shop-croissant-bo-phap.png", url: "pages/products/product.html" },
      { id: "strawberry-shortcake", name: "Strawberry Shortcake", price: 45000, qty: 1, image: "assets/images/products/shop-strawberry-shortcake.png", url: "pages/products/product-strawberry-shortcake.html" }
    ],
    delivery: { fullname: "Lê Thiên", phone: "092******223", address: "12 Nguyễn Trãi, Phường 2, Quận 5, TP. Hồ Chí Minh", note: "", payment: "cod" }
  };
  var esc = L.escapeHtml;

  function $(selector) {
    return document.querySelector(selector);
  }

  function load(storage, key, fallback) {
    try {
      return JSON.parse(storage.getItem(key)) || fallback;
    } catch (e) {
      return fallback;
    }
  }

  function readOrders() {
    var orders = load(localStorage, ORDERS_KEY, []);
    return Array.isArray(orders) ? orders.filter(function (order) {
      return order && order.code && order.date && STATUS[order.status] && order.delivery &&
        Array.isArray(order.items) && order.items.every(L.isProduct);
    }) : [];
  }

  function writeOrders(orders) {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }

  function readDraft() {
    return load(sessionStorage, DRAFT_KEY, {});
  }

  function writeDraft(changes) {
    var draft = Object.assign(readDraft(), changes);
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch (e) {}
  }

  function findOrder(code) {
    var wanted = String(code).replace("#", "").trim().toUpperCase();
    return readOrders().concat(SAMPLE).filter(function (order) {
      return order.code === wanted;
    })[0];
  }

  function formatDate(iso) {
    var parts = iso.split("-").map(Number);
    return parts[2] + "/" + parts[1] + "/" + parts[0];
  }

  function newOrder(items, delivery) {
    var now = new Date();
    var month = String(now.getMonth() + 1).padStart(2, "0");
    var prefix = "LC" + String(now.getFullYear()).slice(2) + month;
    var number = 1;
    while (findOrder(prefix + String(number).padStart(3, "0"))) number++;
    return {
      code: prefix + String(number).padStart(3, "0"),
      date: now.getFullYear() + "-" + month + "-" + String(now.getDate()).padStart(2, "0"),
      status: "pending",
      items: items,
      delivery: delivery
    };
  }

  function placeOrder(delivery) {
    var items = L.read();
    if (!items.length) return;
    try {
      if (!navigator.onLine) throw new Error("offline");
      var order = newOrder(items, delivery);
      writeOrders([order].concat(readOrders()));
    } catch (e) {
      location.hash = "failed";
      return;
    }
    L.save([]);
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch (e) {}
    $(".success__code").textContent = "#" + order.code;
    $(".success__track").href = "order-tracking.html?code=" + order.code;
    if (order.delivery.payment === "bank") {
      $(".success__main").textContent = "Chuyển khoản ngay";
      $(".success__main").href = "bank-transfer.html?code=" + order.code;
    }
    location.hash = "success";
  }

  function formValues(form) {
    var values = {};
    new FormData(form).forEach(function (value, key) {
      values[key] = String(value).trim();
    });
    return values;
  }

  function fillForm(form, values) {
    ["fullname", "phone", "address", "note"].forEach(function (name) {
      if (values[name] && form.elements[name]) form.elements[name].value = values[name];
    });
  }

  function setupCoupon() {
    var input = $(".summary__coupon");
    if (!input) return;
    var note = document.createElement("p");
    note.className = "coupon-note";
    note.setAttribute("role", "status");
    input.after(note);
    input.addEventListener("input", function () {
      note.textContent = "";
    });
    input.addEventListener("change", function () {
      note.textContent = input.value.trim() ? "Mã giảm giá không hợp lệ hoặc đã hết hạn." : "";
    });
  }

  function setupRetry() {
    var retry = $(".failed__retry");
    if (!retry) return;
    retry.addEventListener("click", function (event) {
      event.preventDefault();
      location.hash = "dong";
      $(".js-place-order").click();
    });
  }

  function setupDelivery() {
    var form = $(".delivery-form");
    if (!form) return;
    fillForm(form, readDraft());
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      writeDraft(formValues(form));
      location.href = form.getAttribute("action");
    });
  }

  function setupPayment() {
    var form = $(".pay-form");
    if (!form) return;
    var draft = readDraft();
    if (PAYMENTS[draft.payment]) form.elements.payment.value = draft.payment;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      writeDraft({ payment: form.elements.payment.value });
      location.href = readDraft().address ? form.getAttribute("action") : "order.html";
    });
  }

  function setupCheckout() {
    var form = $(".checkout__layout");
    if (!form) return;
    fillForm(form, readDraft());
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var values = formValues(form);
      delete values.coupon;
      writeDraft(values);
      placeOrder(values);
    });
  }

  function setupConfirm() {
    var page = $(".confirm");
    if (!page) return;
    var draft = readDraft();
    var ready = Boolean(draft.fullname && draft.phone && draft.address);
    var list = $(".confirm__items");
    var submit = $(".confirm__submit");

    if (ready) {
      $(".confirm__name").textContent = draft.fullname;
      $(".confirm__phone").textContent = draft.phone;
      $(".confirm__address").textContent = draft.address;
      $(".confirm__payment").textContent = PAYMENTS[draft.payment] || PAYMENTS.cod;
    }
    $(".confirm__receiver").hidden = !ready;
    $(".confirm__missing").hidden = ready;

    function render() {
      var items = L.read();
      var t = L.totals(items);
      list.innerHTML = items.map(function (item) {
        var name = esc(item.name);
        return (
          '<li class="confirm-item" data-id="' + esc(item.id) + '">' +
            '<img src="' + esc(L.ROOT + item.image) + '" alt="" width="88" height="68">' +
            "<div>" +
              '<p class="confirm-item__name">' + name + "</p>" +
              '<div class="confirm-item__qty">' +
                '<button type="button" data-step="-1" aria-label="Giảm số lượng ' + name + '"' + (item.qty <= 1 ? " disabled" : "") + ">−</button>" +
                "<span>" + item.qty + "</span>" +
                '<button type="button" data-step="1" aria-label="Tăng số lượng ' + name + '">+</button>' +
              "</div>" +
            "</div>" +
            '<p class="confirm-item__total">' + L.vnd(item.price * item.qty) + "</p>" +
          "</li>"
        );
      }).join("");
      $(".confirm__empty").hidden = items.length > 0;
      $(".confirm__subtotal").textContent = L.vnd(t.subtotal);
      $(".confirm__shipping").textContent = L.vnd(t.shipping);
      $(".confirm__grand").textContent = L.vnd(t.grand);
      submit.disabled = !items.length || !ready;
    }

    list.addEventListener("click", function (event) {
      var button = event.target.closest("[data-step]");
      if (!button) return;
      var id = button.closest(".confirm-item").dataset.id;
      var step = button.dataset.step;
      var items = L.read();
      items.forEach(function (item) {
        if (item.id === id) item.qty = L.clampQty(item.qty + Number(step));
      });
      L.save(items);
      render();
      var next = list.querySelector('[data-id="' + id + '"] [data-step="' + step + '"]');
      if (next) next.focus();
    });

    submit.addEventListener("click", function () {
      draft.payment = draft.payment || "cod";
      placeOrder(draft);
    });

    render();
  }

  function setupTracking() {
    var tracker = $(".tracker");
    if (!tracker) return;
    var code = new URLSearchParams(location.search).get("code");
    if (!code) return;
    var message = $(".tracking__message");
    var link = $(".tracking__detail");
    $("#order-code").value = code;
    var order = findOrder(code);
    message.hidden = false;

    if (!order) {
      tracker.hidden = true;
      message.textContent = "Không tìm thấy đơn hàng “" + code.trim() + "”. Bạn kiểm tra lại mã đơn nhé.";
      return;
    }
    link.hidden = false;
    link.href = "order-detail.html?code=" + order.code;
    if (order.status === "cancelled") {
      tracker.hidden = true;
      message.textContent = "Đơn hàng #" + order.code + " đã được hủy.";
      return;
    }
    message.textContent = "Đơn hàng #" + order.code + ": " + STATUS[order.status];

    var current = { pending: 0, shipping: 2, delivered: 3 }[order.status];
    var labels = ["Đặt hàng", "Đang xử lý", "Đang giao", "Đã giao"];
    var dates = [order.date, order.processed];
    tracker.querySelectorAll(".tracker__step").forEach(function (step, index) {
      step.classList.toggle("is-done", index <= current);
      step.classList.toggle("is-current", index === current);
      step.removeAttribute("aria-current");
      if (index === current) step.setAttribute("aria-current", "step");
      step.querySelector(".tracker__label").innerHTML = labels[index] + (dates[index] ? "<br>(" + formatDate(dates[index]) + ")" : "");
    });
  }

  function buyAgain(order) {
    order.items.forEach(function (item) {
      L.addItem(item, item.qty);
    });
    location.href = L.ROOT + "pages/orders/cart.html";
  }

  function setupHistory() {
    var list = $(".history__list");
    if (!list) return;
    list.innerHTML = readOrders().concat(SAMPLE).map(function (order) {
      return (
        '<li class="order-card ' + esc(order.status) + '" data-code="' + esc(order.code) + '">' +
          '<div class="order-card__head">' +
            '<img src="' + L.ROOT + 'assets/icons/bag.svg" alt="" width="30" height="30">' +
            '<a href="../orders/order-detail.html?code=' + esc(order.code) + '" class="order-card__code">Đơn hàng #' + esc(order.code) + "</a>" +
          "</div>" +
          '<div class="order-card__body">' +
            '<ul class="order-card__items">' + order.items.map(function (item) {
              return '<li><img src="' + esc(L.ROOT + item.image) + '" alt="" width="98" height="86"><p>' + esc(item.name) + "<span>(x" + item.qty + ")</span></p></li>";
            }).join("") + "</ul>" +
            '<p class="order-card__total">Tổng tiền<strong>' + L.vnd(L.totals(order.items).grand) + "</strong></p>" +
            '<div class="order-card__side">' +
              '<span class="order-card__status">' + STATUS[order.status] + "</span>" +
              '<button type="button" class="order-card__again">Mua lại</button>' +
            "</div>" +
          "</div>" +
        "</li>"
      );
    }).join("");
    list.addEventListener("click", function (event) {
      if (!event.target.closest(".order-card__again")) return;
      buyAgain(findOrder(event.target.closest(".order-card").dataset.code));
    });
  }

  function setupDetail() {
    var page = $(".order-detail");
    if (!page) return;
    var order = findOrder(new URLSearchParams(location.search).get("code") || "");
    $(".order-detail__missing").hidden = Boolean(order);
    $(".order-detail__content").hidden = !order;
    if (!order) return;

    function render() {
      var t = L.totals(order.items);
      $(".order-detail__code").textContent = "Đơn hàng #" + order.code;
      $(".order-detail__date").textContent = "Đặt ngày " + formatDate(order.date);
      $(".order-detail__status").textContent = STATUS[order.status];
      $(".order-detail__items").innerHTML = order.items.map(function (item) {
        return (
          '<li class="summary__item">' +
            '<img src="' + esc(L.ROOT + item.image) + '" alt="" width="98" height="86">' +
            '<div><a href="' + esc(L.ROOT + item.url) + '" class="summary__name">' + esc(item.name) + "</a><p>" + L.vnd(item.price) + " × " + item.qty + "</p></div>" +
            '<p class="summary__line-total">' + L.vnd(item.price * item.qty) + "</p>" +
          "</li>"
        );
      }).join("");
      $(".order-detail__subtotal").textContent = L.vnd(t.subtotal);
      $(".order-detail__shipping").textContent = L.vnd(t.shipping);
      $(".order-detail__grand").textContent = L.vnd(t.grand);
      $(".order-detail__name").textContent = order.delivery.fullname;
      $(".order-detail__phone").textContent = order.delivery.phone;
      $(".order-detail__address").textContent = order.delivery.address;
      $(".order-detail__note").textContent = order.delivery.note || "Không có";
      $(".order-detail__payment").textContent = PAYMENTS[order.delivery.payment] || PAYMENTS.cod;
      $(".order-detail__track").href = "order-tracking.html?code=" + order.code;
      $(".order-detail__transfer").href = "bank-transfer.html?code=" + order.code;
      $(".order-detail__transfer").hidden = order.delivery.payment !== "bank" || order.status !== "pending";
      $(".order-detail__cancel").hidden = order.sample || order.status !== "pending";
    }

    $(".order-detail__again").addEventListener("click", function () {
      buyAgain(order);
    });
    $(".cancel__yes").addEventListener("click", function () {
      var orders = readOrders();
      orders.forEach(function (item) {
        if (item.code === order.code) item.status = "cancelled";
      });
      writeOrders(orders);
      order = findOrder(order.code);
      render();
    });
    render();
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return copyBySelection(text); });
    }
    return copyBySelection(text);
  }

  function copyBySelection(text) {
    var field = document.createElement("textarea");
    field.value = text;
    field.className = "visually-hidden";
    document.body.append(field);
    field.select();
    var ok = document.execCommand("copy");
    field.remove();
    return ok ? Promise.resolve() : Promise.reject();
  }

  function setupTransfer() {
    var page = $(".transfer");
    if (!page) return;
    var order = findOrder(new URLSearchParams(location.search).get("code") || "");
    var valid = order && order.delivery.payment === "bank" && order.status === "pending";
    if (order && !valid) {
      $(".transfer__reason").textContent = order.delivery.payment !== "bank"
        ? "Đơn hàng #" + order.code + " không chọn hình thức chuyển khoản."
        : "Đơn hàng #" + order.code + " đang ở trạng thái: " + STATUS[order.status] + ".";
    }
    $(".transfer__missing").hidden = Boolean(valid);
    $(".transfer__content").hidden = !valid;
    if (!valid) return;

    var total = L.totals(order.items).grand;
    var known = Boolean(BANK.name && BANK.number && BANK.owner);
    var raw = { transfer__number: BANK.number, transfer__amount: String(total), transfer__message: order.code };
    $(".transfer__code").textContent = "#" + order.code;
    $(".transfer__notice").hidden = known;
    $(".transfer__bank").textContent = known ? BANK.name : "Đang cập nhật";
    $(".transfer__number").textContent = known ? BANK.number : "Đang cập nhật";
    $(".transfer__owner").textContent = known ? BANK.owner : "Đang cập nhật";
    $(".transfer__amount").textContent = L.vnd(total);
    $(".transfer__message").textContent = order.code;
    $(".transfer__track").href = "order-tracking.html?code=" + order.code;
    $(".transfer__detail").href = "order-detail.html?code=" + order.code;
    $('[data-copy="transfer__number"]').hidden = !known;

    page.addEventListener("click", function (event) {
      var button = event.target.closest("[data-copy]");
      if (!button) return;
      copyText(raw[button.dataset.copy]).then(function () {
        $(".transfer__status").textContent = "Đã sao chép: " + raw[button.dataset.copy];
      }, function () {
        $(".transfer__status").textContent = "Chưa sao chép được, bạn hãy chọn và chép bằng tay.";
      });
    });
  }

  setupCoupon();
  setupDelivery();
  setupPayment();
  setupCheckout();
  setupConfirm();
  setupRetry();
  setupTracking();
  setupHistory();
  setupDetail();
  setupTransfer();
})();
