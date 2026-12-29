// Sin login no se sabe quién es el usuario: este navegador recuerda los folios que envió.
const CLAVE = 'portal.folios'

export function misFolios(): number[] {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? '[]')
  } catch {
    return []
  }
}

// El detalle del seguimiento vuelve a pedir los datos, así que recuerda el correo mientras dure la pestaña.
export const correoConsultado = (folio: number) => sessionStorage.getItem(`portal.correo.${folio}`)
export const recordarCorreo = (folio: number, correo: string) =>
  sessionStorage.setItem(`portal.correo.${folio}`, correo)

export function guardarFolio(folio: number) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify([...new Set([...misFolios(), folio])]))
  } catch {
    // Sin almacenamiento local el folio solo se muestra al enviar.
  }
}
