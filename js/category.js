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
