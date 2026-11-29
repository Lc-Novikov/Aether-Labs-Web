const SERVER = 'http://64.20.54.50:25543'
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
    <div class="card api-card" style="animation-delay:${i*0.08}s">
      <div class="card-top"><span class="pill">${a.categoria}</span><span>${a.tipo==='oficial'?'✅ Oficial':'👨‍💻 Dev'}</span></div>
      <h3>${a.nombre}</h3><p class="muted">${a.descripcion}</p>
      <small>Por: <a href="perfil.html?u=${a.autor}">@${a.autor}</a> | ❤️ ${a.likes}</small>
      <div class="price-row">
        <button onclick="addCarrito('${a.id}','semanal')">Semanal<br><b>$${a.precio_semanal}</b></button>
        <button onclick="addCarrito('${a.id}','mensual')">Mensual<br><b>$${a.precio_mensual}</b></button>
        <button onclick="addCarrito('${a.id}','anual')">Anual<br><b>$${a.precio_anual}</b></button>
      </div>
      <div class="row"><button onclick="like('${a.id}')" class="btn-ghost">❤️ Like</button><button onclick="location.href='perfil.html?u=${a.autor}'" class="btn-ghost">Ver perfil</button></div>
    </div>`).join('') || '<p>No hay APIs en esta categoría</p>'
  if(token){
    document.getElementById('userInfo').innerText='Hola @'+username+'  '
    document.getElementById('btnLogin').style.display='none'; document.getElementById('btnRegister').style.display='none'
    document.getElementById('btnPerfil').style.display='inline-block'; document.getElementById('btnDev').style.display='inline-block'; document.getElementById('btnLogout').style.display='inline-block'
  }
}
async function addCarrito(api_id,plan){ if(!token) return location.href='login.html'; await fetch(SERVER+'/carrito/add',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({api_id,plan})}); alert('Añadido al carrito'); verCarrito() }
async function verCarrito(){ if(!token) return; let res = await fetch(SERVER+'/carrito',{headers:{'Authorization':'Bearer '+token}}); let items = await res.json(); document.getElementById('cartCount').innerText=items.length; document.getElementById('carrito').innerHTML = items.length ? items.map(i=>`<p>${i.nombre} - ${i.plan} - $${i.plan==='semanal'?i.precio_semanal:i.plan==='mensual'?i.precio_mensual:i.precio_anual}</p>`).join('')+`<button onclick="pagarCarrito()" class="btn-primary">Pagar todo</button>` : '<p>Vacío</p>' }
async function pagarCarrito(){ let res = await fetch(SERVER+'/carrito/pagar',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({pagado:true})}); let d=await res.json(); if(d.ok){ alert('¡Pagado! Tus Keys:\n'+d.keys.map(k=>`${k.api_id}: ${k.key}`).join('\n')); verCarrito(); verKeys() } else alert(d.msg) }
async function verKeys(){ let res = await fetch(SERVER+'/mis-keys/'+username,{headers:{'Authorization':'Bearer '+token}}); let keys=await res.json(); document.getElementById('keys').innerHTML=keys.map(k=>`<div class="card"><b>${k.api_id}</b> - ${k.plan} - <code>${k.key}</code> - Expira: ${k.expira}</div>`).join('')||'<p>Sin compras</p>' }
async function like(api_id){ if(!token) return location.href='login.html'; await fetch(SERVER+'/like/'+api_id,{method:'POST',headers:{'Authorization':'Bearer '+token}}); cargar() }
async function irPremium(){ if(!token) return location.href='login.html'; let res=await fetch(SERVER+'/premium/comprar',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({pagado:true})}); let d=await res.json(); if(d.ok){alert('Ya eres Dev Premium'); location.href='dashboard-dev.html'} else alert(d.msg) }
if(document.getElementById('lista')){ cargar(); verCarrito() }