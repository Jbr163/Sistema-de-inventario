const db = require('../database');

const getAll = (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  const countSql = 'SELECT COUNT(*) as total FROM componentes';
  db.query(countSql, (err, countResult) => {
    if (err) {
      return res.status(500).json({ mensaje: 'Error al obtener componentes', error: err });
    }

    const total = countResult[0].total;
    const sql = 'SELECT * FROM componentes ORDER BY id DESC LIMIT ? OFFSET ?';
    db.query(sql, [limit, offset], (err, results) => {
      if (err) {
        return res.status(500).json({ mensaje: 'Error al obtener componentes', error: err });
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
  const { codigo, tipo, marca, modelo, estado } = req.body;

  if (!codigo || !tipo || !marca || !modelo || !estado) {
    return res.status(400).json({ mensaje: 'Todos los campos son obligatorios' });
  }

  const sql = 'INSERT INTO componentes (codigo, tipo, marca, modelo, estado) VALUES (?, ?, ?, ?, ?)';
  db.query(sql, [codigo, tipo, marca, modelo, estado], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ mensaje: 'El código ya existe' });
      }
      return res.status(500).json({ mensaje: 'Error al crear componente', error: err });
    }
    res.status(201).json({ mensaje: 'Componente creado correctamente', id: result.insertId });
  });
};

const update = (req, res) => {
  const { id } = req.params;
  const { codigo, tipo, marca, modelo, estado } = req.body;

  if (!codigo || !tipo || !marca || !modelo || !estado) {
    return res.status(400).json({ mensaje: 'Todos los campos son obligatorios' });
  }

  const sql = 'UPDATE componentes SET codigo = ?, tipo = ?, marca = ?, modelo = ?, estado = ? WHERE id = ?';
  db.query(sql, [codigo, tipo, marca, modelo, estado, id], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ mensaje: 'El código ya existe' });
      }
      return res.status(500).json({ mensaje: 'Error al actualizar componente', error: err });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Componente no encontrado' });
    }
    res.json({ mensaje: 'Componente actualizado correctamente' });
  });
};

const remove = (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM componentes WHERE id = ?', [id], (err, result) => {
    if (err) {
      return res.status(500).json({ mensaje: 'Error al eliminar componente', error: err });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Componente no encontrado' });
    }
    res.json({ mensaje: 'Componente eliminado correctamente' });
  });
};

module.exports = { getAll, create, update, remove };
