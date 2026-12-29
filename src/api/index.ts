import type { SolicitudesApi } from './contrato'
import { apiDb } from './db'
import { crearApiHttp } from './http'
import { apiMock } from './mock'

const url = import.meta.env.VITE_API_URL as string | undefined

// Con "--mode claude" se usa la base de la página publicada.
export const api: SolicitudesApi =
  import.meta.env.MODE === 'claude' ? apiDb : url ? crearApiHttp(url) : apiMock
