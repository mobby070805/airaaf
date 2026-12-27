/* Travel goods, pouches & cases, accessories: the small tools on each page. Nothing typed or chosen here is sent anywhere. */
(() => {
  const press = (all, one) => all.forEach(b => b.setAttribute('aria-pressed', b === one));

  // Travel: tick pieces, and carry the list to the contact form
  const set = document.querySelector('[data-set]');
  if (set) {
    const boxes = [...set.querySelectorAll('input')], list = set.querySelector('.cy-set-list'), link = set.querySelector('a');
    const show = () => {
      const on = boxes.filter(b => b.checked).map(b => b.value);
      list.textContent = on.join(' + ') || 'Tick a piece to begin';
      link.dataset.items = on.join(', ');
    };
    boxes.forEach(b => b.addEventListener('change', show));
    show();
  }

  // Pouches: slide to open the case
  const slide = document.querySelector('[data-slide]');
  if (slide) {
    const range = slide.querySelector('input'), show = () => slide.style.setProperty('--x', range.value + '%');
    range.addEventListener('input', show);
    show();
  }

  // Pouches: choose what goes inside, and the matching piece stands out
  const fit = document.querySelector('[data-fit]');
  if (fit) {
    const buttons = [...fit.querySelectorAll('button')], cards = [...fit.querySelectorAll('li')], calm = matchMedia('(prefers-reduced-motion: reduce)');
    buttons.forEach(b => b.addEventListener('click', () => {
      press(buttons, b);
      cards.forEach(c => { c.classList.toggle('is-match', c.id === b.dataset.for); c.classList.toggle('is-other', c.id !== b.dataset.for); });
      const track = fit.querySelector('ul'), card = document.getElementById(b.dataset.for);
      if (track.scrollWidth > track.clientWidth + 4) track.scrollTo({ left: card.offsetLeft - track.offsetLeft - 20, behavior: calm.matches ? 'auto' : 'smooth' });
    }));
  }

  // Accessories: design a keyring
  const key = document.querySelector('[data-key]');
  if (key) {
    const shapes = JSON.parse(key.dataset.key), svg = key.querySelector('svg'), texts = svg.querySelectorAll('text'), input = key.querySelector('input');
    const room = { Drop: 98, Tag: 72, Round: 146 };
    let shape = 'Drop';
    const link = key.closest('section').querySelector('.section-cta a.btn');
    const carry = () => {
      const [leather, thread] = [...key.querySelectorAll('.cy-sw b')].map(b => b.textContent.toLowerCase()), name = input.value.trim();
      link.dataset.items = `Keychain, ${shape.toLowerCase()} shape, ${leather} leather, ${thread} thread${name ? `, name: ${name}` : ''}`;
    };
    const write = () => {
      const name = (input.value.trim() || 'Your Name').toUpperCase();
      texts.forEach(t => { t.textContent = name; t.style.fontSize = '20px'; });
      const size = Math.min(26, 20 * room[shape] / texts[0].getComputedTextLength());
      texts.forEach(t => { t.style.fontSize = size + 'px'; });
      carry();
    };
    input.addEventListener('input', write);
    write();
    document.fonts.ready.then(write);
    key.querySelectorAll('[role="group"]').forEach(group => {
      const buttons = [...group.querySelectorAll('button')], label = group.querySelector('b');
      buttons.forEach(b => b.addEventListener('click', () => {
        press(buttons, b);
        if (label) label.textContent = b.getAttribute('aria-label');
        if (b.dataset.leather) svg.style.setProperty('--leather', b.dataset.leather);
        if (b.dataset.thread) svg.style.setProperty('--thread', b.dataset.thread);
        if (b.dataset.shape) {
          shape = b.dataset.shape;
          write();
          const [body, stitch] = shapes[b.dataset.shape];
          svg.querySelectorAll('[data-body]').forEach(p => p.setAttribute('d', body));
          svg.querySelector('[data-stitch]').setAttribute('d', stitch);
        }
        carry();
      }));
    });
  }
})();
