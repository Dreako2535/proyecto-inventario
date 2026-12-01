// Capa de acceso a datos: solo consultas SQL parametrizadas.
const { run, get, all } = require('../db/database');

const findAll = () => all('SELECT * FROM productos ORDER BY id DESC');

const findById = (id) => get('SELECT * FROM productos WHERE id = ?', [id]);

const findByNombre = (nombre) =>
  get('SELECT * FROM productos WHERE LOWER(nombre) = LOWER(?)', [nombre]);

const create = async ({ nombre, categoria, precio, stock, descripcion }) => {
  const { lastID } = await run(
    'INSERT INTO productos (nombre, categoria, precio, stock, descripcion) VALUES (?, ?, ?, ?, ?)',
    [nombre, categoria, precio, stock, descripcion]
  );
  return findById(lastID);
};

const update = async (id, { nombre, categoria, precio, stock, descripcion }) => {
  await run(
    'UPDATE productos SET nombre = ?, categoria = ?, precio = ?, stock = ?, descripcion = ? WHERE id = ?',
    [nombre, categoria, precio, stock, descripcion, id]
  );
  return findById(id);
};

const remove = async (id) => {
  const { changes } = await run('DELETE FROM productos WHERE id = ?', [id]);
  return changes > 0;
};

module.exports = { findAll, findById, findByNombre, create, update, remove };
