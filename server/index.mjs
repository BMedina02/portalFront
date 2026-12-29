// Back de práctica: Node + SQLite, sin dependencias ni contraseña.
import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'

const db = new DatabaseSync(fileURLToPath(new URL('./datos.db', import.meta.url)))

db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS solicitudes (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    tipo              TEXT NOT NULL CHECK (tipo IN ('sistema_nuevo','mejora','reporte','falla')),
    titulo            TEXT NOT NULL,
    area              TEXT NOT NULL,
    sistema           TEXT NOT NULL,
    problema          TEXT NOT NULL,
    solucionActual    TEXT NOT NULL,
    personasAfectadas INTEGER NOT NULL,
    impacto           INTEGER NOT NULL CHECK (impacto BETWEEN 1 AND 3),
    urgencia          INTEGER NOT NULL CHECK (urgencia BETWEEN 1 AND 3),
    solicitante       TEXT NOT NULL,
    estado            TEXT NOT NULL DEFAULT 'nueva' CHECK (estado IN
      ('nueva','en_analisis','aprobada','en_desarrollo','pruebas','entregada','cerrada','rechazada')),
    responsable       TEXT,
    fechaInicio       TEXT,
    fechaEstimada     TEXT,
    correo            TEXT,
    adjuntos          TEXT,
    fechaCreacion     TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS comentarios (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    solicitudId INTEGER NOT NULL REFERENCES solicitudes (id),
    autor       TEXT NOT NULL,
    texto       TEXT NOT NULL,
    fecha       TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS historial (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    solicitudId INTEGER NOT NULL REFERENCES solicitudes (id),
    estado      TEXT NOT NULL,
    fecha       TEXT NOT NULL
  );
`)

// Las bases creadas antes no tienen estas columnas.
const columnas = db.prepare('PRAGMA table_info(solicitudes)').all().map((c) => c.name)
for (const columna of ['fechaInicio', 'correo', 'adjuntos']) {
  if (!columnas.includes(columna)) db.exec(`ALTER TABLE solicitudes ADD COLUMN ${columna} TEXT`)
}

const ahora = () => new Date().toISOString()

function completar(solicitud) {
  return {
    ...solicitud,
    adjuntos: JSON.parse(solicitud.adjuntos ?? '[]'),
    comentarios: db
      .prepare('SELECT id, autor, texto, fecha FROM comentarios WHERE solicitudId = ? ORDER BY id')
      .all(solicitud.id),
    historial: db
      .prepare('SELECT estado, fecha FROM historial WHERE solicitudId = ? ORDER BY id')
      .all(solicitud.id),
  }
}

function obtener(id) {
  const fila = db.prepare('SELECT * FROM solicitudes WHERE id = ?').get(id)
  return fila ? completar(fila) : null
}

function transaccion(accion) {
  db.exec('BEGIN')
  try {
    const resultado = accion()
    db.exec('COMMIT')
    return resultado
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

function registrarEstado(id, estado) {
  db.prepare('INSERT INTO historial (solicitudId, estado, fecha) VALUES (?, ?, ?)').run(
    id,
    estado,
    ahora(),
  )
}

function crear(d) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo)) throw new Error('Correo no válido')
  const adjuntos = d.adjuntos ?? []
  if (adjuntos.length > 5 || !adjuntos.every((a) => String(a.url).startsWith('data:'))) {
    throw new Error('Archivos adjuntos no válidos')
  }
  return transaccion(() => {
    const { lastInsertRowid } = db
      .prepare(
        `INSERT INTO solicitudes (tipo, titulo, area, sistema, problema, solucionActual,
           personasAfectadas, impacto, urgencia, solicitante, fechaCreacion, correo, adjuntos)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        d.tipo, d.titulo, d.area, d.sistema, d.problema, d.solucionActual,
        d.personasAfectadas, d.impacto, d.urgencia, d.solicitante, ahora(),
        d.correo, JSON.stringify(adjuntos),
      )
    registrarEstado(lastInsertRowid, 'nueva')
    return obtener(lastInsertRowid)
  })
}

function actualizar(id, cambios) {
  return transaccion(() => {
    const anterior = obtener(id)
    // Solo estas columnas se pueden modificar.
    for (const campo of ['estado', 'responsable', 'fechaInicio', 'fechaEstimada']) {
      if (campo in cambios) {
        db.prepare(`UPDATE solicitudes SET ${campo} = ? WHERE id = ?`).run(cambios[campo], id)
      }
    }
    if (cambios.estado && cambios.estado !== anterior.estado) registrarEstado(id, cambios.estado)
    return obtener(id)
  })
}

function comentar(id, { autor, texto }) {
  db.prepare('INSERT INTO comentarios (solicitudId, autor, texto, fecha) VALUES (?, ?, ?, ?)').run(
    id,
    autor,
    texto,
    ahora(),
  )
  return obtener(id)
}

async function leerCuerpo(peticion) {
  let texto = ''
  for await (const parte of peticion) {
    texto += parte
    if (texto.length > 7_500_000) throw new Error('Cuerpo demasiado grande')
  }
  return JSON.parse(texto)
}

async function atender(peticion) {
  const { method } = peticion
  const ruta = peticion.url.match(/^\/api\/solicitudes(?:\/(\d+)(\/comentarios)?)?$/)
  if (!ruta) return [404, { error: 'Ruta no encontrada' }]
  if (method !== 'GET' && !peticion.headers['content-type']?.startsWith('application/json')) {
    return [415, { error: 'Se esperaba JSON' }]
  }

  const [, id, comentarios] = ruta
  if (!id) {
    if (method === 'GET') {
      return [200, db.prepare('SELECT * FROM solicitudes ORDER BY id').all().map(completar)]
    }
    if (method === 'POST') return [201, crear(await leerCuerpo(peticion))]
  } else {
    const solicitud = obtener(Number(id))
    if (!solicitud) return [404, { error: 'No se encontró la solicitud' }]
    if (comentarios && method === 'POST') {
      return [201, comentar(solicitud.id, await leerCuerpo(peticion))]
    }
    if (!comentarios && method === 'GET') return [200, solicitud]
    if (!comentarios && method === 'PATCH') {
      return [200, actualizar(solicitud.id, await leerCuerpo(peticion))]
    }
  }
  return [405, { error: 'Método no permitido' }]
}

// Solo acepta conexiones desde esta computadora.
createServer(async (peticion, respuesta) => {
  let estado, cuerpo
  try {
    ;[estado, cuerpo] = await atender(peticion)
  } catch (error) {
    console.error(error)
    ;[estado, cuerpo] = [400, { error: 'No se pudo procesar la petición' }]
  }
  respuesta.writeHead(estado, { 'Content-Type': 'application/json; charset=utf-8' })
  respuesta.end(JSON.stringify(cuerpo))
}).listen(3000, '127.0.0.1', () => console.log('Back listo en http://localhost:3000/api'))
