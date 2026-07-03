const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const equipoController = require('../controllers/equipoController');
const authController = require('../controllers/authController');

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../../uploads'),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

router.use(authController.verificarToken);

router.get('/', equipoController.getAll);
router.get('/buscar', equipoController.buscar);
router.get('/:id', equipoController.getById);
router.post('/', upload.single('imagen'), equipoController.create);
router.put('/:id', upload.single('imagen'), equipoController.update);
router.post('/importar', upload.single('excel'), equipoController.importar);
router.delete('/:id', equipoController.remove);

module.exports = router;
