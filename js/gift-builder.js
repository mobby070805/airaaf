/* The "try it" tool on the product pages. Each choice is written on the tool as a data- attribute
   (the page's css redraws from that) and into one line that goes with the visitor to the enquiry form.
   Nothing is sent until they use that form. */
(() => {
  document.querySelectorAll('[data-tool]').forEach(tool => {
    const sum = tool.querySelector('.px-sum'), link = tool.querySelector('a.btn[data-items]');
    const groups = [...tool.querySelectorAll('[data-opt], [data-multi], [data-text], [data-measure]')];
    const on = b => b.getAttribute('aria-pressed') === 'true';
    const out = (name, text) => tool.querySelectorAll(`[data-out="${name}"]`).forEach(o => { o.textContent = text; });

    const say = group => {
      const buttons = [...group.querySelectorAll('button')], picked = buttons.filter(on);
      if (group.dataset.opt) {
        tool.dataset[group.dataset.opt] = picked[0].dataset.v;
        out(group.dataset.opt, picked[0].dataset.note || picked[0].dataset.say);
        return picked[0].dataset.say;
      }
      if ('multi' in group.dataset) {
        buttons.forEach(b => tool.classList.toggle('has-' + b.dataset.v, on(b)));
        return picked.length ? group.dataset.multi + picked.map(b => b.dataset.say).join(', ') : '';
      }
      const input = group.querySelector('input'), value = input.value.trim();
      if ('text' in group.dataset) {
        out('text', value || input.placeholder);
        return value ? group.dataset.text + value : '';
      }
      // a length, shown in both units
      const unit = picked[0].dataset.v, n = parseFloat(value), ok = n > 0 && n <= +input.max;
      input.setAttribute('aria-invalid', value !== '' && !ok);
      if (!ok) { out('length', 'Type the length you measured'); return ''; }
      const cm = unit === 'cm' ? n : n * 2.54, show = x => String(Math.round(x * 10) / 10), both = `${show(cm)} cm (${show(cm / 2.54)} in)`;
      out('length', both);
      return group.dataset.measure + both;
    };
    const show = () => {
      sum.textContent = [tool.dataset.tool, ...groups.map(say)].filter(Boolean).join(', ');
      link.dataset.items = sum.textContent;
    };
    groups.forEach(group => {
      const buttons = [...group.querySelectorAll('button')], many = 'multi' in group.dataset;
      buttons.forEach(b => b.addEventListener('click', () => {
        const input = group.querySelector('input');
        if ('measure' in group.dataset && !on(b) && parseFloat(input.value) > 0) {
          const inches = b.dataset.v === 'in';
          input.value = Math.round((inches ? input.value / 2.54 : input.value * 2.54) * 10) / 10;
        }
        if (group.dataset.measure !== undefined) input.max = b.dataset.v === 'in' ? 80 : 200;
        if (many) b.setAttribute('aria-pressed', !on(b));
        else buttons.forEach(x => x.setAttribute('aria-pressed', x === b));
        show();
      }));
      group.querySelectorAll('input').forEach(i => i.addEventListener('input', show));
    });
    // the sleeve: slide the laptop in and out
    const slide = tool.querySelector('[data-slide-in]');
    if (slide) slide.addEventListener('input', () => tool.style.setProperty('--in', slide.value / 100));
    show();
  });
})();
