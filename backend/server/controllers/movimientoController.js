const db = require('../database');

const getAll = (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  const sql = `
    SELECT m.*, e.codigo as equipo_codigo, e.tipo as equipo_tipo, e.responsable as equipo_responsable,
           c.codigo as componente_codigo, c.tipo as componente_tipo
    FROM movimientos m
    LEFT JOIN equipos e ON m.equipo_id = e.id
    LEFT JOIN componentes c ON m.componente_id = c.id
    ORDER BY m.created_at DESC
    LIMIT ? OFFSET ?
  `;

  const countSql = 'SELECT COUNT(*) as total FROM movimientos';

  db.query(countSql, (err, countResult) => {
    if (err) {
      return res.status(500).json({ mensaje: 'Error al obtener movimientos', error: err });
    }

    const total = countResult[0].total;

    db.query(sql, [limit, offset], (err, results) => {
      if (err) {
        return res.status(500).json({ mensaje: 'Error al obtener movimientos', error: err });
      }
      res.json({
        data: results,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      });
    });
  });
};

const create = (req, res) => {
  const { tipo, equipo_id, componente_id, responsable_origen, responsable_destino, observaciones } = req.body;

  if (!tipo || !responsable_destino) {
    return res.status(400).json({ mensaje: 'Tipo de movimiento y responsable destino son obligatorios' });
  }

  if (!equipo_id && !componente_id) {
    return res.status(400).json({ mensaje: 'Debe seleccionar un equipo o un componente' });
  }

  const insertSql = 'INSERT INTO movimientos (tipo, equipo_id, componente_id, responsable_origen, responsable_destino, observaciones) VALUES (?, ?, ?, ?, ?, ?)';
  db.query(insertSql, [tipo, equipo_id || null, componente_id || null, responsable_origen || '', responsable_destino, observaciones || ''], (err, result) => {
    if (err) {
      return res.status(500).json({ mensaje: 'Error al registrar movimiento', error: err });
    }

    let updateSql;
    let estadoNuevo;

    if (tipo === 'Entrada') {
      estadoNuevo = 'Operativo';
    } else if (tipo === 'Salida') {
      estadoNuevo = 'En uso';
    } else if (tipo === 'Préstamo') {
      estadoNuevo = 'Prestado';
    } else if (tipo === 'Devolución') {
      estadoNuevo = 'Operativo';
    }

    if (equipo_id && estadoNuevo) {
      updateSql = 'UPDATE equipos SET estado = ? WHERE id = ?';
      db.query(updateSql, [estadoNuevo, equipo_id], (err) => {
        if (err) console.error('Error al actualizar estado del equipo:', err);
      });
    }

    if (componente_id && estadoNuevo) {
      updateSql = 'UPDATE componentes SET estado = ? WHERE id = ?';
      db.query(updateSql, [estadoNuevo, componente_id], (err) => {
        if (err) console.error('Error al actualizar estado del componente:', err);
      });
    }

    res.status(201).json({ mensaje: 'Movimiento registrado correctamente', id: result.insertId });
  });
};

const remove = (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM movimientos WHERE id = ?', [id], (err, result) => {
    if (err) {
      return res.status(500).json({ mensaje: 'Error al eliminar movimiento', error: err });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Movimiento no encontrado' });
    }
    res.json({ mensaje: 'Movimiento eliminado correctamente' });
  });
};

module.exports = { getAll, create, remove };
