import { useReducedMotion } from '@mantine/hooks'
import { useEffect, useRef, useState } from 'react'

/** Sube el número poco a poco hasta llegar al total. */
export function useConteo(total: number, duracion = 700) {
  const sinAnimacion = useReducedMotion()
  const [valor, setValor] = useState(0)
  const actual = useRef(0)

  useEffect(() => {
    if (sinAnimacion) return
    const desde = actual.current
    let cuadro = 0
    let inicio: number | null = null
    function avanzar(ahora: number) {
      inicio ??= ahora
      const avance = Math.min((ahora - inicio) / duracion, 1)
      // Arranca rápido y frena al final.
      actual.current = Math.round(desde + (total - desde) * (1 - (1 - avance) ** 3))
      setValor(actual.current)
      if (avance < 1) cuadro = requestAnimationFrame(avanzar)
    }
    cuadro = requestAnimationFrame(avanzar)
    return () => cancelAnimationFrame(cuadro)
  }, [total, duracion, sinAnimacion])

  return sinAnimacion ? total : valor
}
