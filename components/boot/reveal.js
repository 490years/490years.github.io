(function() {
  var root = document.documentElement;
  var done = false;
  function reveal() {
    if (done) return;
    done = true;
    root.classList.add('is-ready');
  }
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    reveal();
  } else if ('fonts' in document) {
    document.fonts.ready.then(reveal).catch(reveal);
    setTimeout(reveal, 350);
  } else {
    setTimeout(reveal, 350);
  }
})();
