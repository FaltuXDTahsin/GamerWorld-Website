// Search page: client-side search over search-index.json (published posts).
(async function(){
  const input = document.getElementById('search-input');
  const host = document.getElementById('search-results');
  const form = document.getElementById('search-form');
  const status = document.getElementById('search-status');

  let searchIndex = [];
  try{
    const data = await GW.getSearchIndex();
    searchIndex = data.entries || [];
    if(status) status.textContent = searchIndex.length + ' articles indexed.';
  }catch(e){
    console.error(e);
    if(status) status.textContent = 'Search index could not be loaded.';
  }

  const params = new URLSearchParams(location.search);
  const q = params.get('q') || '';
  input.value = q;
  run(q);

  form.addEventListener('submit', e=>{
    e.preventDefault();
    const v = input.value.trim();
    history.replaceState(null,'', './search.html?q=' + encodeURIComponent(v));
    run(v);
  });

  let debounce = null;
  input.addEventListener('input', e=>{
    clearTimeout(debounce);
    debounce = setTimeout(()=> run(e.target.value), 180);
  });

  function run(query){
    query = (query||'').trim();
    if(!query){ host.innerHTML = '<div class="empty">Type something to search…</div>'; return; }
    const tagMatch = query.startsWith('#') ? query.slice(1).toLowerCase() : null;
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    const results = searchIndex.filter(entry => {
      if(tagMatch){
        return (entry.tags||[]).some(t=>t.toLowerCase().includes(tagMatch));
      }
      const hay = ((entry.title||'')+' '+(entry.excerpt||'')+' '+(entry.category||'')+' '+(entry.categoryName||'')+' '+
        (entry.tags||[]).join(' ')+' '+(entry.text||'')).toLowerCase();
      return terms.every(t => hay.includes(t));
    }).sort((a,b)=> new Date(b.publishedAt||0) - new Date(a.publishedAt||0));

    if(!results.length){ host.innerHTML = '<div class="empty">No results for “'+GW.escapeHTML(query)+'”.</div>'; return; }
    host.innerHTML = results.map(p => GW.cardHTML(p, { withMeta: true })).join('');
  }
})();
