-- Esquema propuesto para MySQL 8 / MariaDB.
CREATE DATABASE IF NOT EXISTS portal_desarrollos
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE portal_desarrollos;

CREATE TABLE usuarios (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  correo VARCHAR(160) NOT NULL UNIQUE,
  rol    ENUM('solicitante', 'admin') NOT NULL DEFAULT 'solicitante'
);

CREATE TABLE solicitudes (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  tipo                ENUM('sistema_nuevo', 'mejora', 'reporte', 'falla') NOT NULL,
  titulo              VARCHAR(160) NOT NULL,
  area                VARCHAR(80)  NOT NULL,
  sistema             VARCHAR(80)  NOT NULL DEFAULT '',
  problema            TEXT NOT NULL,
  solucion_actual     TEXT NOT NULL,
  personas_afectadas  INT NOT NULL DEFAULT 1,
  impacto             TINYINT NOT NULL,
  urgencia            TINYINT NOT NULL,
  estado              ENUM('nueva', 'en_analisis', 'aprobada', 'en_desarrollo',
                           'pruebas', 'entregada', 'cerrada', 'rechazada')
                      NOT NULL DEFAULT 'nueva',
  solicitante_id      INT NOT NULL,
  correo_contacto     VARCHAR(160) NOT NULL,
  responsable_id      INT NULL,
  fecha_inicio        DATE NULL,
  fecha_estimada      DATE NULL,
  fecha_creacion      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (impacto BETWEEN 1 AND 3),
  CHECK (urgencia BETWEEN 1 AND 3),
  FOREIGN KEY (solicitante_id) REFERENCES usuarios (id),
  FOREIGN KEY (responsable_id) REFERENCES usuarios (id)
);

CREATE TABLE comentarios (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  solicitud_id INT NOT NULL,
  autor_id     INT NOT NULL,
  texto        TEXT NOT NULL,
  fecha        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (solicitud_id) REFERENCES solicitudes (id),
  FOREIGN KEY (autor_id) REFERENCES usuarios (id)
);

CREATE TABLE historial_estados (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  solicitud_id INT NOT NULL,
  estado       VARCHAR(20) NOT NULL,
  fecha        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (solicitud_id) REFERENCES solicitudes (id)
);

CREATE TABLE adjuntos (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  solicitud_id  INT NOT NULL,
  nombre        VARCHAR(255) NOT NULL,
  tamano        INT NOT NULL,
  contenido     LONGBLOB NOT NULL,
  FOREIGN KEY (solicitud_id) REFERENCES solicitudes (id)
);
