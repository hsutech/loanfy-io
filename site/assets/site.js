(() => {
  'use strict';
  document.querySelectorAll('header details').forEach(menu => {
    menu.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    });
    document.addEventListener('click', event => { if (!menu.contains(event.target)) menu.open = false; });
  });

  const panel = document.querySelector('.lf-amount');
  if(panel && !panel.nextElementSibling.querySelector('script')) panel.querySelectorAll('.lf-choices button').forEach(button=>button.onclick=()=>{
    panel.querySelectorAll('.lf-choices button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    panel.querySelector('[role=status]').textContent=button.textContent.trim()+' selected. Applications are not open on this site.';
  });
  else if (panel) {
    const host = panel.nextElementSibling;
    const frame = host.querySelector('iframe[data-portable]');
    const status = panel.querySelector('[role=status]');
    const retry = panel.querySelector('.lf-retry');
    let choice, timer, observer;
    const stop = () => { observer?.disconnect(); clearTimeout(timer); };
    const show = () => {
      if (!panel.isConnected) return stop();
      let root;
      try { root = frame ? frame.contentDocument?.body : host; } catch { return; }
      if (!root) return;
      const controls = [...root.querySelectorAll('button, [role=button], label, input:not([type=hidden]), select, a, #omForm *')].filter(el => el.getClientRects().length);
      const amounts = controls.filter(el => /^\$[0-9,]+$/.test(el.textContent.trim()));
      if (!amounts.length && !controls.some(el => el.matches('input,select,button,[role=button]'))) return;
      const match = amounts.find(el => el.textContent.trim() === choice);
      stop();
      panel.hidden = true;
      if (match) match.click();
    };
    const watch = () => {
      let root;
      try { root = frame ? frame.contentDocument?.body : host; } catch { return; }
      if (!root || panel.hidden) return;
      observer?.disconnect();
      observer = new MutationObserver(show);
      observer.observe(root, {childList:true,subtree:true,attributes:true,characterData:true});
      show();
    };
    if (frame) frame.addEventListener('load', watch);
    watch();
    panel.querySelectorAll('.lf-choices button').forEach(button => {
      button.onclick = () => {
        choice = button.textContent.trim();
        panel.querySelectorAll('.lf-choices button').forEach(b => b.setAttribute('aria-pressed',String(b===button)));
        clearTimeout(timer);
        retry.hidden = true;
        status.textContent = 'Connecting to the loan request form…';
        timer = setTimeout(() => {
          status.textContent = 'The loan request form could not load. Check your connection and try again. Your request has not been submitted.';
          retry.hidden = false;
        }, 5000);
        show();
      };
    });
    retry.onclick = () => location.reload();
  }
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
})();
