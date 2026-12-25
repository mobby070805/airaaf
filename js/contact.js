/* Contact form: pre-selects the category / enquiry type of the button that was
   clicked (main.js keeps it in sessionStorage) and, on submit, opens the
   visitor's email app with the enquiry written out. No data leaves the
   browser until the visitor sends that email themselves. */
(() => {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const status = form.querySelector('.form-status');
  const params = new URLSearchParams(location.search);
  let saved = {};
  try {
    saved = JSON.parse(sessionStorage.getItem('airaaf-enquiry')) || {};
    sessionStorage.removeItem('airaaf-enquiry');
  } catch { /* nothing saved */ }
  const chosen = name => saved[name] || params.get(name);

  const preselect = (name, value) => {
    const select = form.elements[name];
    if (!select || !value) return;
    const option = [...select.options].find(o => o.value === value || o.text === value);
    if (option) select.value = option.value;
  };
  preselect('category', chosen('category'));
  preselect('enquiry', chosen('enquiry'));
  const items = (chosen('items') || '').slice(0, 160), message = form.elements.message;
  if (items && message && !message.value) message.value = `I would like a quote for: ${items}.\n`;

  form.querySelectorAll('[required]').forEach(field =>
    field.addEventListener('input', () => field.removeAttribute('aria-invalid')));

  form.addEventListener('submit', event => {
    event.preventDefault();
    const invalid = [...form.querySelectorAll('[required]')].filter(f => !f.checkValidity());
    form.querySelectorAll('[aria-invalid]').forEach(f => f.removeAttribute('aria-invalid'));
    if (invalid.length) {
      invalid.forEach(f => f.setAttribute('aria-invalid', 'true'));
      status.hidden = false;
      status.classList.add('is-error');
      status.textContent = 'Please fill in your name, a valid email address and a few words about your project.';
      invalid[0].focus();
      return;
    }
    const text = name => {
      const el = form.elements[name];
      if (el.tagName === 'SELECT') return el.value ? el.options[el.selectedIndex].text : '';
      return el.value.trim();
    };
    const rows = [['Name', text('name')], ['Company', text('company')], ['Email', text('email')], ['Phone', text('phone')],
                  ['Product category', text('category')], ['Enquiry type', text('enquiry')]]
      .filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
    const body = `${rows.join('\n')}\n\n${text('message')}\n`;
    const subject = `Project enquiry${text('category') ? ' | ' + text('category') : ''} | ${text('name')}`;
    location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    status.hidden = false;
    status.classList.remove('is-error');
    status.innerHTML = `Your email app should now open with your enquiry ready to send. If it doesn&rsquo;t, email us at <a href="mailto:${form.dataset.email}">${form.dataset.email}</a>.`;
  });
})();
