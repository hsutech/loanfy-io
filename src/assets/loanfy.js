(() => {
  'use strict';
  const config = JSON.parse(document.getElementById('site-config').textContent);
  const params = new URLSearchParams(location.search);
  const production = config.integrations.productionHosts.includes(location.hostname);
  const externalEnabled = production;
  const tracking = {
    subid: params.get('subid') || 'loanfy',
    x_clickid: params.get('clickid') || params.get('x_clickid') || '',
  };

  // Preserve the original affiliate IDs and both supported click-ID aliases.
  document.querySelectorAll('[data-offer-link]').forEach(link => {
    const url = new URL(link.href);
    for (const [key, value] of Object.entries(tracking)) if (value) url.searchParams.set(key, value);
    link.href = url.href;
  });
  document.querySelectorAll('a[href^="/"]').forEach(link => {
    const url = new URL(link.href);
    for (const [key, value] of Object.entries(tracking)) if (value) url.searchParams.set(key, value);
    link.href = url.href;
  });

  document.querySelectorAll('header details').forEach(menu => {
    menu.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    });
    document.addEventListener('click', event => { if (!menu.contains(event.target)) menu.open = false; });
  });

  const search = document.getElementById('provider-search');
  if (search) {
    const cards = [...document.querySelectorAll('#provider-grid > a')];
    const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const filter = () => {
      const query = normalize(search.value.trim());
      let count = 0;
      for (const card of cards) {
        card.hidden = !normalize(card.textContent).includes(query);
        if (!card.hidden) count++;
      }
      document.getElementById('provider-count').textContent = `${count} of ${cards.length} guides`;
      document.getElementById('provider-empty').hidden = count > 0;
    };
    search.addEventListener('input', filter);
    window.addEventListener('pageshow', filter);
    filter();
  }

  // Native GET forms still work without JavaScript. Saving the email is best effort,
  // matching the source application; it never claims that a loan was submitted.
  document.querySelectorAll('[data-loan-form]').forEach(form => {
    for (const [name, value] of Object.entries(tracking)) {
      const input = document.createElement('input');
      input.type = 'hidden'; input.name = name; input.value = value; form.append(input);
    }
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.reportValidity() || form.dataset.submitting === 'true') return;
      let status = form.querySelector('[role="status"]');
      if (!status) {
        status = document.createElement('p');
        status.className = 'loan-form-status'; status.setAttribute('role', 'status'); form.append(status);
      }

      form.dataset.submitting = 'true';
      const button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      status.textContent = 'Opening the secure request form…';
      const email = form.elements.email.value.trim();
      const destination = new URL(form.action);
      for (const [key, value] of new FormData(form)) destination.searchParams.set(key, String(value));
      destination.searchParams.set('email', email);
      if (externalEnabled) try {
        await fetch(config.integrations.leads.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: config.integrations.leads.publicAnonKey, Authorization: `Bearer ${config.integrations.leads.publicAnonKey}` },
          body: JSON.stringify({ email }),
          signal: AbortSignal.timeout(2500),
        });
      } catch { /* The affiliate request remains available if the optional capture service fails. */ }
      location.assign(destination.href);
    });
  });

  // Highlight the current article section in both versions of the table of contents.
  const sections = [...document.querySelectorAll('.article-copy section[id]')];
  if (sections.length && 'IntersectionObserver' in window) {
    const links = [...document.querySelectorAll('aside a[href^="#"]')];
    links.forEach(link => link.classList.remove('bg-primary/10', 'font-semibold', 'text-primary'));
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (!visible.length) return;
      for (const link of links) {
        const active = link.hash === `#${visible[0].target.id}`;
        link.classList.toggle('toc-active', active);
        if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
      }
    }, { rootMargin: '-120px 0px -65% 0px' });
    sections.forEach(section => observer.observe(section));
  }

  const host = document.getElementById('fcs');
  if (host) {
    const engine = document.createElement('script');
    engine.src = config.integrations.fcs.src;
    engine.defer = true;
    Object.assign(engine.dataset, {
      funnelId: config.integrations.fcs.funnelId,
      affiliateId: config.integrations.fcs.affiliateId,
      affiliateCampaign: config.integrations.fcs.affiliateCampaign,
      targetId: 'fcs', fcsEngine: 'true',
    });
    document.body.append(engine);
    let tries = 0;
    const timer = setInterval(() => {
      if (host.shadowRoot) {
        const style = document.createElement('style');
        style.id = 'fcs-brand-theme';
        style.textContent = ':host{color-scheme:only light!important;background:white!important;color:#12392d!important;display:block!important;width:100%!important;max-width:100%!important;overflow:visible}:host,*{box-sizing:border-box;--primary:#006339!important;--ring:#006339!important;--primary-foreground:#fff!important}.step-stack,input,button,select,iframe{min-width:0!important;max-width:100%!important}input,select,textarea{font-size:16px!important;color:#12392d!important;background-color:#fff!important}input::placeholder{color:#506859!important;opacity:1!important}button{white-space:normal!important;overflow-wrap:anywhere}@media(max-width:640px){.step-stack{width:100%!important}}';
        host.shadowRoot.append(style);
        clearInterval(timer);
      }
      if (++tries > 100) clearInterval(timer);
    }, 100);
  }

})();
