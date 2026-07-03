CREATE DATABASE IF NOT EXISTS inventario_db;
USE inventario_db;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario VARCHAR(50) NOT NULL UNIQUE,
  contrasena VARCHAR(255) NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  rol VARCHAR(50) DEFAULT 'usuario',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS equipos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(50) NOT NULL UNIQUE,
  tipo VARCHAR(100),
  marca VARCHAR(100),
  modelo VARCHAR(100),
  serie VARCHAR(100),
  estado VARCHAR(50),
  area VARCHAR(100),
  responsable VARCHAR(100),
  piso VARCHAR(50),
  usuario VARCHAR(100),
  office365 VARCHAR(100),
  en_lista VARCHAR(10),
  antivirus VARCHAR(100),
  anydesk VARCHAR(100),
  estado_inventario VARCHAR(50),
  fecha_inventario VARCHAR(50),
  hostname VARCHAR(100),
  ip VARCHAR(50),
  codigo_bien VARCHAR(100),
  acta VARCHAR(100),
  cargo2 VARCHAR(100),
  placa VARCHAR(100),
  procesador VARCHAR(100),
  memoria VARCHAR(100),
  disco_duro VARCHAR(100),
  rq_hw_sophos VARCHAR(100),
  teclado VARCHAR(100),
  mouse VARCHAR(100),
  monitor VARCHAR(100),
  so VARCHAR(100),
  obs TEXT,
  repuesto VARCHAR(10),
  equipo VARCHAR(100),
  fisico VARCHAR(10),
  logico VARCHAR(10),
  responsable2 VARCHAR(100),
  imagen VARCHAR(255),
  observaciones TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS componentes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(50) NOT NULL UNIQUE,
  tipo VARCHAR(100) NOT NULL,
  marca VARCHAR(100) NOT NULL,
  modelo VARCHAR(100) NOT NULL,
  estado VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS movimientos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tipo VARCHAR(50) NOT NULL,
  equipo_id INT,
  componente_id INT,
  responsable_origen VARCHAR(100),
  responsable_destino VARCHAR(100) NOT NULL,
  observaciones TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (equipo_id) REFERENCES equipos(id) ON DELETE SET NULL,
  FOREIGN KEY (componente_id) REFERENCES componentes(id) ON DELETE SET NULL
);
