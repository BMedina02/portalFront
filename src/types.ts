export const TIPOS = {
  sistema_nuevo: 'Sistema nuevo',
  mejora: 'Mejora a un sistema',
  reporte: 'Reporte',
  falla: 'Falla o error',
} as const

export const ESTADOS = {
  nueva: { texto: 'Nueva', color: 'gray' },
  en_analisis: { texto: 'En análisis', color: 'indigo' },
  aprobada: { texto: 'Aprobada', color: 'cyan' },
  en_desarrollo: { texto: 'En desarrollo', color: 'blue' },
  pruebas: { texto: 'En pruebas', color: 'yellow' },
  entregada: { texto: 'Entregada', color: 'teal' },
  cerrada: { texto: 'Cerrada', color: 'green' },
  rechazada: { texto: 'Rechazada', color: 'red' },
} as const

export type Tipo = keyof typeof TIPOS
export type Estado = keyof typeof ESTADOS
export type Nivel = 1 | 2 | 3

export interface Comentario {
  id: number
  autor: string
  texto: string
  fecha: string
}

export interface CambioEstado {
  estado: Estado
  fecha: string
}

export interface Adjunto {
  nombre: string
  tamano: number
  /** Contenido del archivo como data URL. */
  url: string
}

export interface NuevaSolicitud {
  correo: string
  adjuntos: Adjunto[]
  tipo: Tipo
  titulo: string
  area: string
  sistema: string
  problema: string
  afecta_sicoco?: string
  solucionActual: string
  personasAfectadas: number
  impacto: Nivel
  // urgencia: Nivel
}

/** Entrega de la pestaña Documentación. */
export interface NuevaDocumentacion {
  nombre: string
  correo: string
  area: string
  url: string
  docUsuario: Adjunto
  docTecnica: Adjunto
  zip: Adjunto | null
}

export interface Solicitud extends NuevaSolicitud {
  id: number
  solicitante: string
  estado: Estado
  responsable: string | null
  fechaInicio: string | null
  fechaEstimada: string | null
  fechaCreacion: string
  comentarios: Comentario[]
  historial: CambioEstado[]
}

export type CambiosSolicitud = Partial<
  Pick<Solicitud, 'estado' | 'responsable' | 'fechaInicio' | 'fechaEstimada'>
>

/** Prioridad calculada a partir del impacto. */
// export function prioridad({ impacto, urgencia }: { impacto: Nivel; urgencia: Nivel }) {
//   const puntos = impacto * urgencia
//   if (puntos >= 6) return { texto: 'Alta', color: 'violet', puntos }
//   if (puntos >= 3) return { texto: 'Media', color: 'yellow', puntos }
//   return { texto: 'Baja', color: 'gray', puntos }
// }
export function prioridad({ impacto }: { impacto: Nivel }) {
  const puntos = impacto
  if (puntos >= 3) return { texto: 'Alta', color: 'violet', puntos }
  if (puntos >= 2) return { texto: 'Media', color: 'yellow', puntos }
  return { texto: 'Baja', color: 'gray', puntos }
}
