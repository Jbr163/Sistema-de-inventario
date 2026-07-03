const bcrypt = require('bcryptjs');
const db = require('./server/database');

const contrasenaHash = bcrypt.hashSync('admin123', 10);

const sql = 'INSERT INTO usuarios (usuario, contrasena, nombre, rol) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE nombre = nombre';
db.query(sql, ['admin', contrasenaHash, 'Administrador', 'admin'], (err, result) => {
  if (err) {
    console.error('Error al crear usuario admin:', err);
  } else {
    console.log('Usuario admin creado correctamente');
    console.log('Usuario: admin');
    console.log('Contraseña: admin123');
  }
  process.exit();
});
