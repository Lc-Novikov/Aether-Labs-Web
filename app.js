const SERVER = '/api'
let token = localStorage.getItem('token')
let username = localStorage.getItem('username')
function logout(){ localStorage.clear(); location.href='index.html' }

// Esta funcion es la vieja de la tienda, la dejo segura para que no rompa index.html nuevo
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
  car.innerHTML = items.length ? items.map(i=>`<div class="cart-item"><span>${i.nombre}</span><span>${i.plan} - $${i.plan==='semanal'?i.precio_semanal:i.plan==='mensual'?i.precio_mensual:i.precio_anual}</span></div>`).join('')+`<button onclick="abrirPagoYape('carrito')" class="btn-primary">Pagar con Yape</button>` : '<p class="muted">Tu carrito está vacío</p>'
}
let pagoActual = null
async function abrirPagoYape(tipo){
  if(!token) return location.href='login.html'
  let res = await fetch(SERVER+'/pago/yape/crear',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({tipo})})
  let d = await res.json(); if(!d.ok) return alert(d.msg)
  pagoActual = d.pago_id
  document.getElementById('yapeTotal').innerText = '$' + d.total
  document.getElementById('yapeTitular').innerText = d.titular
  document.getElementById('yapeMonto').innerText = 'S/ ' + (d.total * 3.75).toFixed(2) + ' aprox.'
  document.getElementById('yapeOperacion').value = ''
  document.getElementById('yapePaso1').classList.add('active')
  document.getElementById('yapePaso2').classList.remove('active')
  document.getElementById('yapePaso3').classList.remove('active')
  document.getElementById('modalYape').style.display='flex'
}
function abrirAppYape(){
  window.location.href = 'yape://'
  setTimeout(()=>{ window.open('https://www.yape.com.pe/','_blank') }, 800)
  document.getElementById('yapePaso1').classList.remove('active')
  document.getElementById('yapePaso2').classList.add('active')
}
function confirmarYapePaso2(){
  document.getElementById('yapePaso2').classList.remove('active')
  document.getElementById('yapePaso3').classList.add('active')
  document.getElementById('yapeOperacion').focus()
}
function cerrarYape(){ document.getElementById('modalYape').style.display='none' }
async function confirmarYape(){
  let op = document.getElementById('yapeOperacion').value
  if(!op || op.length < 4) return alert('Pon tu número de operación de Yape')
  let res = await fetch(SERVER+'/pago/yape/confirmar',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({pago_id: pagoActual, operacion: op})})
  let d = await res.json(); alert(d.msg); if(d.ok){ cerrarYape(); verCarrito() }
}
async function verKeys(){ let k = document.getElementById('keys'); if(!k) return; let res = await fetch(SERVER+'/mis-keys/'+username,{headers:{'Authorization':'Bearer '+token}}); let keys=await res.json(); k.innerHTML=keys.map(k=>`<div class="card key-card"><b>${k.api_id}</b><span>${k.plan}</span><code>${k.key}</code><small>Expira: ${k.expira}</small></div>`).join('')||'<p class="muted">Sin compras todavía</p>' }
async function like(api_id){ if(!token) return location.href='login.html'; await fetch(SERVER+'/like/'+api_id,{method:'POST',headers:{'Authorization':'Bearer '+token}}); cargar() }
async function irPremium(){ abrirPagoYape('premium') }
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