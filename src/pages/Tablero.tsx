import { Card, Grid, Group, Progress, SimpleGrid, Stack, Text, Title, Tooltip } from '@mantine/core'
import {
  IconAlertTriangle,
  IconEye,
  IconFlame,
  IconFolderOpen,
  IconList,
  IconUserQuestion,
} from '@tabler/icons-react'
import { useState } from 'react'
import { Cargando, Encabezado, Indicador, TablaSolicitudes } from '../components/Comunes'
import { useSolicitudes } from '../hooks'
import { ESTADOS, TIPOS, prioridad, type Solicitud } from '../types'

const TERMINADAS = ['entregada', 'cerrada', 'rechazada']

/** Fecha local de hoy con el mismo formato que fechaEstimada (AAAA-MM-DD). */
function hoy() {
  const f = new Date()
  const dos = (n: number) => String(n).padStart(2, '0')
  return `${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())}`
}

function contar(lista: Solicitud[], clave: (s: Solicitud) => string) {
  const totales: Record<string, number> = {}
  for (const s of lista) totales[clave(s)] = (totales[clave(s)] ?? 0) + 1
  return totales
}

const deMayorAMenor = (totales: Record<string, number>) =>
  Object.entries(totales).sort((a, b) => b[1] - a[1])

// Barras de una sola serie: un color, y el número siempre a la vista.
function Barras({ titulo, datos }: { titulo: string; datos: [string, number][] }) {
  const maximo = Math.max(1, ...datos.map(([, n]) => n))
  const total = datos.reduce((suma, [, n]) => suma + n, 0)

  return (
    <Card withBorder h="100%">
      <Title order={4} mb="sm">
        {titulo}
      </Title>
      {datos.length === 0 && <Text c="dimmed">Sin datos.</Text>}
      <Stack gap="xs">
        {datos.map(([etiqueta, n]) => (
          <Tooltip
            key={etiqueta}
            label={`${etiqueta}: ${n} de ${total} (${total ? Math.round((n / total) * 100) : 0}%)`}
          >
            <div>
              <Group justify="space-between" wrap="nowrap">
                <Text size="sm">{etiqueta}</Text>
                <Text size="sm" fw={600}>
                  {n}
                </Text>
              </Group>
              <Progress value={(n / maximo) * 100} size="sm" aria-label={`${etiqueta}: ${n}`} />
            </div>
          </Tooltip>
        ))}
      </Stack>
    </Card>
  )
}

export function Tablero() {
  const { data, error } = useSolicitudes()
  const [filtro, setFiltro] = useState('todas')
  if (!data) return <Cargando error={error} />

  const abiertas = data.filter((s) => !TERMINADAS.includes(s.estado))
  const sinAsignar = abiertas.filter((s) => !s.responsable)
  const atrasadas = abiertas.filter((s) => s.fechaEstimada && s.fechaEstimada < hoy())
  const altas = abiertas.filter((s) => prioridad(s).texto === 'Alta')

  const porEstado = contar(data, (s) => s.estado)
  // Cada tarjeta es un filtro de la tabla.
  const filtros = {
    todas: { titulo: 'Todas', lista: data, Icono: IconList, color: 'marca' },
    abiertas: { titulo: 'Abiertas', lista: abiertas, Icono: IconFolderOpen, color: 'marca' },
    altas: { titulo: 'Prioridad alta', lista: altas, Icono: IconFlame, color: 'violet' },
    sinAsignar: {
      titulo: 'Sin asignar',
      lista: sinAsignar,
      Icono: IconUserQuestion,
      color: 'yellow',
    },
    porAprobar: {
      titulo: 'Esperan aprobación',
      lista: data.filter((s) => s.estado === 'entregada'),
      Icono: IconEye,
      color: 'marca',
    },
    atrasadas: {
      titulo: 'Atrasadas',
      lista: atrasadas,
      Icono: IconAlertTriangle,
      color: 'yellow',
    },
  }
  const actual = filtro as keyof typeof filtros
  const visibles = [...filtros[actual].lista].sort(
    (a, b) => prioridad(b).puntos - prioridad(a).puntos || a.id - b.id,
  )

  return (
    <Stack>
      <Encabezado
        titulo="Tablero de administración"
        detalle="Resumen de todas las solicitudes de desarrollo."
      />

      <SimpleGrid cols={{ base: 2, sm: 3 }}>
        {Object.entries(filtros).map(([clave, f]) => (
          <Indicador
            key={clave}
            titulo={f.titulo}
            total={f.lista.length}
            Icono={f.Icono}
            color={f.color}
            activo={clave === actual}
            onClick={() => setFiltro(clave)}
          />
        ))}
      </SimpleGrid>

      <Title order={4}>{filtros[actual].titulo}</Title>
      <TablaSolicitudes solicitudes={visibles} asignable />

      <Grid>
        <Grid.Col span={{ base: 12, md: 6 }}>
          {/* Los estados van en el orden del flujo, no por cantidad. */}
          <Barras
            titulo="Por estado"
            datos={Object.entries(ESTADOS).map(([clave, e]) => [e.texto, porEstado[clave] ?? 0])}
          />
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Barras
            titulo="Carga por responsable (abiertas)"
            datos={deMayorAMenor(contar(abiertas, (s) => s.responsable ?? 'Sin asignar'))}
          />
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Barras titulo="Por área" datos={deMayorAMenor(contar(data, (s) => s.area))} />
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Barras titulo="Por tipo" datos={deMayorAMenor(contar(data, (s) => TIPOS[s.tipo]))} />
        </Grid.Col>
      </Grid>
    </Stack>
  )
}
