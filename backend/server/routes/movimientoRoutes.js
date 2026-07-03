const express = require('express');
const router = express.Router();
const movimientoController = require('../controllers/movimientoController');
const authController = require('../controllers/authController');

router.use(authController.verificarToken);

router.get('/', movimientoController.getAll);
router.post('/', movimientoController.create);
router.delete('/:id', movimientoController.remove);

module.exports = router;
