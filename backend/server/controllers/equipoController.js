const db = require('../database');

const getAll = (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  const countSql = 'SELECT COUNT(*) as total FROM equipos';
  db.query(countSql, (err, countResult) => {
    if (err) {
      return res.status(500).json({ mensaje: 'Error al obtener equipos', error: err });
    }

    const total = countResult[0].total;
    const sql = 'SELECT * FROM equipos ORDER BY id DESC LIMIT ? OFFSET ?';
    db.query(sql, [limit, offset], (err, results) => {
      if (err) {
        return res.status(500).json({ mensaje: 'Error al obtener equipos', error: err });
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

const getById = (req, res) => {
  const { id } = req.params;
  db.query('SELECT * FROM equipos WHERE id = ?', [id], (err, results) => {
    if (err) {
      return res.status(500).json({ mensaje: 'Error al obtener equipo', error: err });
    }
    if (results.length === 0) {
      return res.status(404).json({ mensaje: 'Equipo no encontrado' });
    }
    res.json(results[0]);
  });
};

const PREFIX_MAP = {
  'PC COMPLETA': 'PC',
  'IMPRESORA': 'IMPRESORA',
  'LAPTOP': 'LAPTOP',
  'CELULAR': 'CELULAR'
};

const generarCodigo = (tipo, callback) => {
  const prefix = PREFIX_MAP[tipo] || 'EQ';
  db.query(
    "SELECT codigo FROM equipos WHERE tipo = ? AND codigo LIKE ? ORDER BY codigo DESC LIMIT 1",
    [tipo, prefix + '-%'],
    (err, result) => {
      if (err) return callback(err);
      let next = 1;
      if (result.length > 0) {
        const parts = result[0].codigo.split('-');
        next = parseInt(parts[1]) + 1;
      }
      callback(null, prefix + '-' + String(next).padStart(3, '0'));
    }
  );
};

const create = (req, res) => {
  const {
    tipo, marca, modelo, serie, estado, area, responsable,
    piso, usuario, office365, en_lista, antivirus, anydesk,
    hostname, ip, codigo_bien,
    acta, placa, procesador, memoria, disco_duro,
    teclado, mouse, monitor, so, observaciones
  } = req.body;

  const imagen = req.file ? req.file.filename : null;

  generarCodigo(tipo, (err, codigo) => {
    if (err) {
      return res.status(500).json({ mensaje: 'Error al generar código', error: err });
    }

    const sql = `INSERT INTO equipos (
      codigo, tipo, marca, modelo, serie, estado, area, responsable,
      piso, usuario, office365, en_lista, antivirus, anydesk,
      hostname, ip, codigo_bien,
      acta, placa, procesador, memoria, disco_duro,
      teclado, mouse, monitor, so, imagen, observaciones
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?
    )`;

    const params = [
      codigo, tipo || null, marca || null, modelo || null, serie || null, estado || null, area || null, responsable || null,
      piso || null, usuario || null, office365 || null, en_lista || null, antivirus || null, anydesk || null,
      hostname || null, ip || null, codigo_bien || null,
      acta || null, placa || null, procesador || null, memoria || null, disco_duro || null,
      teclado || null, mouse || null, monitor || null, so || null, imagen || null, observaciones || null
    ];

    db.query(sql, params, (err, result) => {
      if (err) {
        return res.status(500).json({ mensaje: 'Error al crear equipo', error: err });
      }
      res.status(201).json({ mensaje: 'Equipo creado correctamente', codigo, id: result.insertId });
    });
  });
};

const update = (req, res) => {
  const { id } = req.params;
  const {
    tipo, marca, modelo, serie, estado, area, responsable,
    piso, usuario, office365, en_lista, antivirus, anydesk,
    hostname, ip, codigo_bien,
    acta, placa, procesador, memoria, disco_duro,
    teclado, mouse, monitor, so, observaciones
  } = req.body;

  const imagen = req.file ? req.file.filename : req.body.imagen;

  const sql = `UPDATE equipos SET
    tipo = ?, marca = ?, modelo = ?, serie = ?, estado = ?, area = ?, responsable = ?,
    piso = ?, usuario = ?, office365 = ?, en_lista = ?, antivirus = ?, anydesk = ?,
    hostname = ?, ip = ?, codigo_bien = ?,
    acta = ?, placa = ?, procesador = ?, memoria = ?, disco_duro = ?,
    teclado = ?, mouse = ?, monitor = ?, so = ?, imagen = ?, observaciones = ?
    WHERE id = ?`;

  const params = [
    tipo || null, marca || null, modelo || null, serie || null, estado || null, area || null, responsable || null,
    piso || null, usuario || null, office365 || null, en_lista || null, antivirus || null, anydesk || null,
    hostname || null, ip || null, codigo_bien || null,
    acta || null, placa || null, procesador || null, memoria || null, disco_duro || null,
    teclado || null, mouse || null, monitor || null, so || null, imagen || null, observaciones || null,
    id
  ];

  db.query(sql, params, (err, result) => {
    if (err) {
      return res.status(500).json({ mensaje: 'Error al actualizar equipo', error: err });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Equipo no encontrado' });
    }
    res.json({ mensaje: 'Equipo actualizado correctamente' });
  });
};

const remove = (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM equipos WHERE id = ?', [id], (err, result) => {
    if (err) {
      return res.status(500).json({ mensaje: 'Error al eliminar equipo', error: err });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Equipo no encontrado' });
    }
    res.json({ mensaje: 'Equipo eliminado correctamente' });
  });
};

const buscar = (req, res) => {
  const { termino } = req.query;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  if (!termino || termino.trim() === '') {
    return res.status(400).json({ mensaje: 'Término de búsqueda requerido' });
  }

  const busqueda = `%${termino.trim()}%`;
  const campos = ['codigo', 'tipo', 'marca', 'modelo', 'serie', 'area', 'responsable', 'hostname', 'ip', 'piso', 'usuario', 'placa', 'procesador'];
  const where = campos.map(c => `${c} LIKE ?`).join(' OR ');
  const params = campos.map(() => busqueda);

  const countSql = `SELECT COUNT(*) as total FROM equipos WHERE ${where}`;
  db.query(countSql, params, (err, countResult) => {
    if (err) {
      return res.status(500).json({ mensaje: 'Error al buscar equipos', error: err });
    }

    const total = countResult[0].total;
    const sql = `SELECT * FROM equipos WHERE ${where} ORDER BY id DESC LIMIT ? OFFSET ?`;
    db.query(sql, [...params, limit, offset], (err, results) => {
      if (err) {
        return res.status(500).json({ mensaje: 'Error al buscar equipos', error: err });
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

const COL_MAP = {
  'PISO': 'piso', 'AREA': 'area', 'USUARIO': 'usuario',
  'Office 365 / Buzon': 'office365', 'office 365 / buzón': 'office365',
  'EN LISTA': 'en_lista', 'Antivirus': 'antivirus', 'ANYDESK': 'anydesk',
  'HOSTNAME': 'hostname', 'IP': 'ip',
  'CÓDIGO BIEN': 'codigo_bien', 'CÓDIGO BIEN': 'codigo_bien',
  'ACTA': 'acta', 'SERIE': 'serie', 'TIPO': 'tipo',
  'PLACA': 'placa', 'PROCESADOR': 'procesador',
  'MEMORIA': 'memoria', 'DISCO DURO': 'disco_duro',
  'TECLADO': 'teclado', 'MOUSE': 'mouse', 'MONITOR': 'monitor',
  'SO': 'so',
  'OBSERVACION': 'observaciones', 'OBSERVACIONES': 'observaciones',
  'Responsable': 'responsable', 'RESPONSABLE': 'responsable',
  'MARCA': 'marca', 'MODELO': 'modelo',
  'ESTADO': 'estado'
};

const TIPO_MAP = {
  'PC': 'PC COMPLETA',
  'LAPTOP': 'LAPTOP',
  'IMPRESORA': 'IMPRESORA',
  'CELULAR': 'CELULAR'
};

const importar = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ mensaje: 'Debe subir un archivo Excel' });
  }

  const XLSX = require('xlsx');
  const fs = require('fs');
  const workbook = XLSX.readFile(req.file.path);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];

  const rawRows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

  if (rawRows.length === 0) {
    fs.unlink(req.file.path, () => {});
    return res.status(400).json({ mensaje: 'El archivo Excel está vacío' });
  }

  const headers = Object.keys(rawRows[0]);

  const getFieldValue = (row, field) => {
    for (const h of headers) {
      const hClean = h.trim().replace(/\s+/g, ' ');
      const hUpper = hClean.toUpperCase();
      const hNormalized = hUpper
        .replace(/[ÓÓ]/g, 'O').replace(/[ÉÉ]/g, 'E').replace(/[ÍÍ]/g, 'I')
        .replace(/[áÁ]/g, 'A').replace(/[úÚ]/g, 'U').replace(/[ñÑ]/g, 'N');
      const fieldUpper = field.toUpperCase();
      const fieldNormalized = fieldUpper
        .replace(/[ÓÓ]/g, 'O').replace(/[ÉÉ]/g, 'E').replace(/[ÍÍ]/g, 'I')
        .replace(/[áÁ]/g, 'A').replace(/[úÚ]/g, 'U').replace(/[ñÑ]/g, 'N');
      if (hNormalized === fieldNormalized) {
        return row[h] || null;
      }
      if (COL_MAP[hClean] && COL_MAP[hClean].toUpperCase() === fieldUpper) {
        return row[h] || null;
      }
    }
    return null;
  };

  const getValue = (row, field) => getFieldValue(row, field);

  let importados = 0;
  let errores = [];

  const procesarFila = (index) => {
    if (index >= rawRows.length) {
      fs.unlink(req.file.path, () => {});
      return res.json({ mensaje: `${importados} equipos importados`, importados, errores });
    }

    const row = rawRows[index];
    let tipo = getValue(row, 'tipo');
    if (tipo && TIPO_MAP[tipo.toUpperCase()]) {
      tipo = TIPO_MAP[tipo.toUpperCase()];
    }
    if (!tipo) {
      errores.push(`Fila ${index + 2}: falta tipo`);
      procesarFila(index + 1);
      return;
    }

    const data = {
      tipo,
      marca: getValue(row, 'marca'),
      modelo: getValue(row, 'modelo'),
      serie: getValue(row, 'serie'),
      estado: getValue(row, 'estado') || 'NUEVO',
      area: getValue(row, 'area'),
      responsable: getValue(row, 'responsable'),
      piso: getValue(row, 'piso'),
      usuario: getValue(row, 'usuario'),
      office365: getValue(row, 'office365'),
      en_lista: getValue(row, 'en_lista'),
      antivirus: getValue(row, 'antivirus'),
      anydesk: getValue(row, 'anydesk'),
      hostname: getValue(row, 'hostname'),
      ip: getValue(row, 'ip'),
      codigo_bien: getValue(row, 'codigo_bien'),
      acta: getValue(row, 'acta'),
      placa: getValue(row, 'placa'),
      procesador: getValue(row, 'procesador'),
      memoria: getValue(row, 'memoria'),
      disco_duro: getValue(row, 'disco_duro'),
      teclado: getValue(row, 'teclado'),
      mouse: getValue(row, 'mouse'),
      monitor: getValue(row, 'monitor'),
      so: getValue(row, 'so'),
      observaciones: getValue(row, 'observaciones')
    };

    generarCodigo(tipo, (err, codigo) => {
      if (err) {
        errores.push(`Fila ${index + 2}: error al generar código`);
        procesarFila(index + 1);
        return;
      }

      const sql = `INSERT INTO equipos (
        codigo, tipo, marca, modelo, serie, estado, area, responsable,
        piso, usuario, office365, en_lista, antivirus, anydesk,
        hostname, ip, codigo_bien,
        acta, placa, procesador, memoria, disco_duro,
        teclado, mouse, monitor, so, observaciones
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?
      )`;

      const params = [
        codigo, data.tipo, data.marca, data.modelo, data.serie, data.estado, data.area, data.responsable,
        data.piso, data.usuario, data.office365, data.en_lista, data.antivirus, data.anydesk,
        data.hostname, data.ip, data.codigo_bien,
        data.acta, data.placa, data.procesador, data.memoria, data.disco_duro,
        data.teclado, data.mouse, data.monitor, data.so, data.observaciones
      ];

      db.query(sql, params, (err) => {
        if (err) {
          errores.push(`Fila ${index + 2}: ${err.message}`);
        } else {
          importados++;
        }
        procesarFila(index + 1);
      });
    });
  };

  procesarFila(0);
};

module.exports = { getAll, getById, create, update, remove, buscar, importar };
