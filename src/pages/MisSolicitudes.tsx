import { Alert, Button, SimpleGrid, Stack, Title } from '@mantine/core'
import { IconCircleCheck, IconClockHour4, IconEye, IconList, IconPlus } from '@tabler/icons-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Cargando, Encabezado, Indicador, TablaSolicitudes } from '../components/Comunes'
import { useSolicitudes } from '../hooks'
import { misFolios } from '../misFolios'

export function MisSolicitudes() {
  const { data, error } = useSolicitudes()
  const [filtro, setFiltro] = useState('todas')
  if (!data) return <Cargando error={error} />

  const folios = misFolios()
  const mias = data
    .filter((s) => folios.includes(s.id))
    .sort((a, b) => b.id - a.id)
  const porAceptar = mias.filter((s) => s.estado === 'entregada')
  const abiertas = mias.filter((s) => !['entregada', 'cerrada', 'rechazada'].includes(s.estado))
  const terminadas = mias.filter((s) => s.estado === 'cerrada')

  // Cada tarjeta es un filtro de la tabla.
  const filtros = {
    todas: { titulo: 'Todas', lista: mias, Icono: IconList, color: 'marca' },
    proceso: { titulo: 'En proceso', lista: abiertas, Icono: IconClockHour4, color: 'marca' },
    aprobar: { titulo: 'Esperan tu aprobación', lista: porAceptar, Icono: IconEye, color: 'marca' },
    cerradas: { titulo: 'Cerradas', lista: terminadas, Icono: IconCircleCheck, color: 'teal' },
  }
  const actual = filtro as keyof typeof filtros

  return (
    <Stack>
      <Encabezado titulo="Mis solicitudes" detalle="Las solicitudes enviadas o consultadas en este navegador.">
        <Button
          component={Link}
          to="/nueva_solicitud"
          variant="white"
          className="gg-levanta"
          leftSection={<IconPlus size={16} />}
        >
          Nueva solicitud
        </Button>
      </Encabezado>

      <SimpleGrid cols={{ base: 2, md: 4 }} className="gg-escalonado">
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

      {porAceptar.length > 0 && (
        <Alert color="teal" title="Tienes entregas por revisar">
          Abre la solicitud para aceptarla o regresarla con observaciones.
        </Alert>
      )}

      <Title order={4}>{filtros[actual].titulo}</Title>
      <div className="gg-aparece">
        <TablaSolicitudes solicitudes={filtros[actual].lista} />
      </div>
    </Stack>
  )
}
