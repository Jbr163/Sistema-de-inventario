const db = require('../database');

const getReportes = (req, res) => {
  const { categoria, estado, area } = req.query;

  let sql = 'SELECT * FROM equipos WHERE 1=1';
  const params = [];

  if (categoria) {
    sql += ' AND tipo = ?';
    params.push(categoria);
  }

  if (estado) {
    sql += ' AND estado = ?';
    params.push(estado);
  }

  if (area) {
    sql += ' AND area = ?';
    params.push(area);
  }

  sql += ' ORDER BY id DESC';

  db.query(sql, params, (err, results) => {
    if (err) {
      return res.status(500).json({ mensaje: 'Error al generar reporte', error: err });
    }

    db.query('SELECT tipo, COUNT(*) as cantidad FROM equipos GROUP BY tipo', (err, distribucion) => {
      if (err) return res.status(500).json({ mensaje: 'Error', error: err });
      res.json({ equipos: results, distribucion });
    });
  });
};

module.exports = { getReportes };
