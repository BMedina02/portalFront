import { Tabs } from '@mantine/core'
import { Documentacion } from '../pages/Documentacion'
import { NuevaSolicitud } from '../pages/NuevaSolicitud'

// Los dos formularios comparten la dirección; la pestaña decide cuál se ve.
// Ambos siguen montados, así no se pierde lo escrito al cambiar de pestaña.
export function Pestanas() {
  return (
    <Tabs defaultValue="solicitud">
      <Tabs.List maw={760} mx="auto" mb="md">
        <Tabs.Tab value="solicitud">Nueva solicitud</Tabs.Tab>
        <Tabs.Tab value="integracion">Integración a GG CORE</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="solicitud">
        <NuevaSolicitud />
      </Tabs.Panel>
      <Tabs.Panel value="integracion">
        <Documentacion />
      </Tabs.Panel>
    </Tabs>
  )
}
