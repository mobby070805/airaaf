/* Laptop Bags planner. The choice stays in this browser tab until the visitor uses the enquiry form. */
(() => {
  const plan = document.querySelector('[data-bag]');
  if (!plan) return;
  const svg = plan.querySelector('svg'), sum = plan.querySelector('.px-sum'), link = plan.querySelector('a.btn');
  const pick = { style: 'work', laptop: 'b' };
  const multi = plan.querySelector('[data-multi]');
  const text = button => button.textContent.trim();
  const chosen = name => plan.querySelector(`[data-opt="${name}"] [aria-pressed="true"]`);
  const show = () => {
    svg.querySelectorAll('[data-shape]').forEach(g => g.toggleAttribute('hidden', g.dataset.shape !== pick.style));
    svg.querySelectorAll('[data-lin]').forEach(g => g.toggleAttribute('hidden', (g.dataset.lin === 'backpack') !== (pick.style === 'backpack')));
    svg.querySelectorAll('[data-lap]').forEach(g => g.toggleAttribute('hidden', g.dataset.lap !== (pick.laptop === 'n' ? 'b' : pick.laptop)));
    const inside = [...multi.querySelectorAll('button')].filter(b => {
      const on = b.getAttribute('aria-pressed') === 'true';
      svg.querySelector(`[data-in="${b.dataset.v}"]`).toggleAttribute('hidden', !on);
      return on;
    }).map(b => text(b).toLowerCase());
    // the contact form keeps the first 160 characters, so this stays short
    const laptop = pick.laptop === 'n' ? 'laptop size to confirm' : `${text(chosen('laptop'))} laptop`;
    sum.textContent = `${text(chosen('style'))}, ${laptop}, ${inside.length ? 'room for ' + inside.join(', ') : 'laptop only'}`;
    link.dataset.items = sum.textContent;
  };
  plan.querySelectorAll('[data-opt]').forEach(group => {
    const buttons = [...group.querySelectorAll('button')];
    buttons.forEach(b => b.addEventListener('click', () => {
      buttons.forEach(x => x.setAttribute('aria-pressed', x === b));
      pick[group.dataset.opt] = b.dataset.v;
      show();
    }));
  });
  multi.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    show();
  }));
})();
