const express = require('express');
const router = express.Router();
const reporteController = require('../controllers/reporteController');
const authController = require('../controllers/authController');

router.use(authController.verificarToken);

router.get('/', reporteController.getReportes);

module.exports = router;
