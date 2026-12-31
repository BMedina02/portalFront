import {
  Alert,
  Anchor,
  Badge,
  Button,
  Card,
  Center,
  Group,
  Loader,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
  ThemeIcon,
  Title,
} from '@mantine/core'
import {
  IconInbox,
  IconSearch,
  IconX,
  type Icon,
} from '@tabler/icons-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { SelectorResponsable } from './SelectorResponsable'
import { useConteo } from '../useConteo'
import { ESTADOS, TIPOS, prioridad, type Estado, type Solicitud, type Tipo } from '../types'

// Franja de título de cada panel. Lo que va dentro se coloca a la derecha.
export function Encabezado({
  titulo,
  detalle,
  children,
}: {
  titulo: string
  detalle: string
  children?: ReactNode
}) {
  return (
    <Group className="gg-portada" justify="space-between">
      <div>
        <Title order={2}>{titulo}</Title>
        <Text size="sm" opacity={0.85}>
          {detalle}
        </Text>
      </div>
      {children}
    </Group>
  )
}

export function Indicador({
  titulo,
  total,
  detalle,
  Icono,
  color = 'marca',
  activo,
  onClick,
}: {
  titulo: string
  total: number
  detalle?: string
  Icono: Icon
  color?: string
  activo: boolean
  onClick: () => void
}) {
  const conteo = useConteo(total)

  return (
    <Card
      withBorder
      component="button"
      type="button"
      className="gg-indicador"
      aria-pressed={activo}
      onClick={onClick}
    >
      <Group justify="space-between" wrap="nowrap" align="flex-start">
        <Text size="sm" c="dimmed" fw={700}>
          {titulo}
        </Text>
        <ThemeIcon variant="light" color={color} size={38} radius="md">
          <Icono size={21} aria-hidden />
        </ThemeIcon>
      </Group>
      <Text fz={36} fw={800} ff="heading" lh={1.1}>
        {conteo}
      </Text>
      {detalle && (
        <Text size="xs" c="dimmed">
          {detalle}
        </Text>
      )}
    </Card>
  )
}

export function EstadoBadge({ estado }: { estado: Estado }) {
  return (
    <Badge color={ESTADOS[estado].color} variant="outline" miw="max-content">
      {ESTADOS[estado].texto}
    </Badge>
  )
}

export function TipoBadge({ tipo }: { tipo: Tipo }) {
  return (
    <Badge color="teal" variant="outline" miw="max-content">
      {TIPOS[tipo]}
    </Badge>
  )
}

export function PrioridadBadge({ solicitud }: { solicitud: Solicitud }) {
  const p = prioridad(solicitud)
  return (
    <Badge color={p.color} variant="outline">
      {p.texto}
    </Badge>
  )
}

export function Cargando({ error }: { error: Error | null }) {
  if (error) return <Alert color="red">{error.message}</Alert>
  return (
    <Center p="xl">
      <Loader />
    </Center>
  )
}

export function TablaSolicitudes({
  solicitudes,
  asignable = false,
}: {
  solicitudes: Solicitud[]
  /** Permite cambiar el responsable desde la tabla. */
  asignable?: boolean
}) {
  const [busqueda, setBusqueda] = useState('')
  const [estado, setEstado] = useState<string | null>(null)

  const buscado = busqueda.trim().toLowerCase()
  const visibles = solicitudes.filter(
    (s) =>
      (!estado || s.estado === estado) &&
      `#${s.id} ${s.titulo} ${s.area} ${s.responsable ?? 'sin asignar'}`
        .toLowerCase()
        .includes(buscado),
  )

  function limpiar() {
    setBusqueda('')
    setEstado(null)
  }

  return (
    <Stack gap="xs">
      <Group gap="xs">
        <TextInput
          aria-label="Buscar"
          placeholder="Buscar folio o título"
          leftSection={<IconSearch size={16} />}
          value={busqueda}
          onChange={(e) => setBusqueda(e.currentTarget.value)}
          flex="1 1 220px"
        />
        <Select
          aria-label="Filtrar por estado"
          placeholder="Todos los estados"
          clearable
          data={Object.entries(ESTADOS).map(([value, e]) => ({ value, label: e.texto }))}
          value={estado}
          onChange={setEstado}
          w={200}
        />
      </Group>
      <Group justify="space-between" mih={30}>
        <Text size="xs" c="dimmed" aria-live="polite">
          Mostrando {visibles.length} de {solicitudes.length}
        </Text>
        {(busqueda || estado) && (
          <Button
            variant="subtle"
            size="compact-sm"
            leftSection={<IconX size={14} />}
            onClick={limpiar}
          >
            Limpiar filtros
          </Button>
        )}
      </Group>
      <Card withBorder padding={0}>
        <Table.ScrollContainer minWidth={760}>
          <Table verticalSpacing="md" horizontalSpacing="md">
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Folio</Table.Th>
                <Table.Th miw={240}>Solicitud</Table.Th>
                <Table.Th>Área</Table.Th>
                <Table.Th>Estado</Table.Th>
                <Table.Th>Prioridad</Table.Th>
                <Table.Th>Responsable</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {visibles.length === 0 && (
                <Table.Tr>
                  <Table.Td colSpan={6}>
                    <Group c="dimmed" gap="xs" justify="center" py="md">
                      <IconInbox size={22} aria-hidden />
                      <Text>No hay solicitudes para mostrar.</Text>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              )}
              {visibles.map((s) => (
                <Table.Tr key={s.id}>
                  <Table.Td>#{s.id}</Table.Td>
                  <Table.Td>
                    <Anchor component={Link} to={`/solicitudes/${s.id}`} fw={500}>
                      {s.titulo}
                    </Anchor>
                    <TipoBadge tipo={s.tipo} />
                  </Table.Td>
                  <Table.Td>{s.area}</Table.Td>
                  <Table.Td>
                    <EstadoBadge estado={s.estado} />
                  </Table.Td>
                  <Table.Td>
                    <PrioridadBadge solicitud={s} />
                  </Table.Td>
                  <Table.Td>
                    {asignable ? (
                      <SelectorResponsable solicitud={s} />
                    ) : (
                      (s.responsable ?? 'Sin asignar')
                    )}
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Card>
    </Stack>
  )
}
