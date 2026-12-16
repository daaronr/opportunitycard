// Preserve scenario settings for feedback, and link to an exact moment in a clip.
(() => {
  const each = document.querySelectorAll.bind(document);
  // Use the embedded client's own toggle if available. Keep the public notes link as a fallback.
  for (const a of each('[data-sidebar]')) {
    a.addEventListener('click', event => {
      const toggle = document.querySelector('hypothesis-sidebar')?.shadowRoot
        ?.querySelector('button[title="Annotation sidebar"]');
      if (!toggle) return;
      event.preventDefault();
      // Let the client finish handling the click outside its sidebar before opening.
      setTimeout(() => {
        if (toggle.getAttribute('aria-expanded') !== 'true') toggle.click();
      }, 400);
    });
  }
  const time = t => Math.floor(t / 60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  const fallback = (where, link) => {
    const field = document.createElement('input');
    field.readOnly = true;
    field.value = link;
    field.setAttribute('aria-label', 'Link to share');
    where.replaceChildren(field);
    field.select();
  };
  function share(where, label, getLink) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    const response = document.createElement('span');
    response.setAttribute('role','status');
    button.addEventListener('click', async () => {
      const { url, title } = getLink();
      try {
        await navigator.clipboard.writeText(url);
        response.textContent = ' Copied '+title;
      } catch {
        fallback(response,url);
      }
    });
    where.append(button,response);
  }
  for (const slot of each('.share-controls')) {
    const model = location.pathname.startsWith('/model/');
    const cinema = slot.dataset.page==='/#visits';
    const target = () => {
      if (model) return location.href;
      if (cinema) return document.getElementById('visits').scenarioLink();
      return new URL(slot.dataset.page, location.origin).href;
    };
    const label = cinema ? 'Copy link with these assumptions' : model ? 'Copy current model link' : 'Copy link';
    share(slot,label,()=>({url:target(),title:'link'}));
    if (model || cinema) for (const a of slot.closest('details').querySelectorAll('[data-contact]')) {
      a.addEventListener('click', () => {
        const link = new URL(a.href);
        link.searchParams.set('body',target());
        a.href = link.href;
      });
    }
  }
  for (const player of each('audio')) {
    const box = document.createElement('p');
    box.className = 'share-time';
    const id = player.src.split('/').pop().split('.')[0];
    share(box,'Copy link at current time',() => {
      const pos = Math.floor(player.currentTime);
      return {url:new URL('/listen/?at='+pos+'#'+(id==='opportunitycard'?'listen':id),location.origin).href, title:time(pos)};
    });
    player.after(box);
  }
  const at = new URL(location.href).searchParams.get('at');
  const target = document.getElementById(location.hash.slice(1));
  if (at && /^\d{1,4}$/.test(at) && location.pathname==='/listen/' && target) {
    const player = target.querySelector('audio');
    if (player) {
      const seek = () => {
        if (+at < player.duration) player.currentTime = +at;
      };
      if (player.readyState) seek();
      else {
        player.addEventListener('loadedmetadata',seek,{once:true});
        player.preload='metadata';
      }
    }
  }
})();
