import { Select } from '@mantine/core'
import { useActualizar } from '../hooks'
import type { Solicitud } from '../types'

const SIN_ASIGNAR = 'Sin asignar'
const OPCIONES = [SIN_ASIGNAR, 'Pendiente', 'Omar Sanchez', 'Brenda Medina']

export function SelectorResponsable({ solicitud: s }: { solicitud: Solicitud }) {
  const actualizar = useActualizar(s.id)
  const actual = s.responsable ?? SIN_ASIGNAR
  // Un responsable anterior que ya no está en la lista se sigue mostrando.
  const opciones = OPCIONES.includes(actual) ? OPCIONES : [...OPCIONES, actual]

  return (
    <Select
      aria-label={`Responsable de la solicitud #${s.id}`}
      data={opciones}
      value={actual}
      allowDeselect={false}
      disabled={actualizar.isPending}
      onChange={(v) => v && actualizar.mutate({ responsable: v === SIN_ASIGNAR ? null : v })}
      w={170}
    />
  )
}
