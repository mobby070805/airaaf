/* =========================================================
   AIRAAF: Phase 1 behaviour (no animation library).
   Mobile menu, sticky-nav state, scroll buttons, footer year.
   ========================================================= */
(() => {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');

  document.getElementById('year').textContent = new Date().getFullYear();

  // Quote buttons carry their choice (product, enquiry type, pieces) to the contact form
  // through this browser tab, so the address stays a plain /contact
  document.addEventListener('click', e => {
    const link = e.target.closest('a[data-category], a[data-enquiry], a[data-items]');
    if (!link || !link.href) return;
    const { category, enquiry, items } = link.dataset;
    try { sessionStorage.setItem('airaaf-enquiry', JSON.stringify({ category, enquiry, items })); } catch { /* storage blocked: the form opens empty */ }
  });

  // Buttons that move to a section of the same page. They are not links, so the address stays clean
  document.addEventListener('click', e => {
    const button = e.target.closest('[data-scroll]');
    const target = button && document.getElementById(button.dataset.scroll);
    if (!target) return;
    target.scrollIntoView();
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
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
})();
