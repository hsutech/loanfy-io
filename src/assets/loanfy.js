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
