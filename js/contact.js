/* Contact form: pre-selects the category / enquiry type of the button that was
   clicked (main.js keeps it in sessionStorage) and, on submit, sends the
   enquiry to the AIRAAF leads sheet and inbox (docs/leads). If that can't be
   confirmed, the visitor keeps what they typed and gets a ready-written email. */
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

  const say = (message, isError) => {
    status.hidden = false;
    status.classList.toggle('is-error', isError);
    status.textContent = message;
  };
  const cameFrom = () => {
    try {
      const from = new URL(document.referrer);
      if (from.origin === location.origin) return from.pathname;
    } catch { /* opened directly */ }
    return location.pathname;
  };

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (form.getAttribute('aria-busy') === 'true') return;
    const invalid = [...form.querySelectorAll('[required]')].filter(f => !f.checkValidity());
    form.querySelectorAll('[aria-invalid]').forEach(f => f.removeAttribute('aria-invalid'));
    if (invalid.length) {
      invalid.forEach(f => f.setAttribute('aria-invalid', 'true'));
      say('Please fill in your name, a valid email address and a few words about your project.', true);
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
    const mailto = `mailto:${form.dataset.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    const button = form.querySelector('[type="submit"]');
    form.setAttribute('aria-busy', 'true');
    button.disabled = true;
    say('Sending your enquiry…', false);
    let sent = false;
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 25000);
    try {
      // A plain-text body keeps this a simple request, which Apps Script needs.
      const response = await fetch(form.dataset.endpoint, {
        method: 'POST',
        signal: abort.signal,
        body: JSON.stringify({
          name: text('name'), company: text('company'), email: text('email'), phone: text('phone'),
          category: text('category'), enquiry: text('enquiry'), message: text('message'),
          extra: form.elements.extra_check.value, page: cameFrom(),
        }),
      });
      sent = response.ok && (await response.json()).ok === true;
    } catch { /* offline, timed out or blocked: the email link below takes over */ }
    clearTimeout(timer);
    form.removeAttribute('aria-busy');
    button.disabled = false;

    if (sent) {
      form.reset();
      say('Thank you. Your enquiry has been sent to the AIRAAF team.', false);
      return;
    }
    say('We couldn’t confirm that your enquiry was sent. Your details are still here. Please ', true);
    const link = document.createElement('a');
    link.href = mailto;
    link.textContent = 'send it by email instead';
    link.style.textDecoration = 'underline';
    status.append(link, `, or write to ${form.dataset.email}.`);
  });
})();
