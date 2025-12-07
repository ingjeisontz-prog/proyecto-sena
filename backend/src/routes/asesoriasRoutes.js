const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { isAdmin, isVendedor } = require('../middlewares/roleMiddleware');
const { getAsesorias, getAsesoriaById, createAsesoria, updateAsesoria, deleteAsesoria, toggleAsesoria } = require('../controllers/asesoriasController');

router.get('/', protect, getAsesorias);
router.get('/:id', protect, getAsesoriaById);
router.post('/', protect, isVendedor, createAsesoria);
router.put('/:id', protect, isVendedor, updateAsesoria);
router.delete('/:id', protect, isAdmin, deleteAsesoria);
router.patch('/:id/toggle', protect, isVendedor, toggleAsesoria);

module.exports = router;
