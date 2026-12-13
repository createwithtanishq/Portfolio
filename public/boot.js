/* Runs before first paint: marks JS as available and applies the saved motion and theme preferences. */
(function () {
  var d = document.documentElement;
  d.classList.add('js');
  try { if (localStorage.getItem('motion') === 'off') d.classList.add('motion-off'); } catch { /* storage blocked: keep motion on */ }
  /* A saved light or dark choice; otherwise the page follows the system setting. */
  try { var t = localStorage.getItem('theme'); if (t === 'dark' || t === 'light') d.setAttribute('data-theme', t); } catch { /* keep the system setting */ }
})();
