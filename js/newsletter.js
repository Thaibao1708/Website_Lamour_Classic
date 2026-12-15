(function () {
  var form = document.querySelector(".newsletter");
  if (!form) return;
  var note = document.createElement("p");
  note.className = "newsletter__note";
  note.setAttribute("role", "status");
  form.after(note);
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    form.reset();
    note.textContent = "Cảm ơn bạn đã đăng ký nhận tin!";
  });
})();
