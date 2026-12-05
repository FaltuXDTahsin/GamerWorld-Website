// Shared UI behavior for every page: mobile nav, footer year, active link,
// Discord widget visibility.
(function(){
  function init(){
    // Footer year (all pages)
    const year = document.getElementById('year');
    if(year) year.textContent = new Date().getFullYear();

    // Mobile nav toggle
    const toggle = document.querySelector('.nav-toggle');
    const nav = document.querySelector('.main-nav');
    if(toggle && nav){
      toggle.addEventListener('click', ()=>{
        const open = nav.classList.toggle('open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      document.addEventListener('click', (e)=>{
        if(nav.classList.contains('open') && !nav.contains(e.target) && !toggle.contains(e.target)){
          nav.classList.remove('open');
          toggle.setAttribute('aria-expanded','false');
        }
      });
      document.addEventListener('keydown', (e)=>{
        if(e.key === 'Escape' && nav.classList.contains('open')){
          nav.classList.remove('open');
          toggle.setAttribute('aria-expanded','false');
        }
      });
    }

    // Mark the active nav item
    const page = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.main-nav a').forEach(a=>{
      const href = a.getAttribute('href') || '';
      const target = href.split('/').pop();
      if(page === 'index.html' && target === './') a.classList.add('active');
      if(page && target === page && target !== './') a.classList.add('active');
    });

    // Discord widget: hide entirely when no invite is configured
    if(!window.GW_CONFIG || !window.GW_CONFIG.DISCORD_INVITE){
      const widget = document.querySelector('.discord-widget');
      if(widget) widget.style.display = 'none';
    } else {
      const link = document.getElementById('discord-link');
      if(link) link.href = window.GW_CONFIG.DISCORD_INVITE;
    }
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
