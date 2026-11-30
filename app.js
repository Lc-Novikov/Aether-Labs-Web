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
  el.innerHTML = apis.map((a,i)=>`
    <article class="api-card" style="animation-delay:${i*0.06}s">
      <div class="card-head"><span class="tag">${a.categoria}</span><span class="badge-small">${a.tipo==='oficial'?'Oficial':'Comunidad'}</span></div>
      <h3>${a.nombre}</h3><p class="desc">${a.descripcion}</p>
      <div class="author">Por <a href="perfil.html?u=${a.autor}">@${a.autor}</a> <span>· ${a.likes} me gusta</span></div>
      <div class="prices">
        <button onclick="addCarrito('${a.id}','semanal')">Semanal<span>$${a.precio_semanal}</span></button>
        <button onclick="addCarrito('${a.id}','mensual')" class="featured">Mensual<span>$${a.precio_mensual}</span></button>
        <button onclick="addCarrito('${a.id}','anual')">Anual<span>$${a.precio_anual}</span></button>
      </div>
      <div class="card-actions"><button onclick="like('${a.id}')" class="btn-ghost">Me gusta</button><button onclick="location.href='perfil.html?u=${a.autor}'" class="btn-ghost">Ver perfil</button></div>
    </article>`).join('') || '<div class="empty">No hay APIs en esta categoría</div>'
  if(token){
    document.getElementById('userInfo').innerText='Hola, @'+username
    document.getElementById('btnLogin').style.display='none'; document.getElementById('btnRegister').style.display='none'
    document.getElementById('btnPerfil').style.display='inline-flex'; document.getElementById('btnDev').style.display='inline-flex'; document.getElementById('btnLogout').style.display='inline-flex'
  }
}
async function addCarrito(api_id,plan){ if(!token) return location.href='login.html'; await fetch(SERVER+'/carrito/add',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({api_id,plan})}); alert('Añadido al carrito'); verCarrito() }
async function verCarrito(){ if(!token) return; let res = await fetch(SERVER+'/carrito',{headers:{'Authorization':'Bearer '+token}}); let items = await res.json(); document.getElementById('cartCount').innerText=items.length; document.getElementById('carrito').innerHTML = items.length ? items.map(i=>`<div class="cart-item"><span>${i.nombre}</span><span>${i.plan} - $${i.plan==='semanal'?i.precio_semanal:i.plan==='mensual'?i.precio_mensual:i.precio_anual}</span></div>`).join('')+`<button onclick="pagarCarrito()" class="btn-primary">Pagar todo</button>` : '<p class="muted">Tu carrito está vacío</p>' }
async function pagarCarrito(){ let res = await fetch(SERVER+'/carrito/pagar',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({pagado:true})}); let d=await res.json(); if(d.ok){ alert('Pago exitoso. Tus claves:\n'+d.keys.map(k=>`${k.api_id}: ${k.key}`).join('\n')); verCarrito(); verKeys() } else alert(d.msg) }
async function verKeys(){ let res = await fetch(SERVER+'/mis-keys/'+username,{headers:{'Authorization':'Bearer '+token}}); let keys=await res.json(); document.getElementById('keys').innerHTML=keys.map(k=>`<div class="card key-card"><b>${k.api_id}</b><span>${k.plan}</span><code>${k.key}</code><small>Expira: ${k.expira}</small></div>`).join('')||'<p class="muted">Sin compras todavía</p>' }
async function like(api_id){ if(!token) return location.href='login.html'; await fetch(SERVER+'/like/'+api_id,{method:'POST',headers:{'Authorization':'Bearer '+token}}); cargar() }
async function irPremium(){ if(!token) return location.href='login.html'; let res=await fetch(SERVER+'/premium/comprar',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({pagado:true})}); let d=await res.json(); if(d.ok){alert('Ya eres Desarrollador Premium'); location.href='dashboard-dev.html'} else alert(d.msg) }
if(document.getElementById('lista')){ cargar(); verCarrito() }
