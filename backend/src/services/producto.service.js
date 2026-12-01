// Capa de negocio: valida ANTES de tocar la base de datos.
const repo = require('../repositories/producto.repository');
const AppError = require('../utils/AppError');

function validarId(id) {
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) {
    throw new AppError('El id debe ser un entero positivo', 400);
  }
  return n;
}

function validarProducto(data) {
  const errores = [];
  const body = data || {};

  const nombre = typeof body.nombre === 'string' ? body.nombre.trim() : '';
  const categoria = typeof body.categoria === 'string' ? body.categoria.trim() : '';
  const descripcion = typeof body.descripcion === 'string' ? body.descripcion.trim() : '';
  const precio = body.precio;
  const stock = body.stock === undefined || body.stock === '' ? 0 : body.stock;

  if (nombre.length < 2 || nombre.length > 100)
    errores.push('El nombre es obligatorio (entre 2 y 100 caracteres)');
  if (!categoria) errores.push('La categoría es obligatoria');
  if (typeof precio !== 'number' || !Number.isFinite(precio) || precio < 0)
    errores.push('El precio debe ser un número mayor o igual a 0');
  if (!Number.isInteger(stock) || stock < 0)
    errores.push('El stock debe ser un entero mayor o igual a 0');
  if (descripcion.length > 300)
    errores.push('La descripción no puede superar 300 caracteres');

  if (errores.length) throw new AppError('Datos inválidos', 400, errores);

  return { nombre, categoria, precio, stock, descripcion };
}

async function validarNombreUnico(nombre, idActual = null) {
  const existente = await repo.findByNombre(nombre);
  if (existente && existente.id !== idActual) {
    throw new AppError('Datos inválidos', 400, [`Ya existe un producto llamado "${nombre}"`]);
  }
}

const listar = () => repo.findAll();

async function obtener(id) {
  const n = validarId(id);
  const producto = await repo.findById(n);
  if (!producto) throw new AppError(`Producto con id ${n} no encontrado`, 404);
  return producto;
}

async function crear(data) {
  const producto = validarProducto(data);
  await validarNombreUnico(producto.nombre);
  return repo.create(producto);
}

async function actualizar(id, data) {
  await obtener(id); // lanza 404 si no existe
  const n = Number(id);
  const producto = validarProducto(data);
  await validarNombreUnico(producto.nombre, n);
  return repo.update(n, producto);
}

async function eliminar(id) {
  await obtener(id); // lanza 404 si no existe
  await repo.remove(Number(id));
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
