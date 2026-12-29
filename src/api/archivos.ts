import type { Adjunto } from '../types'

// Contenido de los adjuntos del modo de prueba. localStorage es muy pequeño para ellos.
const ALMACEN = 'adjuntos'

function abrir() {
  return new Promise<IDBDatabase>((resolver, rechazar) => {
    const peticion = indexedDB.open('portal', 1)
    peticion.onupgradeneeded = () => peticion.result.createObjectStore(ALMACEN)
    peticion.onsuccess = () => resolver(peticion.result)
    peticion.onerror = () => rechazar(peticion.error)
  })
}

export async function guardarArchivos(id: number, adjuntos: Adjunto[]) {
  const db = await abrir()
  await new Promise<void>((resolver, rechazar) => {
    const transaccion = db.transaction(ALMACEN, 'readwrite')
    transaccion.objectStore(ALMACEN).put(adjuntos, id)
    transaccion.oncomplete = () => resolver()
    transaccion.onabort = () => rechazar(transaccion.error)
  })
  db.close()
}

export async function leerArchivos(id: number) {
  const db = await abrir()
  const adjuntos = await new Promise<Adjunto[] | undefined>((resolver, rechazar) => {
    const peticion = db.transaction(ALMACEN).objectStore(ALMACEN).get(id)
    peticion.onsuccess = () => resolver(peticion.result)
    peticion.onerror = () => rechazar(peticion.error)
  })
  db.close()
  return adjuntos
}
