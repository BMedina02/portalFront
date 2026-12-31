// Datos para la versión publicada en Claude: un documento por solicitud.
import type { Solicitud } from '../types'
import type { SolicitudesApi } from './contrato'

interface Documento {
  exists: boolean
  data(): unknown
}

interface BaseClaude {
  collection(ruta: string): { get(): Promise<{ docs: Documento[] }> }
  doc(ruta: string): {
    get(): Promise<Documento>
    set(datos: object): Promise<unknown>
  }
}

declare global {
  interface Window {
    claude?: { use(nombre: 'db'): Promise<BaseClaude | null> }
  }
}

async function base() {
  const db = await window.claude?.use('db')
  if (!db) throw new Error('La base de datos no está disponible. Inicia sesión en Claude.')
  return db
}

// Lo que devuelve la base es de solo lectura, por eso se copia.
const copiar = (d: Documento) => structuredClone(d.data()) as Solicitud

async function listar() {
  const db = await base()
  const { docs } = await db.collection('solicitudes').get()
  return docs.map(copiar)
}

async function obtener(id: number) {
  const db = await base()
  const documento = await db.doc(`solicitudes/${id}`).get()
  if (!documento.exists) throw new Error('No se encontró la solicitud')
  return copiar(documento)
}

async function guardar(solicitud: Solicitud) {
  const db = await base()
  await db.doc(`solicitudes/${solicitud.id}`).set(solicitud)
  return solicitud
}

export const apiDb: SolicitudesApi = {
  listar,
  areas: async () => [],
  obtener,

  async consultar(folio, correo) {
    const solicitud = await obtener(folio)
    if (solicitud.correo?.toLowerCase() !== correo.toLowerCase()) throw new Error('No coincide')
    return solicitud
  },

  async crearDocumentacion() {
    throw new Error('La entrega de documentación no está disponible aquí')
  },

  async crear(datos, solicitante) {
    // Folio consecutivo: suficiente para un demo, no para muchas personas a la vez.
    const lista = await listar()
    const ahora = new Date().toISOString()
    return guardar({
      ...datos,
      id: Math.max(0, ...lista.map((s) => s.id)) + 1,
      solicitante,
      estado: 'nueva',
      responsable: null,
      fechaInicio: null,
      fechaEstimada: null,
      fechaCreacion: ahora,
      comentarios: [],
      historial: [{ estado: 'nueva', fecha: ahora }],
    })
  },

  async actualizar(id, cambios) {
    const solicitud = await obtener(id)
    if (cambios.estado && cambios.estado !== solicitud.estado) {
      solicitud.historial.push({ estado: cambios.estado, fecha: new Date().toISOString() })
    }
    return guardar({ ...solicitud, ...cambios })
  },

  async comentar(id, texto, autor) {
    const solicitud = await obtener(id)
    solicitud.comentarios.push({
      id: solicitud.comentarios.length + 1,
      autor,
      texto,
      fecha: new Date().toISOString(),
    })
    return guardar(solicitud)
  },
}
