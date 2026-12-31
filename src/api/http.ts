import type { SolicitudesApi } from './contrato'

// Cliente para el back real. Se activa al definir VITE_API_URL.
export function crearApiHttp(base: string): SolicitudesApi {
  async function pedir<T>(ruta: string, metodo = 'GET', cuerpo?: unknown): Promise<T> {
    const respuesta = await fetch(`${base}${ruta}`, {
      method: metodo,
      headers: cuerpo ? { 'Content-Type': 'application/json' } : undefined,
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    })
    if (!respuesta.ok) throw new Error(`Error ${respuesta.status} del servidor`)
    return respuesta.json() as Promise<T>
  }

  return {
    listar: () => pedir('/solicitudes'),
    areas: () => pedir('/areas'),
    obtener: (id) => pedir(`/solicitudes/${id}`),
    consultar: (folio, correo) => pedir('/seguimiento', 'POST', { folio, correo }),
    crear: (datos, solicitante) =>
      pedir('/solicitudes', 'POST', { ...datos, solicitante }),
    crearDocumentacion: (datos) => pedir('/documentacion', 'POST', datos),
    actualizar: (id, cambios) => pedir(`/solicitudes/${id}`, 'PATCH', cambios),
    comentar: (id, texto, autor) =>
      pedir(`/solicitudes/${id}/comentarios`, 'POST', { texto, autor }),
  }
}
