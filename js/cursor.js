(() => {
  'use strict';
  const menu = document.getElementById('cursorMenu');
  if (!menu) return;
  const buttons = Array.from(menu.querySelectorAll('[data-cursor]'));
  const key = 'mt-cursor-theme';
  function apply(value) {
    if (!buttons.some(button => button.dataset.cursor === value)) value = 'default';
    document.documentElement.dataset.mtCursor = value;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.cursor === value)));
  }
  let saved = 'default';
  try { saved = localStorage.getItem(key) || 'default'; } catch (_) {}
  apply(saved);
  buttons.forEach(button => button.addEventListener('click', () => {
    const value = button.dataset.cursor;
    apply(value);
    try { localStorage.setItem(key, value); } catch (_) {}
    menu.open = false;
    menu.querySelector('summary').focus();
  }));
  document.addEventListener('click', event => { if (!menu.contains(event.target)) menu.open = false; });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) { event.stopPropagation(); menu.open = false; menu.querySelector('summary').focus(); }
  });
})();
