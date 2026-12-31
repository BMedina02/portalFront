import type { Adjunto } from './types'

// Lo que comparten los formularios de solicitud y de documentación.
const AREAS = ['Contabilidad', 'Nominas', 'Recursos Humanos', 'Abastecimientos', 'Otra']

export const MAX_BYTES = 5 * 1024 * 1024

export const peso = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.ceil(bytes / 1024)} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`

export function leerArchivo(archivo: File) {
  return new Promise<Adjunto>((resolver, rechazar) => {
    const lector = new FileReader()
    lector.onload = () =>
      resolver({ nombre: archivo.name, tamano: archivo.size, url: String(lector.result) })
    lector.onerror = () => rechazar(lector.error)
    lector.readAsDataURL(archivo)
  })
}

export const normalizar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase()

const SINONIMOS: Record<string, string> = {
  rh: 'Recursos Humanos',
}

export const areaExistente = (texto: string, areas: string[]) => {
  const escrito = normalizar(texto)
  return SINONIMOS[escrito] ?? areas.find((a) => normalizar(a) === escrito)
}

// Lista fija más las áreas de la base, sin repetir por acentos o mayúsculas; "Otra" va al final.
export const listaAreas = (guardadas: string[]) =>
  [...AREAS, ...guardadas]
    .filter((a) => normalizar(a) !== 'otra')
    .filter((a, i, todas) => todas.findIndex((b) => normalizar(b) === normalizar(a)) === i)
    .concat('Otra')
