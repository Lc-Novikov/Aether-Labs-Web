const SERVER = '/api'
let token = localStorage.getItem('token')
let username = localStorage.getItem('username')
function logout(){ localStorage.clear(); location.href='index.html' }

async function cargar(){
  let cat = document.getElementById('categoria')?.value || ''
  let buscar = document.getElementById('buscar')?.value || ''
  let res = await fetch(`${SERVER}/apis?categoria=${encodeURIComponent(cat)}&buscar=${encodeURIComponent(buscar)}`)
  let apis = await res.json()
  let el = document.getElementById('lista'); if(!el) return
  el.innerHTML = apis.map((a,i)=>{
    let esOficial = a.tipo==='oficial'
    return `
    <article class="api-card" style="animation-delay:${i*0.06}s">
      <div class="card-head"><span class="tag">${a.categoria}</span><span class="badge-small">${esOficial?'Oficial':'Comunidad'}</span></div>
      <h3>${a.nombre}</h3><p class="desc">${a.descripcion}</p>
      <div class="author">${esOficial ? 'Por <b>Aether Labs</b>' : `Por <a href="perfil.html?u=${a.autor}">@${a.autor}</a>`} <span>· ${a.likes} me gusta</span></div>
      <div class="prices">
        <button onclick="addCarrito('${a.id}','semanal')">Semanal<span>$${a.precio_semanal}</span></button>
        <button onclick="addCarrito('${a.id}','mensual')" class="featured">Mensual<span>$${a.precio_mensual}</span></button>
        <button onclick="addCarrito('${a.id}','anual')">Anual<span>$${a.precio_anual}</span></button>
      </div>
      <div class="card-actions">
        <button onclick="like('${a.id}')" class="btn-ghost">Me gusta</button>
        ${esOficial ? '' : `<button onclick="location.href='perfil.html?u=${a.autor}'" class="btn-ghost">Ver perfil</button>`}
      </div>
    </article>`}).join('') || '<div class="empty">No hay APIs en esta categoría</div>'
  let ui = document.getElementById('userInfo'); if(ui && token) ui.innerText='Hola, @'+username
  let bL = document.getElementById('btnLogin'); if(bL && token) bL.style.display='none'
  let bR = document.getElementById('btnRegister'); if(bR && token) bR.style.display='none'
  let bP = document.getElementById('btnPerfil'); if(bP && token) bP.style.display='inline-flex'
  let bD = document.getElementById('btnDev'); if(bD && token) bD.style.display='inline-flex'
  let bO = document.getElementById('btnLogout'); if(bO && token) bO.style.display='inline-flex'
}
async function addCarrito(api_id,plan){ if(!token) return location.href='login.html'; await fetch(SERVER+'/carrito/add',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({api_id,plan})}); alert('Añadido al carrito'); verCarrito() }
async function verCarrito(){
  if(!token) return
  let cc = document.getElementById('cartCount'); let car = document.getElementById('carrito')
  if(!cc || !car) return
  let res = await fetch(SERVER+'/carrito',{headers:{'Authorization':'Bearer '+token}}); let items = await res.json()
  cc.innerText=items.length
  car.innerHTML = items.length ? items.map(i=>`<div class="cart-item"><span>${i.nombre}</span><span>${i.plan} - $${i.plan==='semanal'?i.precio_semanal:i.plan==='mensual'?i.precio_mensual:i.precio_anual}</span></div>`).join('') : '<p class="muted">Tu carrito está vacío</p>'
}
// ===== MIS KEYS - YA CON ENDPOINT Y CODIGO PARA BOT =====
async function verKeys(){
  let k = document.getElementById('misKeys');
  if(!k) return;
  if(!token || !username){ k.innerHTML = '<p class="muted">Inicia sesión para ver tus Keys.</p>'; return; }
  k.innerHTML = '<p class="muted">Cargando tus Keys...</p>';
  try{
    let res = await fetch(SERVER+'/mis-keys',{headers:{'Authorization':'Bearer '+token}});
    let keys = await res.json();
    if(!keys || !keys.length){ k.innerHTML = '<p class="muted">Sin compras todavía. Compra una API con créditos y aquí aparecerá tu API Key al instante.</p>'; return; }
    let baseURL = window.location.origin + '/api';
    k.innerHTML = keys.map(item=>`
      <div class="card key-card" style="margin-bottom:12px;text-align:left;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><b>${item.nombre || item.api_id}</b><span style="background:#DCFCE7;color:#166534;padding:5px 10px;border-radius:100px;font-size:12px;font-weight:700">✅ Activa - ${item.plan}</span></div>
        <p class="muted" style="font-size:12px;">Expira: ${item.expira}</p>
        <label style="font-size:12px;font-weight:700;">1. Tu Key:</label>
        <code style="word-break:break-all;background:#0F172A;color:#fff;padding:10px;border-radius:8px;display:block;margin:6px 0">${item.key}</code>
        <button onclick="navigator.clipboard.writeText('${item.key}');alert('Key copiada ✅')" class="btn-primary" style="padding:9px 14px;font-size:13px">📋 Copiar Key</button>
        <label style="font-size:12px;font-weight:700;display:block;margin-top:14px;">2. Tu Endpoint para tu bot:</label>
        <code style="word-break:break-all;background:#1A1430;color:#C4B5FD;padding:10px;border-radius:8px;display:block;margin:6px 0">${baseURL}/usar/${item.id}?q=Olakausa</code>
        <button onclick="navigator.clipboard.writeText('${baseURL}/usar/${item.id}?q=Olakausa');alert('Endpoint copiado ✅')" class="btn-ghost" style="padding:9px 14px;font-size:13px">📋 Copiar Endpoint</button>
        <label style="font-size:12px;font-weight:700;display:block;margin-top:14px;">3. Código listo para tu bot de WhatsApp:</label>
        <pre id="code-${item.id}" style="background:#0F172A;color:#fff;padding:10px;border-radius:8px;white-space:pre-wrap;font-size:12px;overflow:auto;">// Comando !spotify en tu bot
let q = 'Olakausa'
let res = await fetch('${baseURL}/usar/${item.id}?q=' + encodeURIComponent(q), {
  headers: { 'x-api-key': '${item.key}' }
})
let data = await res.json()
let cancion = data.resultado.primero
// cancion.titulo, cancion.artista, cancion.portada, cancion.preview_30s</pre>
        <button onclick="copiarCodigoBot('${item.id}')" class="btn-primary" style="padding:9px 14px;font-size:13px;margin-top:6px;">📋 Copiar código completo para tu bot</button>
        <button onclick="probarKey('${item.id}','${item.key}')" class="btn-ghost" style="padding:9px 14px;font-size:13px">▶ Probar API</button>
      </div>`).join('');
  }catch(e){ k.innerHTML = '<p style="color:red">No se pudo conectar con el servidor.</p>'; }
}
function copiarCodigoBot(id){
  let txt = document.getElementById('code-'+id).innerText;
  navigator.clipboard.writeText(txt).then(()=>alert('Código copiado ✅ Pégalo en tu bot'));
}
async function probarKey(api_id, key){
  try{
    let res = await fetch(SERVER + '/usar/' + api_id + '?q=Olakausa', { headers: { 'x-api-key': key } });
    let data = await res.json();
    alert('Respuesta de la API:\n' + JSON.stringify(data, null, 2));
  }catch(e){ alert('Error al probar: ' + e.message) }
}
async function like(api_id){ if(!token) return location.href='login.html'; await fetch(SERVER+'/like/'+api_id,{method:'POST',headers:{'Authorization':'Bearer '+token}}); cargar() }
if(document.getElementById('lista')){ cargar(); verCarrito() }
async function cargarAnuncios(){
  let el = document.getElementById('anuncios'); if(!el) return
  let res = await fetch(SERVER+'/anuncios'); let anuncios = await res.json()
  if(!anuncios.length){ el.innerHTML = '<div class="card" style="grid-column:1/-1"><p class="muted">Aún no hay anuncios. Síguenos para no perderte las novedades.</p></div>'; return }
  el.innerHTML = anuncios.map(a=>{
    let color = a.tipo==='oferta' ? '#FFB800' : a.tipo==='nueva_api' ? '#2EEA8A' : a.tipo==='actualizacion' ? '#00B8FF' : '#7DB4FF'
    return `<article class="card api-card">
      <div class="card-head"><span class="tag" style="background:${color}22;color:${color};border-color:${color}55">${a.tipo.replace('_',' ')}</span><span class="badge-small">${new Date(a.creado).toLocaleDateString('es-ES',{day:'numeric',month:'long'})}</span></div>
      <div style="display:flex;gap:10px;align-items:center;margin-bottom:10px"><div class="brand-mark" style="width:32px;height:32px;font-size:14px">A</div><div><b>Aether Labs</b> <span style="color:#2EEA8A;font-size:12px">✓ Verificado</span><br><small class="muted">@AetherLabs · Cuenta oficial</small></div></div>
      <h3>${a.titulo}</h3><p class="desc">${a.mensaje}</p>
      <div class="card-actions"><button onclick="likeAnuncio(${a.id})" class="btn-ghost">Me gusta · ${a.likes}</button><button onclick="location.href='perfil.html?u=AetherLabs'" class="btn-ghost">Ver perfil oficial</button></div>
    </article>`
  }).join('')
}
async function likeAnuncio(id){
  if(!token) return location.href='login.html'
  await fetch(SERVER+'/anuncios/like/'+id,{method:'POST',headers:{'Authorization':'Bearer '+token}})
  cargarAnuncios()
}
async function publicarAnuncio(){
  let res = await fetch(SERVER+'/anuncios/publicar',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({titulo:document.getElementById('anuncioTitulo').value,mensaje:document.getElementById('anuncioMensaje').value,tipo:document.getElementById('anuncioTipo').value})})
  let d = await res.json(); if(d.ok){ alert('Anuncio publicado'); document.getElementById('anuncioTitulo').value=''; document.getElementById('anuncioMensaje').value=''; cargarAnuncios() } else alert(d.msg)
}
async function verificarAdmin(){
  if(!token) return
  let res = await fetch(SERVER+'/perfil/'+username); let u = await res.json()
  if(u.rol==='admin' || username.toLowerCase()==='aetherlabs'){
    let box = document.getElementById('publicarAnuncioBox'); if(box) box.style.display='block'
  }
}
if(document.getElementById('anuncios')){ cargarAnuncios(); verificarAdmin() }