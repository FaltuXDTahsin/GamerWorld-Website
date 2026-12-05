// Article page: renders a post, updates SEO metadata and related posts.
(async function(){
  const params = new URLSearchParams(location.search);
  const id = (params.get('id') || '').trim();
  const article = document.getElementById('post');
  const $ = s => document.querySelector(s);

  if(!id || !/^[A-Za-z0-9._-]{1,120}$/.test(id)){
    article.innerHTML = '<div class="empty">No post specified.</div>';
    return;
  }

  try{
    const post = await GW.getPost(id);
    const index = await GW.getIndex().catch(()=>({posts:[]}));
    if(!post || post.status !== 'published'){
      article.innerHTML = '<div class="empty">Post not found or unpublished. <a href="./">Back to home</a>.</div>';
      document.title = 'Post not found — GamerWorld';
      return;
    }

    // ----- SEO -----
    const seo = post.seo || {};
    const pageUrl = GW.CONFIG.SITE_URL + '/post.html?id=' + encodeURIComponent(post.id);
    const title = seo.title || post.title;
    const desc = seo.description || post.excerpt || '';
    const keywords = (seo.keywords && seo.keywords.length ? seo.keywords : post.tags || []);
    const thumb = GW.thumbFor(post);
    document.title = /gamerworld/i.test(title) ? title : title + ' — GamerWorld';
    setMeta('meta-desc', desc);
    setMeta('meta-kw', keywords.join(', '));
    setMeta('og-title', title);
    setMeta('og-desc', desc);
    setMeta('og-image', thumb);
    setMeta('og-url', pageUrl);
    $('#canonical').setAttribute('href', pageUrl);
    setMeta('twitter-title', title);
    setMeta('twitter-desc', desc);
    setMeta('twitter-image', thumb);

    // ----- Render -----
    const updated = post.updatedAt && post.updatedAt !== post.publishedAt
      ? `<span>· Updated ${GW.formatDate(post.updatedAt)}</span>` : '';
    article.innerHTML = `
      <header class="post-hero">
        <a class="post-cat" href="./category.html?cat=${encodeURIComponent(post.category)}">${GW.escapeHTML(post.categoryName || post.category)}</a>
        <h1>${GW.escapeHTML(post.title)}</h1>
        <div class="post-meta">
          <span>By ${GW.escapeHTML(post.author||'Anonymous')}</span>
          <span>·</span>
          <span>${GW.formatDate(post.publishedAt)}</span>
          ${updated}
        </div>
      </header>
      ${post.thumbnail ? `<div class="post-cover"><img src="${GW.escapeHTML(thumb)}" alt="${GW.escapeHTML(post.title||'')}"
        onerror="this.onerror=null;this.src=window.GW_CONFIG.DEFAULT_THUMB"></div>` : ''}
      <div class="post-content">${GW.sanitizeHTML(post.content || '')}</div>
      ${(post.tags||[]).length ? `<div class="post-tags">${post.tags.map(t=>`<a href="./search.html?q=${encodeURIComponent('#'+t)}">#${GW.escapeHTML(t)}</a>`).join('')}</div>` : ''}
    `;

    // ----- JSON-LD (article schema) -----
    const ld = {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description: desc,
      image: thumb,
      datePublished: post.publishedAt || undefined,
      dateModified: post.updatedAt || undefined,
      author: { "@type": "Person", name: post.author || 'Anonymous' },
      mainEntityOfPage: pageUrl
    };
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.textContent = JSON.stringify(ld);
    document.head.appendChild(s);

    // ----- Related -----
    const all = (index.posts||[]).filter(p=>p.status==='published' && p.id!==post.id);
    const sameCat = all.filter(p=>p.category===post.category).slice(0,3);
    const related = sameCat.length ? sameCat : all.slice(0,3);
    const host = document.getElementById('related-grid');
    if(related.length){
      host.innerHTML = related.map(p => GW.cardHTML(p, { withExcerpt: false })).join('');
    } else {
      document.getElementById('related').style.display='none';
    }

  }catch(err){
    console.error(err);
    article.innerHTML = '<div class="empty">Failed to load post. If you opened this link directly, the article may not exist (yet).</div>';
    document.title = 'Post not found — GamerWorld';
  }

  function setMeta(id, value){
    const el = document.getElementById(id);
    if(el) el.setAttribute('content', value == null ? '' : String(value));
  }
})();
