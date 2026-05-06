const API = 'http://localhost:3000/api';

// ===================== NAVEGACIÓN =====================
function mostrarSeccion(id) {
  document.querySelectorAll('.seccion').forEach(s => s.classList.add('hidden'));
  document.querySelectorAll('#sidebar nav button').forEach(b => b.classList.remove('active'));
  document.getElementById(id).classList.remove('hidden');
  document.querySelector(`[data-seccion="${id}"]`).classList.add('active');

  if (id === 'sec-dashboard')   cargarDashboard();
  if (id === 'sec-inventario')  cargarInventario();
  if (id === 'sec-ventas')      cargarVentas();
  if (id === 'sec-nueva-venta') cargarProductosVenta();
  if (id === 'sec-alertas')     cargarAlertas();
}

document.querySelectorAll('[data-seccion]').forEach(btn => {
  btn.addEventListener('click', () => mostrarSeccion(btn.dataset.seccion));
});

// ===================== DASHBOARD =====================
async function cargarDashboard() {
  const data = await fetch(`${API}/dashboard`).then(r => r.json());
  document.getElementById('d-productos').textContent = data.totalProductos;
  document.getElementById('d-alertas').textContent   = data.alertasCount;
  document.getElementById('d-ventas').textContent    = data.totalVentas;
  document.getElementById('d-ingresos').textContent  = `S/${data.ingresoTotal}`;
  document.getElementById('alerta-badge').textContent = data.alertasCount;

  const ventas = await fetch(`${API}/ventas`).then(r => r.json());
  const tbody  = document.getElementById('dash-ventas-body');
  if (ventas.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#94a3b8;padding:20px">Sin ventas registradas</td></tr>';
    return;
  }
  tbody.innerHTML = ventas.slice(0, 6).map(v => `
    <tr>
      <td>${v.fecha}</td>
      <td>${v.cliente}</td>
      <td><strong>S/ ${v.total.toFixed(2)}</strong></td>
      <td><span class="badge met">${v.metodo}</span></td>
    </tr>
  `).join('');
}

// ===================== INVENTARIO =====================
let productoEditId = null;

async function cargarInventario() {
  const productos = await fetch(`${API}/productos`).then(r => r.json());
  const tbody = document.getElementById('inventario-body');
  if (productos.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#94a3b8;padding:20px">No hay productos</td></tr>';
    return;
  }
  tbody.innerHTML = productos.map(p => `
    <tr>
      <td style="color:#94a3b8">${p.id}</td>
      <td><strong>${p.nombre}</strong></td>
      <td>${p.categoria}</td>
      <td>S/ ${p.precio.toFixed(2)}</td>
      <td>
        ${p.stock}
        <span class="badge ${p.stock <= p.stockMinimo ? 'bajo' : 'ok'}" style="margin-left:6px">
          ${p.stock <= p.stockMinimo ? '⚠ Bajo' : 'OK'}
        </span>
      </td>
      <td>${p.stockMinimo}</td>
      <td style="display:flex;gap:6px;flex-wrap:wrap">
        <button class="btn btn-primary btn-sm" onclick="editarProducto(${p.id})">✏ Editar</button>
        <button class="btn btn-danger btn-sm"  onclick="eliminarProducto(${p.id})">✕</button>
      </td>
    </tr>
  `).join('');
}

function abrirFormProducto() {
  productoEditId = null;
  document.getElementById('inp-nombre').value    = '';
  document.getElementById('inp-categoria').value = '';
  document.getElementById('inp-precio').value    = '';
  document.getElementById('inp-stock').value     = '';
  document.getElementById('inp-stockmin').value  = '';
  document.getElementById('form-titulo').textContent = 'Agregar Producto';
  document.getElementById('form-section').classList.remove('hidden');
  document.getElementById('inp-nombre').focus();
}

async function editarProducto(id) {
  const productos = await fetch(`${API}/productos`).then(r => r.json());
  const p = productos.find(x => x.id === id);
  productoEditId = id;
  document.getElementById('inp-nombre').value    = p.nombre;
  document.getElementById('inp-categoria').value = p.categoria;
  document.getElementById('inp-precio').value    = p.precio;
  document.getElementById('inp-stock').value     = p.stock;
  document.getElementById('inp-stockmin').value  = p.stockMinimo;
  document.getElementById('form-titulo').textContent = 'Editar Producto';
  document.getElementById('form-section').classList.remove('hidden');
  document.getElementById('inp-nombre').focus();
}

async function guardarProducto() {
  const data = {
    nombre:      document.getElementById('inp-nombre').value.trim(),
    categoria:   document.getElementById('inp-categoria').value.trim() || 'General',
    precio:      parseFloat(document.getElementById('inp-precio').value),
    stock:       parseInt(document.getElementById('inp-stock').value),
    stockMinimo: parseInt(document.getElementById('inp-stockmin').value) || 10,
  };
  if (!data.nombre || isNaN(data.precio) || isNaN(data.stock)) {
    return alert('Por favor completa los campos obligatorios');
  }
  if (productoEditId) {
    await fetch(`${API}/productos/${productoEditId}`, {
      method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data)
    });
  } else {
    await fetch(`${API}/productos`, {
      method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data)
    });
  }
  document.getElementById('form-section').classList.add('hidden');
  cargarInventario();
  cargarDashboard();
}

async function eliminarProducto(id) {
  if (!confirm('¿Eliminar este producto?')) return;
  await fetch(`${API}/productos/${id}`, { method: 'DELETE' });
  cargarInventario();
  cargarDashboard();
}

// ===================== HISTORIAL VENTAS =====================
async function cargarVentas() {
  const ventas = await fetch(`${API}/ventas`).then(r => r.json());
  const tbody  = document.getElementById('ventas-body');
  if (ventas.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#94a3b8;padding:20px">Sin ventas aún</td></tr>';
    return;
  }
  tbody.innerHTML = ventas.map(v => `
    <tr>
      <td style="color:#94a3b8">${v.id}</td>
      <td>${v.fecha}</td>
      <td>${v.cliente}</td>
      <td style="max-width:220px;color:#64748b">${v.items.map(i => `${i.nombre} x${i.cantidad}`).join(', ')}</td>
      <td><strong>S/ ${v.total.toFixed(2)}</strong></td>
      <td><span class="badge met">${v.metodo}</span></td>
    </tr>
  `).join('');
}

// ===================== NUEVA VENTA =====================
let carrito = [];
let productosDisponibles = [];

async function cargarProductosVenta() {
  productosDisponibles = await fetch(`${API}/productos`).then(r => r.json());
  const sel = document.getElementById('sel-producto');
  sel.innerHTML = '<option value="">-- Seleccionar producto --</option>' +
    productosDisponibles.map(p =>
      `<option value="${p.id}">${p.nombre} — S/${p.precio.toFixed(2)} (Stock: ${p.stock})</option>`
    ).join('');
  carrito = [];
  renderCarrito();
}

function agregarAlCarrito() {
  const selId    = parseInt(document.getElementById('sel-producto').value);
  const cantidad = parseInt(document.getElementById('inp-cantidad').value);
  if (!selId || isNaN(cantidad) || cantidad < 1) return alert('Selecciona un producto y una cantidad válida');

  const prod = productosDisponibles.find(p => p.id === selId);
  if (!prod) return;
  if (cantidad > prod.stock) return alert(`Stock disponible: ${prod.stock} unidades`);

  const existente = carrito.find(c => c.productoId === selId);
  if (existente) {
    existente.cantidad += cantidad;
  } else {
    carrito.push({ productoId: selId, nombre: prod.nombre, precio: prod.precio, cantidad });
  }
  document.getElementById('inp-cantidad').value = 1;
  renderCarrito();
}

function renderCarrito() {
  const lista = document.getElementById('carrito-lista');
  if (carrito.length === 0) {
    lista.innerHTML = `<li class="carrito-empty"><span class="empty-icon">🛒</span>Agrega productos al carrito</li>`;
    document.querySelector('.total-num').textContent = 'S/ 0.00';
    return;
  }
  lista.innerHTML = carrito.map((c, i) => `
    <li>
      <span class="item-nombre">${c.nombre} <span style="color:#94a3b8">×${c.cantidad}</span></span>
      <span class="item-right">
        <span class="item-precio">S/ ${(c.precio * c.cantidad).toFixed(2)}</span>
        <button class="btn-remove" onclick="quitarCarrito(${i})">✕</button>
      </span>
    </li>
  `).join('');
  const total = carrito.reduce((s, c) => s + c.precio * c.cantidad, 0);
  document.querySelector('.total-num').textContent = `S/ ${total.toFixed(2)}`;
}

function quitarCarrito(i) {
  carrito.splice(i, 1);
  renderCarrito();
}

async function registrarVenta() {
  if (carrito.length === 0) return alert('El carrito está vacío');
  const cliente = document.getElementById('inp-cliente').value.trim() || 'Cliente General';
  const metodo  = document.getElementById('sel-metodo').value;

  const res = await fetch(`${API}/ventas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cliente, metodo, items: carrito })
  });

  if (!res.ok) {
    const err = await res.json();
    return alert('Error: ' + err.error);
  }

  alert('✅ Venta registrada correctamente');
  document.getElementById('inp-cliente').value = '';
  cargarProductosVenta();
  cargarDashboard();
}

// ===================== ALERTAS =====================
async function cargarAlertas() {
  const alertas = await fetch(`${API}/alertas`).then(r => r.json());
  const contenedor = document.getElementById('alertas-contenido');
  if (alertas.length === 0) {
    contenedor.innerHTML = `
      <div class="success-msg">✅ Todos los productos tienen stock suficiente. No se requiere reposición.</div>`;
    return;
  }
  contenedor.innerHTML = `<p style="margin-bottom:16px;color:#64748b;font-size:0.875rem">
    Se encontraron <strong>${alertas.length}</strong> producto(s) con stock bajo:
  </p>` +
  alertas.map(p => `
    <div class="alert-box">
      <span class="alert-icon">⚠️</span>
      <div>
        <strong>${p.nombre}</strong>
        <small>Stock actual: ${p.stock} unidades — Mínimo requerido: ${p.stockMinimo} — Reponer: ${p.stockMinimo - p.stock + 10} unidades</small>
      </div>
    </div>
  `).join('');
}

// ===================== INICIO =====================
mostrarSeccion('sec-dashboard');
