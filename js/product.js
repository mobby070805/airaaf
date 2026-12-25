/* Product pages (card holders, bifold wallets). Nothing chosen here is sent anywhere until the visitor uses the enquiry form. */
(() => {
  // Bifold: turn the wallet from the outside to the inside
  document.querySelectorAll('[data-flip]').forEach(box => {
    const button = box.querySelector('button');
    const turn = () => {
      const open = box.classList.toggle('is-open');
      button.setAttribute('aria-pressed', open);
      button.textContent = open ? 'Close the wallet' : 'Open the wallet';
    };
    button.addEventListener('click', turn);
    box.querySelector('.px-flip-in').addEventListener('click', turn);
  });

  // Card holder: choose the layout, and carry it to the contact form
  const plan = document.querySelector('[data-plan]');
  if (!plan) return;
  const svg = plan.querySelector('svg'), sum = plan.querySelector('.px-sum'), link = plan.querySelector('a.btn');
  const pick = { slots: '2', note: 'yes', leather: 'Cognac', thread: 'Natural' };
  const show = () => {
    svg.querySelectorAll('[data-slot]').forEach(g => g.toggleAttribute('hidden', +g.dataset.slot > +pick.slots));
    svg.querySelector('[data-note]').toggleAttribute('hidden', pick.note === 'no');
    sum.textContent = `Card holder, ${pick.slots} front slot${pick.slots === '1' ? '' : 's'}, ${pick.note === 'yes' ? 'with' : 'without'} a centre pocket, ${pick.leather.toLowerCase()} leather, ${pick.thread.toLowerCase()} thread`;
    link.dataset.items = sum.textContent;
  };
  plan.querySelectorAll('[data-opt]').forEach(group => {
    const buttons = [...group.querySelectorAll('button')];
    buttons.forEach(b => b.addEventListener('click', () => {
      buttons.forEach(x => x.setAttribute('aria-pressed', x === b));
      pick[group.dataset.opt] = b.dataset.v;
      if (b.dataset.c) svg.style.setProperty('--' + group.dataset.opt, b.dataset.c);
      show();
    }));
  });
})();
