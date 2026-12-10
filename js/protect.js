(function () {
  document.addEventListener("contextmenu", function (event) {
    event.preventDefault();
  }, true);

  document.addEventListener("dragstart", function (event) {
    var target = event.target;
    if (target && target.closest && target.closest("input, textarea")) return;
    event.preventDefault();
  }, true);

  function blockClipboard(event) {
    var target = event.target;
    if (target && target.closest && target.closest("input, textarea")) return;
    event.preventDefault();
  }

  document.addEventListener("copy", blockClipboard, true);
  document.addEventListener("cut", blockClipboard, true);
})();
