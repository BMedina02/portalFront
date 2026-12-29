import type { ReactNode } from 'react'
import { BrowserRouter, MemoryRouter } from 'react-router'

// En Claude la página no puede cambiar su dirección, así que la ruta vive en memoria.
export function Rutas({ children }: { children: ReactNode }) {
  const Router = import.meta.env.MODE === 'claude' ? MemoryRouter : BrowserRouter
  return <Router>{children}</Router>
}
