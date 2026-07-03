const db = require('../database');

const getEstadisticas = (req, res) => {
  const sqlConteoTipo = `
    SELECT tipo, COUNT(*) as cantidad
    FROM equipos
    GROUP BY tipo
    ORDER BY cantidad DESC
  `;

  const sqlConteoEstado = `
    SELECT estado, COUNT(*) as cantidad
    FROM equipos
    GROUP BY estado
  `;

  const sqlUltimos = `
    SELECT * FROM equipos
    ORDER BY id DESC
    LIMIT 5
  `;

  const sqlTotalEquipos = 'SELECT COUNT(*) as total FROM equipos';
  const sqlTotalComponentes = 'SELECT COUNT(*) as total FROM componentes';

  db.query(sqlConteoTipo, (err, tipos) => {
    if (err) return res.status(500).json({ mensaje: 'Error', error: err });

    db.query(sqlConteoEstado, (err, estados) => {
      if (err) return res.status(500).json({ mensaje: 'Error', error: err });

      db.query(sqlUltimos, (err, ultimos) => {
        if (err) return res.status(500).json({ mensaje: 'Error', error: err });

        db.query(sqlTotalEquipos, (err, totalEq) => {
          if (err) return res.status(500).json({ mensaje: 'Error', error: err });

          db.query(sqlTotalComponentes, (err, totalComp) => {
            if (err) return res.status(500).json({ mensaje: 'Error', error: err });

            res.json({
              tipos,
              estados,
              ultimos,
              totalEquipos: totalEq[0].total,
              totalComponentes: totalComp[0].total
            });
          });
        });
      });
    });
  });
};

module.exports = { getEstadisticas };
