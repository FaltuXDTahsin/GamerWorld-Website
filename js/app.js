// Homepage rendering.
(async function(){
  const $ = (s,r=document)=>r.querySelector(s);

  // NOTE: js/content.js must be loaded before this script (index.html does so).

  try{
    const [index, categories] = await Promise.all([GW.getIndex(), GW.getCategories()]);
    const posts = (index.posts || []).filter(p => p.status === 'published');
    posts.sort((a,b)=> new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0));

    // Featured (first 5, or fewer)
    const featured = posts.filter(p=>p.featured).slice(0,5);
    const featuredPool = featured.length ? featured : posts.slice(0,5);
    renderFeatured(featuredPool);

    // Latest (up to 8)
    renderLatest(posts.slice(0,8));

    // Sidebar categories
    renderCatList(categories, posts);

    // Tag cloud
    renderTagCloud(posts);

    // Category tiles
    renderCatTiles(categories, posts);

    // SEO: JSON-LD site + latest posts
    injectJSONLD(posts, categories);

  }catch(err){
    console.error(err);
    $('#featured-grid').innerHTML = '<div class="empty">Unable to load content. If this persists, check the GamerWorld-Content URL in js/config.js.</div>';
    $('#latest-list').innerHTML = '';
  }

  function renderFeatured(items){
    const host = $('#featured-grid');
    if(!items.length){ host.innerHTML = '<div class="empty">No featured posts yet.</div>'; return; }
    host.innerHTML = items.map(cardHTML).join('');
  }

  function renderLatest(items){
    const host = $('#latest-list');
    if(!items.length){ host.innerHTML = '<div class="empty">No posts yet.</div>'; return; }
    host.innerHTML = items.map(rowHTML).join('');
  }

  function renderCatList(categories, posts){
    const host = $('#cat-list');
    const counts = {};
    posts.forEach(p => counts[p.category] = (counts[p.category]||0)+1);
    host.innerHTML = (categories.categories || []).map(c => {
      const n = counts[c.slug] || 0;
      return `<li><a href="./category.html?cat=${encodeURIComponent(c.slug)}"><span>${GW.escapeHTML(c.name)}</span><span class="count">${n}</span></a></li>`;
    }).join('');
  }

  function renderTagCloud(posts){
    const host = $('#tag-cloud');
    const map = {};
    posts.forEach(p => (p.tags||[]).forEach(t => map[t]=(map[t]||0)+1));
    const tags = Object.entries(map).sort((a,b)=>b[1]-a[1]).slice(0,18);
    if(!tags.length){ host.closest('.widget').style.display='none'; return; }
    host.innerHTML = tags.map(([t])=>`<a href="./search.html?q=${encodeURIComponent('#'+t)}">#${GW.escapeHTML(t)}</a>`).join('');
  }

  function renderCatTiles(categories, posts){
    const host = $('#cat-grid');
    const counts = {};
    posts.forEach(p => counts[p.category]=(counts[p.category]||0)+1);
    host.innerHTML = (categories.categories || []).map(c => `
      <a class="cat-tile" href="./category.html?cat=${encodeURIComponent(c.slug)}">
        <h3>${GW.escapeHTML(c.name)}</h3>
        <p>${GW.escapeHTML(c.description || '')} · ${counts[c.slug]||0} post${(counts[c.slug]||0)===1?'':'s'}</p>
      </a>
    `).join('');
  }

  function cardHTML(p){
    return `
      <article class="card">
        <a href="./post.html?id=${encodeURIComponent(p.id)}">
          <div class="card-media"><img loading="lazy" src="${GW.escapeHTML(GW.thumbFor(p))}" alt="${GW.escapeHTML(p.title||'')}"
            onerror="this.onerror=null;this.src=window.GW_CONFIG.DEFAULT_THUMB"></div>
          <div class="card-body">
            <span class="card-cat">${GW.escapeHTML(p.categoryName || p.category)}</span>
            <h3 class="card-title">${GW.escapeHTML(p.title)}</h3>
            <p class="card-excerpt">${GW.escapeHTML(p.excerpt || '')}</p>
            <div class="card-meta"><span>${GW.formatDate(p.publishedAt)}</span><span>${GW.escapeHTML(p.author||'')}</span></div>
          </div>
        </a>
      </article>`;
  }
  function rowHTML(p){
    return `
      <a class="post-row" href="./post.html?id=${encodeURIComponent(p.id)}">
        <div class="thumb"><img loading="lazy" src="${GW.escapeHTML(GW.thumbFor(p))}" alt="${GW.escapeHTML(p.title||'')}"
          onerror="this.onerror=null;this.src=window.GW_CONFIG.DEFAULT_THUMB"></div>
        <div class="body">
          <span class="cat">${GW.escapeHTML(p.categoryName || p.category)}</span>
          <h3>${GW.escapeHTML(p.title)}</h3>
          <p class="excerpt">${GW.escapeHTML(p.excerpt || '')}</p>
          <div class="meta">${GW.formatDate(p.publishedAt)} · ${GW.escapeHTML(p.author||'')}</div>
        </div>
      </a>`;
  }

  function injectJSONLD(posts, categories){
    const data = {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: GW.CONFIG.SITE_NAME,
      url: GW.CONFIG.SITE_URL + '/',
      potentialAction: {
        "@type": "SearchAction",
        target: GW.CONFIG.SITE_URL + '/search.html?q={search_term_string}',
        "query-input": "required name=search_term_string"
      }
    };
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.textContent = JSON.stringify(data);
    document.head.appendChild(s);
  }
})();
