// Shared content loader. Fetches index.json / posts / categories from the
// GamerWorld-Content GitHub Pages URL, plus shared rendering helpers.
(function(){
  const CFG = window.GW_CONFIG;
  const cache = { index: null, posts: {}, categories: null, search: null };

  async function fetchJSON(url){
    const res = await fetch(url, { cache: 'no-store' });
    if(!res.ok) throw new Error('Failed to load ' + url + ' (HTTP ' + res.status + ')');
    return res.json();
  }

  // index.json is the lightweight listing of published posts.
  async function getIndex(){
    if(cache.index) return cache.index;
    cache.index = await fetchJSON(CFG.CONTENT_BASE + '/index.json');
    return cache.index;
  }

  // Individual post JSON.
  async function getPost(id){
    if(cache.posts[id]) return cache.posts[id];
    const data = await fetchJSON(CFG.CONTENT_BASE + '/posts/' + encodeURIComponent(id) + '.json');
    cache.posts[id] = data;
    return data;
  }

  async function getCategories(){
    if(cache.categories) return cache.categories;
    cache.categories = await fetchJSON(CFG.CONTENT_BASE + '/categories.json');
    return cache.categories;
  }

  async function getSearchIndex(){
    if(cache.search) return cache.search;
    cache.search = await fetchJSON(CFG.CONTENT_BASE + '/search-index.json');
    return cache.search;
  }

  function thumbFor(post){
    if(!post) return CFG.DEFAULT_THUMB;
    if(!post.thumbnail) return CFG.DEFAULT_THUMB;
    if(/^https?:\/\//i.test(post.thumbnail)) return post.thumbnail;
    return CFG.CONTENT_BASE + '/' + post.thumbnail.replace(/^\//,'');
  }

  function formatDate(iso){
    try{
      const d = new Date(iso);
      if(isNaN(d)) return '';
      return d.toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});
    }catch(e){ return ''; }
  }

  function slugify(s){
    return String(s||'').toLowerCase().trim()
      .replace(/[^a-z0-9\s-]/g,'').replace(/\s+/g,'-').replace(/-+/g,'-');
  }

  function escapeHTML(s){
    return String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  // Allow-list sanitizer for admin-authored article HTML.
  function sanitizeHTML(html){
    const allowed = ['p','h1','h2','h3','h4','h5','h6','ul','ol','li','a','img','strong','em','u','s',
                     'blockquote','pre','code','br','hr','span','table','thead','tbody','tr','th','td',
                     'figure','figcaption'];
    const urlOk = (v) => /^(https?:|\/|#|mailto:)/i.test(v) && !/^\s*javascript:/i.test(v);
    const tmp = document.createElement('div');
    tmp.innerHTML = String(html||'');
    tmp.querySelectorAll('script,style,iframe,object,embed,form,base,meta,link').forEach(el=>el.remove());
    tmp.querySelectorAll('*').forEach(el=>{
      if(!allowed.includes(el.tagName.toLowerCase())){
        el.replaceWith(...el.childNodes);
        return;
      }
      [...el.attributes].forEach(a=>{
        const name = a.name.toLowerCase();
        if(name.startsWith('on') || name === 'srcdoc' || name === 'style' && /expression\s*\(/i.test(a.value)){
          el.removeAttribute(a.name);
          return;
        }
        if(name === 'href' || name === 'src'){
          if(!urlOk(a.value)) el.removeAttribute(a.name);
        }
        if(name === 'target' && a.value !== '_blank') el.removeAttribute(a.name);
      });
      if(el.tagName === 'A'){ el.setAttribute('rel','noopener'); }
      if(el.tagName === 'IMG'){
        el.setAttribute('loading','lazy');
        el.removeAttribute('srcset');
        if(!el.getAttribute('alt')) el.setAttribute('alt','');
      }
    });
    return tmp.innerHTML;
  }

  // Shared card markup (used by homepage, category, search and related posts).
  function cardHTML(p, opts){
    opts = opts || {};
    const thumb = thumbFor(p);
    return `
      <a class="card" href="./post.html?id=${encodeURIComponent(p.id)}">
        <div class="card-media"><img loading="lazy" src="${escapeHTML(thumb)}" alt="${escapeHTML(p.title||'')}"
          onerror="this.onerror=null;this.src=window.GW_CONFIG.DEFAULT_THUMB"></div>
        <div class="card-body">
          <span class="card-cat">${escapeHTML(p.categoryName || p.category)}</span>
          <h3 class="card-title">${escapeHTML(p.title)}</h3>
          ${opts.withExcerpt === false ? '' : `<p class="card-excerpt">${escapeHTML(p.excerpt || '')}</p>`}
          ${opts.withMeta ? `<div class="card-meta"><span>${formatDate(p.publishedAt)}</span></div>` : ''}
        </div>
      </a>`;
  }

  window.GW = { getIndex, getPost, getCategories, getSearchIndex, thumbFor, formatDate,
                slugify, escapeHTML, sanitizeHTML, cardHTML, CONFIG: CFG };
})();
