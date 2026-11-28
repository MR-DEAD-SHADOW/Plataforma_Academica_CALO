const ICONS = {
  book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20v-3"/><path d="M8 7h8M8 11h6"/></svg>',
  sim:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/><path d="m10 8 4 2-4 2z" fill="currentColor"/></svg>',
  atom:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="1.6" fill="currentColor"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/></svg>',
  magnet:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 3v9a6 6 0 0 0 12 0V3"/><path d="M6 7h4M14 7h4"/><path d="M10 3v9a2 2 0 0 0 4 0V3"/></svg>',
  notes:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/></svg>',
  sigma:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 5H6l6 7-6 7h12"/></svg>',
  flask:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 3h6M10 3v6l-5.5 9.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7.5 15h9"/></svg>'
};
const CATS = [
  {id:'temario', name:'Temario', ico:'book', c:'g', desc:'Temario de Electricidad y Magnetismo: unidades, contenidos y orden del curso. Disponible para ver y descargar.', tags:['programa','descargable']},
  {id:'presentaciones', name:'Presentaciones de Electromagnetismo', ico:'magnet', c:'b', desc:'Presentaciones de clase sobre electrostática, capacitores, dieléctricos y ley de Ohm. Solo para consulta en línea.', tags:['solo consulta','Coulomb','capacitores']},
  {id:'practicas', name:'Prácticas de laboratorio', ico:'flask', c:'g', desc:'Las 7 prácticas de Electricidad y Magnetismo, listas para descargar e imprimir para el laboratorio.', tags:['descargables','PDF','laboratorio']},
  {id:'ejercicios-propuestos', name:'Ejercicios propuestos', ico:'check', c:'t', desc:'Problemas propuestos y resueltos de Electromagnetismo: electrostática, corriente, magnetostática e inducción.', tags:['problemas','soluciones']},
  {id:'ejercicios-resueltos', name:'Ejercicios resueltos', ico:'sigma', c:'g', desc:'Ejercicios resueltos paso a paso de electrostática: ley de Coulomb, campo eléctrico y potencial eléctrico.', tags:['Coulomb','paso a paso']},
  {id:'simuladores', name:'Simuladores', ico:'sim', c:'b', desc:'Simuladores interactivos en línea para experimentar con la ley de Ohm, Kirchhoff, campos, inducción y más.', tags:['interactivo','PhET'], link:'#simuladores', cta:'Ver simuladores'}
];
const docs = [];

function kindOf(path){
  const ext = path.split('.').pop().toLowerCase();
  if(ext==='pdf') return 'pdf';
  if(['png','jpg','jpeg','gif','webp','svg'].includes(ext)) return 'img';
  if(['txt','md'].includes(ext)) return 'txt';
  return null;
}
async function loadManifest(){
  // La lista vive en documentos/documentos.js (window.DOCUMENTOS) para que funcione
  // tanto en GitHub Pages como al abrir index.html con doble clic.
  const lista = Array.isArray(window.DOCUMENTOS) ? window.DOCUMENTOS : [];
  if(!lista.length){
    $('#view').innerHTML = '<p class="status">No se encontró la lista de documentos. Revisa que exista el archivo documentos/documentos.js junto a index.html.</p>';
  }
  lista.forEach((d,i) => {
    const kind = kindOf(d.archivo||'');
    if(!kind) return;
    docs.push({id:'m'+i, name:d.titulo||d.archivo, cats:d.categorias||[], kind, url:encodeURI(d.archivo), meta:d.descripcion||'', label:(d.tipo||kind).toUpperCase(), descargable:d.descargable===true});
  });
}
let curCat = 'electromagnetismo', curDoc = null, pdf = null, page = 1, scale = 1, fitMode = true, textOrImg = null;

const $ = s => document.querySelector(s);
const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const countFor = id => docs.filter(d => d.cats.includes(id)).length;

function renderCards(){
  $('#cards').innerHTML = CATS.map(c => `
    <article class="card">
      <div class="ico ${c.c}">${ICONS[c.ico]}</div>
      <h3>${c.name}</h3>
      <p>${c.desc}</p>
      <div class="chips">${c.tags.map((t,i)=>`<span class="chip ${i%2?'g':''}">${t}</span>`).join('')}</div>
      <span class="count" data-count="${c.id}"></span>
      ${c.link ? `<a class="open" href="${c.link}">${c.cta} <span>→</span></a>` : `<button class="open" data-cat="${c.id}">Abrir visor <span>→</span></button>`}
    </article>`).join('');
  $('#cat').innerHTML = '<option value="all">Todas</option>' + CATS.filter(c=>!c.link).map(c=>`<option value="${c.id}">${c.name}</option>`).join('');
  updateCounts();
}
function updateCounts(){
  document.querySelectorAll('[data-count]').forEach(el => {
    if(el.dataset.count==='simuladores'){ const n=(window.SIMULADORES||[]).length; el.textContent = `${n} simuladores`; return; }
    const n = countFor(el.dataset.count);
    el.textContent = n ? `${n} documento${n>1?'s':''} disponible${n>1?'s':''}` : 'Próximamente';
  });
}
function renderList(){
  const q = $('#q').value.trim().toLowerCase();
  const list = docs.filter(d => (curCat==='all' || d.cats.includes(curCat)) && d.name.toLowerCase().includes(q));
  $('#docs').innerHTML = list.length ? list.map(d => `
    <li><button data-doc="${d.id}" aria-current="${curDoc===d.id}"><span class="ext">${d.label||d.kind}</span>
    <span><span class="t">${esc(d.name)}</span><span class="m">${esc(d.meta)}${d.descargable?' · <b class="dlok">Descargable</b>':''}</span></span></button></li>`).join('')
    : `<li class="empty">No hay documentos que coincidan. Prueba con otra categoría o con otro nombre.</li>`;
}
function setCat(id){ curCat = id; $('#cat').value = id; renderList(); }

async function openDoc(id){
  const d = docs.find(x => x.id===id); if(!d) return;
  curDoc = id; renderList(); $('#docName').textContent = d.name;
  const dl = $('#dl'); dl.hidden = !d.descargable;
  if(d.descargable){ dl.href = d.url; dl.setAttribute('download', d.url.split('/').pop()); } else { dl.removeAttribute('href'); }
  const view = $('#view'); pdf = null; textOrImg = null; fitMode = true;
  view.innerHTML = '<p class="status">Cargando…</p>';
  try{
    if(d.kind==='pdf'){
      if(window.pdfjsLib && location.protocol !== 'file:'){
        pdf = await pdfjsLib.getDocument({url:d.url}).promise;
        page = 1; $('#pageCount').textContent = pdf.numPages; await renderPage();
      } else {
        // Abierto desde la computadora (file://) o sin internet: usa el visor del navegador
        textOrImg = 'frame'; view.innerHTML = '';
        const fr = document.createElement('iframe');
        fr.src = d.url + (d.descargable ? '' : '#toolbar=0&navpanes=0'); fr.title = d.name; fr.className = 'pdf-frame';
        view.appendChild(fr); setNav(1,1); $('#pageCount').textContent='–'; $('#zoomLbl').textContent='';
      }
    } else if(d.kind==='img'){
      textOrImg = 'img'; view.innerHTML = ''; const img = new Image(); img.src = d.url; img.alt = d.name; view.appendChild(img); setNav(1,1); $('#zoomLbl').textContent='100%';
    } else {
      if(d.text==null){ const r = await fetch(d.url); if(!r.ok) throw new Error('Archivo no encontrado: '+d.url); d.text = await r.text(); }
      textOrImg = 'txt'; view.innerHTML = ''; const pre = document.createElement('pre'); pre.textContent = d.text; view.appendChild(pre); setNav(1,1); $('#zoomLbl').textContent='100%';
    }
  }catch(e){ view.innerHTML = `<p class="status">No se pudo abrir el archivo. ${esc(e.message||'')}</p>`; }
}
function setNav(p,n){ $('#pageIn').value=p; $('#pageCount').textContent=n; $('#prev').disabled=p<=1; $('#next').disabled=p>=n; }

let renderToken = 0;
async function renderPage(){
  if(!pdf) return;
  const tok = ++renderToken;
  const pg = await pdf.getPage(page);
  const view = $('#view');
  const base = pg.getViewport({scale:1});
  if(fitMode){
    const availW = view.clientWidth - 40;
    if(isFull()){ const availH = view.clientHeight - 40; scale = Math.max(.3, Math.min(4, availW / base.width, availH / base.height)); }
    else scale = Math.max(.4, Math.min(2.5, availW / base.width));
  }
  const vp = pg.getViewport({scale});
  const dpr = window.devicePixelRatio || 1;
  const cv = document.createElement('canvas');
  cv.width = Math.floor(vp.width*dpr); cv.height = Math.floor(vp.height*dpr);
  cv.style.width = Math.floor(vp.width)+'px'; cv.style.height = Math.floor(vp.height)+'px';
  await pg.render({canvasContext: cv.getContext('2d'), viewport: vp, transform: dpr!==1?[dpr,0,0,dpr,0,0]:null}).promise;
  if(tok!==renderToken) return;
  view.innerHTML = ''; view.appendChild(cv); view.scrollTop = 0;
  $('#zoomLbl').textContent = Math.round(scale*100)+'%';
  setNav(page, pdf.numPages);
}
function go(p){ if(!pdf) return; page = Math.min(pdf.numPages, Math.max(1,p)); renderPage(); }
function zoom(f){ if(!pdf) return; fitMode=false; scale = Math.min(4, Math.max(.3, scale*f)); renderPage(); }

renderCards(); setCat('all');
loadManifest().then(() => { updateCounts(); renderList(); const first = docs[0]; if(first) openDoc(first.id); });
$('#cards').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if(!b) return;
  setCat(b.dataset.cat); document.getElementById('visor').scrollIntoView({behavior:'smooth'});
  const first = docs.find(d=>d.cats.includes(b.dataset.cat)); if(first) openDoc(first.id); });
$('#cat').addEventListener('change', e => setCat(e.target.value));
$('#q').addEventListener('input', renderList);
$('#docs').addEventListener('click', e => { const b = e.target.closest('[data-doc]'); if(b) openDoc(b.dataset.doc); });
$('#prev').onclick = () => go(page-1); $('#next').onclick = () => go(page+1);
$('#pageIn').addEventListener('change', e => go(parseInt(e.target.value,10)||1));
$('#zin').onclick = () => zoom(1.2); $('#zout').onclick = () => zoom(1/1.2);
$('#fit').onclick = () => { if(pdf){ fitMode=true; renderPage(); } };

// Pantalla completa (presentaciones y PDF)
const stageEl = document.querySelector('.stage');
function isFull(){ return document.fullscreenElement === stageEl || stageEl.classList.contains('full'); }
function afterFull(){
  const on = isFull();
  $('#full').textContent = on ? 'Salir' : 'Pantalla completa';
  $('#full').setAttribute('aria-pressed', on);
  document.body.classList.toggle('no-scroll', stageEl.classList.contains('full'));
  if(pdf){ fitMode = true; setTimeout(renderPage, 60); }
}
$('#full').onclick = async () => {
  if(isFull()){
    if(document.fullscreenElement) { try{ await document.exitFullscreen(); }catch(e){} }
    stageEl.classList.remove('full'); afterFull(); return;
  }
  try{
    if(stageEl.requestFullscreen) await stageEl.requestFullscreen();
    else throw new Error('sin soporte');
  }catch(e){ stageEl.classList.add('full'); }   // respaldo: ocupa toda la ventana
  afterFull();
};
document.addEventListener('fullscreenchange', afterFull);
document.addEventListener('keydown', e => {
  if(!isFull()) return;
  if(e.key === 'Escape' && stageEl.classList.contains('full')){ stageEl.classList.remove('full'); afterFull(); }
  if(['ArrowRight','PageDown',' '].includes(e.key)){ e.preventDefault(); go(page+1); }
  if(['ArrowLeft','PageUp'].includes(e.key)){ e.preventDefault(); go(page-1); }
});
let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if(pdf && fitMode) renderPage(); }, 200); });

// Solo consulta: sin descarga, impresión, guardado ni menú contextual
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('dragstart', e => { if(e.target.closest && e.target.closest('#view')) e.preventDefault(); });
document.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if((e.ctrlKey || e.metaKey) && ['s','p','u'].includes(k)) e.preventDefault();
});

// Simuladores: tarjetas con enlace que abre en una pestaña nueva
function renderSims(){
  const list = Array.isArray(window.SIMULADORES) ? window.SIMULADORES : [];
  const box = document.getElementById('sims'); if(!box) return;
  const groups = [];
  list.forEach(s => { let g = groups.find(x => x.tema === s.tema); if(!g){ g = {tema:s.tema, items:[]}; groups.push(g); } g.items.push(s); });
  box.innerHTML = groups.map(g => `
    <div class="sim-group"><h3>${esc(g.tema||'')}</h3>
    <div class="sim-grid">${g.items.map(s => {
      let host = ''; try{ host = new URL(s.url).hostname.replace(/^www\./,''); }catch(e){}
      const safe = /^https:\/\//.test(s.url) ? s.url : '#';
      return `<article class="sim"><div><h4>${esc(s.nombre)}</h4><span class="host">${esc(host)}</span></div>
        <a class="btn-sim" href="${esc(safe)}" target="_blank" rel="noopener noreferrer">Abrir simulador <span aria-hidden="true">↗</span></a></article>`;
    }).join('')}</div></div>`).join('');
}
renderSims(); updateCounts();
