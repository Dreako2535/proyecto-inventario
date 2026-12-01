// Frontend en Vanilla JS: consume la API REST con fetch.
const API_URL = 'http://localhost:3000/api/productos';

const $ = (s) => document.querySelector(s);
const tbody = $('#tbody');
const form = $('#form');
const modalForm = $('#modal-form');
const modalConfirm = $('#modal-confirm');
const money = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

let productos = [];
let idAEliminar = null;

/* ---------- Capa de red ---------- */
async function request(url, options = {}) {
  let res;
  try {
    res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  } catch {
    throw { status: 0, message: 'No se pudo conectar con el servidor. Verifica que el backend esté corriendo en el puerto 3000.' };
  }
  if (res.status === 204) return { status: 204, data: null };
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const detalles = data && data.detalles && data.detalles.length ? `: ${data.detalles.join('. ')}` : '';
    throw { status: res.status, message: ((data && data.error) || 'Error inesperado') + detalles };
  }
  return { status: res.status, data };
}

/* ---------- Alertas según código HTTP ---------- */
function alerta(tipo, texto) {
  const div = document.createElement('div');
  div.className = `alerta ${tipo}`;
  const span = document.createElement('span');
  span.textContent = texto;
  const cerrar = document.createElement('button');
  cerrar.type = 'button';
  cerrar.setAttribute('aria-label', 'Cerrar alerta');
  cerrar.textContent = '✕';
  cerrar.onclick = () => div.remove();
  div.append(span, cerrar);
  $('#alertas').prepend(div);
  setTimeout(() => div.remove(), 6000);
}

function alertaError(err) {
  const prefijo = err.status ? `Error ${err.status}: ` : '';
  alerta('error', prefijo + err.message);
}

/* ---------- Listado (GET) ---------- */
async function cargar() {
  try {
    const { data } = await request(API_URL);
    productos = data;
    render();
  } catch (err) {
    $('#resumen').textContent = 'No se pudieron cargar los productos';
    alertaError(err);
  }
}

function celda(texto, clase) {
  const td = document.createElement('td');
  if (clase) td.className = clase;
  td.textContent = texto;
  return td;
}

function render() {
  tbody.replaceChildren();
  $('#vacio').hidden = productos.length > 0;
  const total = productos.reduce((s, p) => s + p.stock, 0);
  $('#resumen').textContent = `${productos.length} productos registrados, ${total} unidades en stock`;

  for (const p of productos) {
    const tr = document.createElement('tr');
    tr.append(celda(p.id));

    const tdNombre = document.createElement('td');
    tdNombre.textContent = p.nombre;
    if (p.descripcion) {
      const d = document.createElement('span');
      d.className = 'desc';
      d.textContent = p.descripcion;
      tdNombre.append(d);
    }
    tr.append(tdNombre, celda(p.categoria), celda(money.format(p.precio), 'num'));

    const tdStock = document.createElement('td');
    tdStock.className = 'num';
    const s = document.createElement('span');
    s.textContent = p.stock;
    if (p.stock <= 5) { s.className = 'stock-bajo'; s.title = 'Stock bajo'; }
    tdStock.append(s);

    const tdAcc = document.createElement('td');
    tdAcc.className = 'acciones';
    const bEd = document.createElement('button');
    bEd.className = 'btn btn-sm'; bEd.textContent = 'Editar';
    bEd.onclick = () => abrirForm(p);
    const bDel = document.createElement('button');
    bDel.className = 'btn btn-sm'; bDel.textContent = 'Eliminar';
    bDel.style.marginLeft = '6px';
    bDel.onclick = () => abrirConfirm(p);
    tdAcc.append(bEd, bDel);

    tr.append(tdStock, tdAcc);
    tbody.append(tr);
  }
}

/* ---------- Formulario (POST / PUT) ---------- */
function limpiarErrores() {
  form.querySelectorAll('.error').forEach((e) => (e.textContent = ''));
  form.querySelectorAll('.invalido').forEach((e) => e.classList.remove('invalido'));
}

function abrirForm(p = null) {
  form.reset();
  limpiarErrores();
  $('#producto-id').value = p ? p.id : '';
  $('#form-titulo').textContent = p ? `Editar producto #${p.id}` : 'Nuevo producto';
  if (p) {
    $('#nombre').value = p.nombre;
    $('#categoria').value = p.categoria;
    $('#precio').value = p.precio;
    $('#stock').value = p.stock;
    $('#descripcion').value = p.descripcion || '';
  } else {
    $('#stock').value = 0;
  }
  modalForm.showModal();
  $('#nombre').focus();
}

// Validaciones del lado del cliente (antes de enviar al servidor)
function validar() {
  limpiarErrores();
  const errores = {};
  const nombre = $('#nombre').value.trim();
  const categoria = $('#categoria').value.trim();
  const precioTxt = $('#precio').value.trim().replace(',', '.');
  const stockTxt = $('#stock').value.trim();

  if (nombre.length < 2) errores.nombre = 'Escribe un nombre de al menos 2 caracteres.';
  if (!categoria) errores.categoria = 'La categoría es obligatoria.';
  if (precioTxt === '') errores.precio = 'El precio es obligatorio.';
  else if (!/^\d+(\.\d+)?$/.test(precioTxt)) errores.precio = 'Usa solo números, sin letras ni signos.';
  if (!/^\d+$/.test(stockTxt)) errores.stock = 'El stock debe ser un número entero de 0 en adelante.';
  if ($('#descripcion').value.length > 300) errores.descripcion = 'Máximo 300 caracteres.';

  for (const [campo, msg] of Object.entries(errores)) {
    form.querySelector(`[data-for="${campo}"]`).textContent = msg;
    $(`#${campo}`).classList.add('invalido');
  }
  if (Object.keys(errores).length) return null;

  return {
    nombre, categoria,
    precio: Number(precioTxt),
    stock: Number(stockTxt),
    descripcion: $('#descripcion').value.trim(),
  };
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = validar();
  if (!body) return;

  const id = $('#producto-id').value;
  const btn = $('#btn-guardar');
  btn.disabled = true;
  try {
    const { status } = await request(id ? `${API_URL}/${id}` : API_URL, {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(body),
    });
    modalForm.close();
    alerta('ok', status === 201 ? 'Producto creado correctamente (201 Created).' : 'Producto actualizado correctamente (200 OK).');
    await cargar();
  } catch (err) {
    alertaError(err); // 400 Bad Request / 404 Not Found / red
    if (err.status === 404) { modalForm.close(); await cargar(); }
  } finally {
    btn.disabled = false;
  }
});

/* ---------- Eliminación (DELETE) con confirmación ---------- */
function abrirConfirm(p) {
  idAEliminar = p.id;
  $('#confirm-texto').textContent = `Vas a eliminar «${p.nombre}». Esta acción no se puede deshacer.`;
  modalConfirm.showModal();
}

$('#btn-si').addEventListener('click', async () => {
  try {
    await request(`${API_URL}/${idAEliminar}`, { method: 'DELETE' });
    alerta('ok', 'Producto eliminado correctamente (204 No Content).');
  } catch (err) {
    alertaError(err);
  } finally {
    modalConfirm.close();
    await cargar();
  }
});

$('#btn-no').addEventListener('click', () => modalConfirm.close());
$('#btn-cancelar').addEventListener('click', () => modalForm.close());
$('#btn-nuevo').addEventListener('click', () => abrirForm());

cargar();
