// Progressive enhancement to keep the native details menu accessible without JavaScript.
document.querySelectorAll('.site-menu').forEach(function(menu) {
  const toggle = menu.querySelector('summary');
  const close = function(restoreFocus) {
    if (!menu.open) return;
    menu.open = false;
    if (restoreFocus) toggle.focus();
  };
  document.addEventListener('click', function(event) {
    if (menu.open && !menu.contains(event.target)) close(false);
  });
  menu.addEventListener('click', function(event) {
    const link = event.target.closest('a');
    if (link && link.closest('.menu-panel')) close(false);
  });
  document.addEventListener('keydown', function(event) {
    if (menu.open && event.key === 'Escape') {
      event.preventDefault();
      close(true);
    }
  });
});
