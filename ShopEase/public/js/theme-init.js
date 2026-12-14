// Runs before the page is drawn, so there is no flash of the wrong colours.
// Remembers the choice in this browser; first visit follows the device setting.
(function () {
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem('shopease_theme'); } catch (error) { /* private mode */ }
  var dark = saved ? saved === 'dark' : Boolean(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  root.setAttribute('data-theme', dark ? 'dark' : 'light');

  document.addEventListener('click', function (event) {
    if (!event.target.closest('[data-theme-toggle]')) return;
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('shopease_theme', next); } catch (error) { /* ignore */ }
  });
})();
