
// Configuración de API - usa rutas relativas para funcionar en cualquier entorno
const API = window.location.origin;

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// Manejo de tabs
function setActive(tab) {
  $$('.tab').forEach(s => s.classList.remove('active'));
  $(`#${tab}`).classList.add('active');
  
  $$('nav button').forEach(btn => btn.classList.remove('active'));
  $$(`nav button[data-tab="${tab}"]`).forEach(btn => btn.classList.add('active'));
}

$$('nav button').forEach(btn => {
  btn.addEventListener('click', () => setActive(btn.dataset.tab));
});

// Fetch helper
async function fetchJSON(url, options) {
  const res = await fetch(url, { 
    headers: { 'Content-Type': 'application/json' }, 
    ...options 
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return res.json();
}

// ========== PRODUCTOS ==========
async function cargarProductos() {
  try {
    const productos = await fetchJSON(`${API}/api/productos`);
    const tbody = $('#tabla-productos');
    tbody.innerHTML = '';
    
    if (productos.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#9ca3af;">No hay productos</td></tr>';
      return;
    }
    
    productos.forEach(p => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${p.id}</td>
        <td><strong>${p.nombre}</strong></td>
        <td>${p.descripcion || '-'}</td>
        <td>$${Number(p.precio_compra).toFixed(2)}</td>
        <td>$${Number(p.precio_venta).toFixed(2)}</td>
        <td>${Number(p.stock_kg).toFixed(2)} kg</td>
        <td class="actions">
          <button data-action="add" data-id="${p.id}">+5kg</button>
          <button class="danger" data-action="del" data-id="${p.id}">Eliminar</button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    // Rellenar select de ventas
    const sel = $('#v-producto');
    sel.innerHTML = '<option value="" disabled selected>Selecciona un producto</option>';
    productos.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.nombre} (stock: ${Number(p.stock_kg).toFixed(2)} kg)`;
      sel.appendChild(opt);
    });
  } catch (err) {
    console.error(err);
    alert('Error al cargar productos: ' + err.message);
  }
}

$('#form-producto').addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = {
    nombre: $('#p-nombre').value.trim(),
    descripcion: $('#p-desc').value.trim(),
    precio_compra: Number($('#p-precio-compra').value),
    precio_venta: Number($('#p-precio-venta').value),
    stock_kg: Number($('#p-stock').value || 0)
  };
  
  if (!body.nombre || isNaN(body.precio_compra) || isNaN(body.precio_venta)) {
    alert('Completa nombre, precio de compra y precio de venta');
    return;
  }
  
  try {
    await fetchJSON(`${API}/api/productos`, { 
      method: 'POST', 
      body: JSON.stringify(body) 
    });
    e.target.reset();
    await cargarProductos();
    await cargarDashboard();
    alert('✅ Producto creado exitosamente');
  } catch (err) {
    alert('❌ Error: ' + err.message);
  }
});

$('#tabla-productos').addEventListener('click', async (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  
  const id = btn.dataset.id;
  const action = btn.dataset.action;

  if (action === 'add') {
    try {
      const producto = await fetchJSON(`${API}/api/productos/${id}`);
      producto.stock_kg = Number(producto.stock_kg) + 5;
      await fetchJSON(`${API}/api/productos/${id}`, { 
        method: 'PUT', 
        body: JSON.stringify(producto) 
      });
      await cargarProductos();
      await cargarDashboard();
      alert('✅ Stock actualizado (+5 kg)');
    } catch (err) {
      alert('❌ Error: ' + err.message);
    }
  }

  if (action === 'del') {
    if (!confirm('¿Seguro que deseas eliminar este producto?')) return;
    try {
      await fetchJSON(`${API}/api/productos/${id}`, { method: 'DELETE' });
      await cargarProductos();
      await cargarDashboard();
      alert('✅ Producto eliminado');
    } catch (err) {
      alert('❌ Error: ' + err.message);
    }
  }
});

// ========== VENTAS ==========
$('#form-venta').addEventListener('submit', async (e) => {
  e.preventDefault();
  const producto_id = Number($('#v-producto').value);
  const cantidad_kg = Number($('#v-cantidad').value);
  
  if (!producto_id || !cantidad_kg || cantidad_kg <= 0) {
    alert('Selecciona un producto y una cantidad válida');
    return;
  }
  
  try {
    const venta = await fetchJSON(`${API}/api/ventas`, { 
      method: 'POST', 
      body: JSON.stringify({ producto_id, cantidad_kg }) 
    });
    await cargarProductos();
    await cargarVentas();
    await cargarDashboard();
    alert(`✅ Venta registrada\nGanancia: $${venta.ganancia.toFixed(2)}\nStock restante: ${venta.stock_restante.toFixed(2)} kg`);
    e.target.reset();
  } catch (err) {
    alert('❌ Error: ' + err.message);
  }
});

async function cargarVentas() {
  try {
    const ventas = await fetchJSON(`${API}/api/ventas`);
    const tbody = $('#tabla-ventas');
    tbody.innerHTML = '';
    
    if (ventas.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#9ca3af;">No hay ventas registradas</td></tr>';
      return;
    }
    
    ventas.forEach(v => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${v.id}</td>
        <td><strong>${v.producto_nombre}</strong></td>
        <td>${Number(v.cantidad_kg).toFixed(2)} kg</td>
        <td>$${Number(v.precio_venta_unitario).toFixed(2)}</td>
        <td>$${Number(v.total_venta).toFixed(2)}</td>
        <td style="color:var(--accent);font-weight:600;">$${Number(v.ganancia).toFixed(2)}</td>
        <td>${new Date(v.fecha).toLocaleString('es-ES')}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error(err);
    alert('Error al cargar ventas: ' + err.message);
  }
}

// ========== DASHBOARD ==========
async function cargarDashboard() {
  try {
    const d = await fetchJSON(`${API}/api/ventas/dashboard`);
    
    $('#d-ganancia').textContent = d.resumen.ganancia_total == null 
      ? '$0.00' 
      : `$${Number(d.resumen.ganancia_total).toFixed(2)}`;
    
    $('#d-ventas').textContent = d.resumen.ventas_totales == null 
      ? '$0.00' 
      : `$${Number(d.resumen.ventas_totales).toFixed(2)}`;
    
    $('#d-cantidad').textContent = d.resumen.total_ventas;

    const mv = $('#d-mas-vendidos');
    mv.innerHTML = '';
    if (d.productos_mas_vendidos.length === 0) {
      mv.innerHTML = '<li style="color:#9ca3af;">Sin datos</li>';
    } else {
      d.productos_mas_vendidos.forEach(item => {
        const li = document.createElement('li');
        li.innerHTML = `<strong>${item.nombre}</strong> — ${Number(item.total_vendido).toFixed(2)} kg <span style="color:var(--accent);">(Ganancia: $${Number(item.ganancia_total).toFixed(2)})</span>`;
        mv.appendChild(li);
      });
    }

    const sb = $('#d-stock-bajo');
    sb.innerHTML = '';
    if (d.stock_bajo.length === 0) {
      sb.innerHTML = '<li style="color:#9ca3af;">Sin datos</li>';
    } else {
      d.stock_bajo.forEach(item => {
        const li = document.createElement('li');
        li.innerHTML = `<strong>${item.nombre}</strong> — <span style="color:var(--danger);">${Number(item.stock_kg).toFixed(2)} kg</span>`;
        sb.appendChild(li);
      });
    }
  } catch (err) {
    console.error(err);
    alert('Error al cargar dashboard: ' + err.message);
  }
}

// ========== INICIALIZACIÓN ==========
(async function init() {
  setActive('productos');
  try {
    await cargarProductos();
    await cargarVentas();
    await cargarDashboard();
  } catch (err) {
    console.error(err);
    alert('Error al inicializar la aplicación: ' + err.message);
  }
})();
