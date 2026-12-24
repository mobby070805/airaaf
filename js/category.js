/* Category pages: the phone-only "more questions" arrow and the swipeable photo cards. */
(() => {
  const cols = document.querySelector('.cp-faq-cols'), btn = document.querySelector('.cp-more-btn');
  if (cols && btn) {
    const set = open => {
      cols.classList.toggle('is-short', !open);
      btn.setAttribute('aria-expanded', open);
      btn.setAttribute('aria-label', open ? 'Show fewer questions' : 'Show more questions');
    };
    set(false);
    btn.addEventListener('click', () => set(cols.classList.contains('is-short')));
  }
  // Phones: move to the next photo card, unless the visitor is touching it, it is off screen,
  // or they ask for reduced motion. On desktop the cards fit in a row, so nothing moves.
  const track = document.querySelector('.cp-details'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (!track) return;
  let seen = false, hold = 0;
  ['pointerdown', 'pointerenter', 'touchstart', 'wheel', 'keydown', 'focusin'].forEach(t => track.addEventListener(t, () => { hold = Date.now() + 6000; }, { passive: true }));
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .6 }).observe(track);
  setInterval(() => {
    const max = track.scrollWidth - track.clientWidth;
    if (!seen || document.hidden || calm.matches || max < 4 || Date.now() < hold) return;
    const step = track.children[1].offsetLeft - track.children[0].offsetLeft;
    track.scrollTo({ left: track.scrollLeft >= max - 4 ? 0 : Math.min(track.scrollLeft + step, max), behavior: 'smooth' });
  }, 3000);
})();

/* Richer design: photo switchers, wallet points, brand-name preview, sections easing in. */
(() => {
  const press = (all, one) => all.forEach(b => b.setAttribute('aria-pressed', b === one));
  // Buttons that show one photo at a time (bag showcase, office uses)
  document.querySelectorAll('[data-switch]').forEach(box => {
    box.classList.add('is-live');
    const buttons = [...box.querySelectorAll('button[aria-controls]')], slides = [...box.querySelectorAll('.cx-slide')];
    buttons.forEach((b, i) => b.addEventListener('click', () => { press(buttons, b); slides.forEach((s, k) => s.classList.toggle('is-on', k === i)); }));
  });
  document.querySelectorAll('[data-spots]').forEach(box => {
    const buttons = [...box.querySelectorAll('button')], items = [...box.querySelectorAll('li')];
    buttons.forEach((b, i) => b.addEventListener('click', () => { press(buttons, b); items.forEach((l, k) => l.classList.toggle('is-on', k === i)); }));
  });
  // The name stays in the page: nothing typed here is sent anywhere
  const input = document.getElementById('brand-name'), mark = document.querySelector('.cx-mark');
  if (input && mark) {
    input.addEventListener('input', () => { mark.textContent = (input.value.trim() || 'Your Brand').toUpperCase(); });
    document.querySelectorAll('.cx-opts').forEach(group => {
      const buttons = [...group.querySelectorAll('button')];
      buttons.forEach(b => b.addEventListener('click', () => {
        press(buttons, b);
        if (b.dataset.pos) { mark.classList.toggle('is-corner', b.dataset.pos === 'corner'); mark.classList.toggle('is-centre', b.dataset.pos === 'centre'); }
        if (b.dataset.style) mark.classList.toggle('is-emboss', b.dataset.style === 'emboss');
      }));
    });
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const seen = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-seen'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.cp-sec > .container > *').forEach(el => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('cx-in'); seen.observe(el); } });
})();
