const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authController = require('../controllers/authController');

router.use(authController.verificarToken);

router.get('/', dashboardController.getEstadisticas);

module.exports = router;
