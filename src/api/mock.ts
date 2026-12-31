import type { Solicitud } from '../types'
import { guardarArchivos, leerArchivos } from './archivos'
import type { SolicitudesApi } from './contrato'
import { datosPrueba } from './datosPrueba'

// Simula el back guardando en el navegador.
const CLAVE = 'portal.solicitudes'

function leer(): Solicitud[] {
  const guardado = localStorage.getItem(CLAVE)
  return guardado ? JSON.parse(guardado) : structuredClone(datosPrueba)
}

function guardar(lista: Solicitud[]) {
  localStorage.setItem(CLAVE, JSON.stringify(lista))
}

function buscar(lista: Solicitud[], id: number) {
  const solicitud = lista.find((s) => s.id === id)
  if (!solicitud) throw new Error('No se encontró la solicitud')
  return solicitud
}

function modificar(id: number, cambio: (s: Solicitud) => void) {
  const lista = leer()
  const solicitud = buscar(lista, id)
  cambio(solicitud)
  guardar(lista)
  return solicitud
}

export const apiMock: SolicitudesApi = {
  async areas() {
    return []
  },

  async listar() {
    return leer()
  },

  async obtener(id) {
    const solicitud = buscar(leer(), id)
    const adjuntos = await leerArchivos(id)
    return adjuntos ? { ...solicitud, adjuntos } : solicitud
  },

  async consultar(folio, correo) {
    const solicitud = await apiMock.obtener(folio)
    if (solicitud.correo?.toLowerCase() !== correo.toLowerCase()) throw new Error('No coincide')
    return solicitud
  },

  // Datos de prueba: la entrega se acepta pero no se guarda.
  async crearDocumentacion() {},

  async crear(datos, solicitante) {
    const lista = leer()
    const ahora = new Date().toISOString()
    const nueva: Solicitud = {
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
    }
    await guardarArchivos(nueva.id, nueva.adjuntos)
    // En la lista solo quedan el nombre y el tamaño.
    guardar([...lista, { ...nueva, adjuntos: nueva.adjuntos.map((a) => ({ ...a, url: '' })) }])
    return nueva
  },

  async actualizar(id, cambios) {
    return modificar(id, (s) => {
      if (cambios.estado && cambios.estado !== s.estado) {
        s.historial.push({ estado: cambios.estado, fecha: new Date().toISOString() })
      }
      Object.assign(s, cambios)
    })
  },

  async comentar(id, texto, autor) {
    return modificar(id, (s) => {
      s.comentarios.push({
        id: s.comentarios.length + 1,
        autor,
        texto,
        fecha: new Date().toISOString(),
      })
    })
  },
}
