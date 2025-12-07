const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { isAdmin, isVendedor } = require('../middlewares/roleMiddleware');
const { getClientes, getClienteById, createCliente, updateCliente, deleteCliente, toggleCliente } = require('../controllers/clientesController');

router.get('/', protect, getClientes);
router.get('/:id', protect, getClienteById);
router.post('/', protect, isVendedor, createCliente);
router.put('/:id', protect, isVendedor, updateCliente);
router.delete('/:id', protect, isAdmin, deleteCliente);
router.patch('/:id/toggle', protect, isVendedor, toggleCliente);

module.exports = router;
