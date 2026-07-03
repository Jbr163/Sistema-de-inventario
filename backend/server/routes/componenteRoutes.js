const express = require('express');
const router = express.Router();
const componenteController = require('../controllers/componenteController');
const authController = require('../controllers/authController');

router.use(authController.verificarToken);

router.get('/', componenteController.getAll);
router.post('/', componenteController.create);
router.put('/:id', componenteController.update);
router.delete('/:id', componenteController.remove);

module.exports = router;
