const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { isAdmin, isVendedor } = require('../middlewares/roleMiddleware');
const { getServicios, getServicioById, createServicio, updateServicio, deleteServicio, toggleServicio } = require('../controllers/serviciosController');

router.get('/', protect, getServicios);
router.get('/:id', protect, getServicioById);
router.post('/', protect, isVendedor, createServicio);
router.put('/:id', protect, isVendedor, updateServicio);
router.delete('/:id', protect, isAdmin, deleteServicio);
router.patch('/:id/toggle', protect, isVendedor, toggleServicio);

module.exports = router;
