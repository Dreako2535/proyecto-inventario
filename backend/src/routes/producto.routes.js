// Endpoints expuestos al cliente.
const { Router } = require('express');
const c = require('../controllers/producto.controller');

const router = Router();

router.get('/', c.listar);
router.get('/:id', c.obtener);
router.post('/', c.crear);
router.put('/:id', c.actualizar);
router.patch('/:id', c.actualizar);
router.delete('/:id', c.eliminar);

module.exports = router;
