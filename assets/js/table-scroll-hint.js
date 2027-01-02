// Shows a short hint above post tables that are wider than the screen.
(function () {
  var tables = document.querySelectorAll('.page__content table');
  var korean = /[가-힣]/.test(document.title);

  function update() {
    tables.forEach(function (table) {
      var hint = table.previousElementSibling;
      var hasHint = hint && hint.classList.contains('table-scroll-hint');
      var scrolls = table.scrollWidth > table.clientWidth + 1;

      if (scrolls && !hasHint) {
        hint = document.createElement('p');
        hint.className = 'table-scroll-hint';
        hint.textContent = korean ? '표를 옆으로 밀어서 보세요 →' : 'Swipe the table sideways →';
        table.parentNode.insertBefore(hint, table);
      } else if (!scrolls && hasHint) {
        hint.remove();
      }
    });
  }

  update();
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
})();
