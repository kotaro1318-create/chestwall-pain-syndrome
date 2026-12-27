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

// Keep the chest-wall index distinct from the shared domain's chest-pain homepage.
(function () {
  const header = document.querySelector('header.mode-switch, header.detail-nav');
  if (!header || document.querySelector('.chest-home-bar')) return;
  document.querySelectorAll('a[href="/"]').forEach(function (link) {
    link.setAttribute('href', '/index.html');
  });

  const bar = document.createElement('div');
  bar.className = 'chest-home-bar';
  const home = document.createElement('a');
  home.href = 'https://haseclichest.com/';
  home.innerHTML = '<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 11 12 2l10 9M5 9v12h5v-7h4v7h5V9"/></svg>胸痛サイトのトップへ戻る';
  bar.appendChild(home);
  header.before(bar);

  const menu = header.querySelector('.menu-main');
  if (menu) menu.prepend(home.cloneNode(true));
})();
