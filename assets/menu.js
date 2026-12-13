// Mobile hamburger menu: toggles the nav on phones.
document.addEventListener('DOMContentLoaded', function () {
  var btn = document.querySelector('.menu-toggle');
  var nav = document.getElementById('mainnav');
  if (!btn || !nav) return;
  btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
});

// Sticky header: once you scroll, the header turns frosted glass so it
// stays readable over the page content. At the very top (Home) it stays
// transparent over the marble.
(function () {
  function onScroll() {
    document.body.classList.toggle('scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

// Dark-glass header: while a black/dark section (like the footer) is
// passing underneath the frosted header, flip the header to dark glass
// with white words; flip back to black words over light content. We
// sample the background color of whatever sits under the header at a
// few points and average its brightness.
(function () {
  var header = document.querySelector('.topbar');
  if (!header) return;

  function parseRgb(str) {
    var m = /rgba?\(([^)]+)\)/.exec(str || '');
    if (!m) return null;
    var parts = m[1].split(',').map(function (s) { return parseFloat(s); });
    if (parts.length < 3 || isNaN(parts[0])) return null;
    return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
  }

  // Brightness (0-1) of a photo at a point, sampled on a tiny canvas.
  // Same-site photos only; returns null if the image can't be read.
  var sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = 1;
  sampleCanvas.height = 1;
  function imageBrightness(img, x, y) {
    try {
      if (!img.complete || !img.naturalWidth) return null;
      var r = img.getBoundingClientRect();
      if (!r.width || !r.height) return null;
      var sx = (x - r.left) / r.width * img.naturalWidth;
      var sy = (y - r.top) / r.height * img.naturalHeight;
      var sw = Math.max(1, img.naturalWidth * 0.08);
      var sh = Math.max(1, img.naturalHeight * 0.08);
      var ctx = sampleCanvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, sx - sw / 2, sy - sh / 2, sw, sh, 0, 0, 1, 1);
      var d = ctx.getImageData(0, 0, 1, 1).data;
      return (0.2126 * d[0] + 0.7152 * d[1] + 0.0722 * d[2]) / 255;
    } catch (e) {
      return null;
    }
  }

  // Brightness (0-1) of the first solid background found walking up
  // from an element; null if everything up to <body> is transparent
  // (the marble page background, which is light).
  function brightnessOf(el, x, y) {
    var node = el;
    while (node && node !== document.body && node !== document.documentElement) {
      if (node.tagName === 'IMG') {
        var ib = imageBrightness(node, x, y);
        if (ib !== null) return ib;
      }
      var bg = parseRgb(window.getComputedStyle(node).backgroundColor);
      if (bg && bg.a > 0.5) {
        return (0.2126 * bg.r + 0.7152 * bg.g + 0.0722 * bg.b) / 255;
      }
      node = node.parentElement;
    }
    return null;
  }

  var ticking = false;
  function check() {
    ticking = false;
    var rect = header.getBoundingClientRect();
    if (rect.bottom <= 0) return;
    var ys = [Math.min(30, rect.height / 2), Math.max(30, rect.height - 30)];
    var xs = [0.15, 0.35, 0.5, 0.65, 0.85];
    var sum = 0, count = 0;
    for (var k = 0; k < ys.length; k++) {
      var y = Math.min(ys[k], window.innerHeight - 1);
      for (var i = 0; i < xs.length; i++) {
        var x = window.innerWidth * xs[i];
        var els = document.elementsFromPoint(x, y);
        for (var j = 0; j < els.length; j++) {
          if (header.contains(els[j]) || els[j] === header) continue;
          var b = brightnessOf(els[j], x, y);
          if (b !== null) { sum += b; count++; }
          break;
        }
      }
    }
    var dark = count > 0 && (sum / count) < 0.35;
    document.body.classList.toggle('header-dark', dark);
  }

  function requestCheck() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(check);
    }
  }
  window.addEventListener('scroll', requestCheck, { passive: true });
  window.addEventListener('resize', requestCheck);
  check();
})();
