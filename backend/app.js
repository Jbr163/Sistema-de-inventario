const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();

const authRoutes = require('./server/routes/authRoutes');
const equipoRoutes = require('./server/routes/equipoRoutes');
const componenteRoutes = require('./server/routes/componenteRoutes');
const dashboardRoutes = require('./server/routes/dashboardRoutes');
const reporteRoutes = require('./server/routes/reporteRoutes');
const movimientoRoutes = require('./server/routes/movimientoRoutes');

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/equipos', equipoRoutes);
app.use('/api/componentes', componenteRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reportes', reporteRoutes);
app.use('/api/movimientos', movimientoRoutes);

app.get('/', (req, res) => {
  res.json({ mensaje: 'API de Inventario de Equipos Tecnológicos funcionando' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});
