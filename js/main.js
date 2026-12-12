/* =========================================================
   AIRAAF — Phase 1 behaviour (no animation library).
   Mobile menu, sticky-nav state, current-section link, footer year.
   ========================================================= */
(() => {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');
  // Only links to sections of this page take part in the scroll highlight;
  // links to other pages keep the aria-current set in their HTML.
  const links = [...document.querySelectorAll('.main-nav a:not(.btn)')].filter(a => a.getAttribute('href').startsWith('#'));

  document.getElementById('year').textContent = new Date().getFullYear();

  // Hairline + soft shadow once the page scrolls
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const setMenu = open => {
    document.body.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setMenu(!document.body.classList.contains('nav-open')));
  document.querySelectorAll('.main-nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  // The contact section and the footer share the last screen
  const footer = document.querySelector('.site-footer');
  const setFooterH = () => document.documentElement.style.setProperty('--footer-h', footer.offsetHeight + 'px');
  new ResizeObserver(setFooterH).observe(footer); setFooterH();

  // Underline the nav link whose section is under the top third of the screen
  if (!links.length) return;
  const targets = links.map(a => document.querySelector(a.getAttribute('href')));
  let ticking = false;
  const spy = () => {
    ticking = false;
    const line = innerHeight * 0.35;
    const current = targets.findIndex(t => t && t.getBoundingClientRect().top <= line && t.getBoundingClientRect().bottom > line);
    links.forEach((a, i) => i === current ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });
  spy();
})();
