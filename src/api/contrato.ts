import type { CambiosSolicitud, NuevaDocumentacion, NuevaSolicitud, Solicitud } from '../types'

/** Operaciones que el front necesita. El mock y el cliente HTTP las implementan. */
export interface SolicitudesApi {
  listar(): Promise<Solicitud[]>
  /** Áreas guardadas en la base. */
  areas(): Promise<string[]>
  obtener(id: number): Promise<Solicitud>
  /** Seguimiento público: solo responde si folio y correo coinciden. */
  consultar(folio: number, correo: string): Promise<Solicitud>
  crear(datos: NuevaSolicitud, solicitante: string): Promise<Solicitud>
  crearDocumentacion(datos: NuevaDocumentacion): Promise<unknown>
  actualizar(id: number, cambios: CambiosSolicitud): Promise<Solicitud>
  comentar(id: number, texto: string, autor: string): Promise<Solicitud>
}
