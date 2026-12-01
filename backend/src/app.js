// Configuración de Express, middlewares y manejo de errores.
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { init } = require('./db/database');
const productoRoutes = require('./routes/producto.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// CORS: permite que el frontend (otro puerto) consuma la API.
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

app.get('/', (req, res) => res.json({ mensaje: 'API de Inventario activa', recurso: '/api/productos' }));
app.use('/api/productos', productoRoutes);

// Ruta inexistente
app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

// Manejador central de errores
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido' });
  }
  if (err.status) {
    return res.status(err.status).json({ error: err.message, detalles: err.detalles || [] });
  }
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

init()
  .then(() => app.listen(PORT, () => console.log(`Servidor listo en http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('No se pudo inicializar la base de datos:', err);
    process.exit(1);
  });
