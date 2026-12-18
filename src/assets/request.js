(() => {
  const params = new URLSearchParams(location.search);
  const tracking = {
    subid: params.get('subid') || 'loanfy',
    x_clickid: params.get('clickid') || params.get('x_clickid')
  };
  for (const link of document.querySelectorAll('[data-offer]')) {
    const url = new URL(link.href);
    for (const [key, value] of Object.entries(tracking)) {
      if (value) url.searchParams.set(key, value);
    }
    link.href = url.href;
  }

  // Keep the hosted offer accessible if the embed is blocked.
  const host = document.getElementById('fcs');
  const engine = document.createElement('script');
  engine.src = 'https://d2uixpnu1qesl9.cloudfront.net/fcs/v2/engine-latest.js';
  Object.assign(engine.dataset, {
    funnelId: 'default', affiliateId: '505585', affiliateCampaign: '21',
    targetId: 'fcs', fcsEngine: 'true'
  });
  document.body.append(engine);
  let tries = 0;
  const timer = setInterval(() => {
    if (host.shadowRoot) {
      const style = document.createElement('style');
      style.textContent = ':host{display:block!important;width:100%!important;max-width:100%!important}:host,*{box-sizing:border-box;--primary:#007541!important;--ring:#007541!important;--primary-foreground:#fff!important}.step-stack,input,button{max-width:100%!important}';
      host.shadowRoot.append(style);
      clearInterval(timer);
    }
    if (++tries >= 100) clearInterval(timer);
  }, 100);
})();
