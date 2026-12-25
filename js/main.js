/* =========================================================
   AIRAAF: Phase 1 behaviour (no animation library).
   Mobile menu, sticky-nav state, current-section link, footer year.
   ========================================================= */
(() => {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');
  // Only links to sections of this page take part in the scroll highlight;
  // links to other pages keep the aria-current set in their HTML.
  const links = [...document.querySelectorAll('.main-nav a:not(.btn)')].filter(a => a.getAttribute('href').startsWith('#'));

  document.getElementById('year').textContent = new Date().getFullYear();

  // Quote buttons carry their choice (product, enquiry type, pieces) to the contact form
  // through this browser tab, so the address stays a plain /contact
  document.addEventListener('click', e => {
    const link = e.target.closest('a[data-category], a[data-enquiry], a[data-items]');
    if (!link || !link.href) return;
    const { category, enquiry, items } = link.dataset;
    try { sessionStorage.setItem('airaaf-enquiry', JSON.stringify({ category, enquiry, items })); } catch { /* storage blocked: the form opens empty */ }
  });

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

  // Image card sliders (phones and tablets): glide to the next card every few seconds and
  // loop back after the last one. They wait while the visitor touches them, while they are
  // off screen, and never move for visitors who ask for reduced motion. On desktop the cards
  // sit in a grid with nothing to scroll, so this does nothing there.
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.craft-grid, .why-grid').forEach(track => {
    const STEP_MS = 3500, PAUSE_AFTER_TOUCH_MS = 6000;
    let onScreen = false, holdUntil = 0;
    const hold = () => { holdUntil = Date.now() + PAUSE_AFTER_TOUCH_MS; };
    ['pointerdown', 'touchstart', 'wheel', 'keydown', 'focusin'].forEach(type => track.addEventListener(type, hold, { passive: true }));
    new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; }, { threshold: 0.5 }).observe(track);

    setInterval(() => {
      const max = track.scrollWidth - track.clientWidth;
      if (!onScreen || document.hidden || reduceMotion.matches || max < 4 || Date.now() < holdUntil) return;
      const edge = track.getBoundingClientRect().left + (parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0);
      const stops = [...track.children].map(card => card.getBoundingClientRect().left - edge + track.scrollLeft);
      const next = stops.find(left => left > track.scrollLeft + 4);
      track.scrollTo({ left: next === undefined || track.scrollLeft >= max - 4 ? 0 : Math.min(next, max), behavior: 'smooth' });
    }, STEP_MS);
  });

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
