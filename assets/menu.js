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
