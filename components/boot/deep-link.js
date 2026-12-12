/* Deep links (/#evidence, /#limmu, ...): while the page is still loading, images and fonts keep
   pushing the target down, so the browser's smooth scroll ends short of it. Until loading
   finishes, scroll instantly and keep the target pinned at the top; user scroll input lets go. */
(function () {
  var root = document.documentElement;
  var INPUT = ['wheel', 'touchstart', 'keydown', 'mousedown'];
  var target = null, ro = null;

  function align() { if (target) target.scrollIntoView(true); }

  function release() {
    target = null;
    if (ro) ro.disconnect();
    INPUT.forEach(function (t) { removeEventListener(t, release, true); });
    root.style.scrollBehavior = '';
  }

  function settle() {
    var done = function () { align(); release(); };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(done, done);
  }

  function hold() {
    var id = location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch (e) {}
    var el = id && document.getElementById(id);
    if (!el) { release(); return; }
    var first = !target;
    target = el;
    root.style.scrollBehavior = 'auto';
    align();
    if (!first) return;
    INPUT.forEach(function (t) { addEventListener(t, release, { capture: true, passive: true }); });
    if (window.ResizeObserver) {
      ro = new ResizeObserver(align);
      ro.observe(root);
      ro.observe(document.body);
    }
    if (document.readyState === 'complete') settle(); else addEventListener('load', settle);
  }

  var nav = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (location.hash.length > 1 && (!nav || nav.type === 'navigate')) {
    root.style.scrollBehavior = 'auto';
    document.addEventListener('DOMContentLoaded', hold);
  }
  addEventListener('hashchange', function () {
    if (document.readyState !== 'complete') hold();
  });
})();
