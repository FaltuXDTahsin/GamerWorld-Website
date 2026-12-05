// Category listing page.
(async function(){
  const params = new URLSearchParams(location.search);
  const slug = params.get('cat') || '';
  const title = document.getElementById('cat-title');
  const count = document.getElementById('cat-count');
  const host = document.getElementById('cat-posts');

  if(!slug){ host.innerHTML = '<div class="empty">No category specified. <a href="./">Back to home</a>.</div>'; return; }

  try{
    const [index, categories] = await Promise.all([GW.getIndex(), GW.getCategories()]);
    const cat = (categories.categories||[]).find(c=>c.slug===slug);
    title.textContent = cat ? cat.name : slug;
    document.title = (cat ? cat.name : slug) + ' — GamerWorld';
    const desc = cat && cat.description ? cat.description : 'Browse posts by category on GamerWorld.';
    const metaDesc = document.querySelector('meta[name="description"]');
    if(metaDesc) metaDesc.setAttribute('content', desc);
    const canonical = document.querySelector('link[rel="canonical"]');
    if(canonical) canonical.setAttribute('href', GW.CONFIG.SITE_URL + '/category.html?cat=' + encodeURIComponent(slug));

    const posts = (index.posts||[]).filter(p=>p.status==='published' && p.category===slug)
      .sort((a,b)=> new Date(b.publishedAt||0) - new Date(a.publishedAt||0));
    count.textContent = posts.length + ' post' + (posts.length===1?'':'s');
    if(!posts.length){ host.innerHTML = '<div class="empty">No posts in this category yet.</div>'; return; }
    host.innerHTML = posts.map(p => `
      <a class="card" href="./post.html?id=${encodeURIComponent(p.id)}">
        <div class="card-media"><img loading="lazy" src="${GW.escapeHTML(GW.thumbFor(p))}" alt="${GW.escapeHTML(p.title||'')}"
          onerror="this.onerror=null;this.src=window.GW_CONFIG.DEFAULT_THUMB"></div>
        <div class="card-body">
          <span class="card-cat">${GW.escapeHTML(p.categoryName || p.category)}</span>
          <h3 class="card-title">${GW.escapeHTML(p.title)}</h3>
          <p class="card-excerpt">${GW.escapeHTML(p.excerpt || '')}</p>
          <div class="card-meta"><span>${GW.formatDate(p.publishedAt)}</span><span>${GW.escapeHTML(p.author||'')}</span></div>
        </div>
      </a>`).join('');
  }catch(err){
    console.error(err);
    host.innerHTML = '<div class="empty">Failed to load category. Check the content repository URL in js/config.js.</div>';
  }
})();
