import {
  ActionIcon,
  AppShell,
  Group,
  Text,
  useComputedColorScheme,
  useMantineColorScheme,
} from '@mantine/core'
import { IconCrane, IconMoon, IconSun } from '@tabler/icons-react'
import { Navigate, Route, Routes } from 'react-router'
import { Detalle } from './pages/Detalle'
import { NuevaSolicitud } from './pages/NuevaSolicitud'
import { Seguimiento } from './pages/Seguimiento'
import { Tablero } from './pages/Tablero'

export default function App() {
  const { setColorScheme } = useMantineColorScheme()
  const tema = useComputedColorScheme('light')

  return (
    <AppShell header={{ height: 60 }} padding="lg">
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
          <Group gap={8} wrap="nowrap">
            <IconCrane size={26} color="#fbbf24" aria-hidden />
            <Text fw={800} fz="lg" ff="heading">
              Portal de desarrollos
            </Text>
          </Group>
          <ActionIcon
            variant="default"
            aria-label="Cambiar tema"
            onClick={() => setColorScheme(tema === 'dark' ? 'light' : 'dark')}
          >
            {tema === 'dark' ? <IconSun size={16} /> : <IconMoon size={16} />}
          </ActionIcon>
        </Group>
      </AppShell.Header>

      <AppShell.Main>
        {/* Sin menú: cada página se comparte con su propia liga. */}
        <Routes>
          <Route path="/nueva_solicitud" element={<NuevaSolicitud />} />
          <Route path="/seguimiento" element={<Seguimiento />} />
          <Route path="/seguimiento/:id" element={<Detalle />} />
          {/* Administrador: solo entrando por la dirección. Falta protegerlo con login. */}
          <Route path="/tablero" element={<Tablero />} />
          <Route path="/solicitudes/:id" element={<Detalle />} />
          <Route path="*" element={<Navigate to="/nueva_solicitud" replace />} />
        </Routes>
      </AppShell.Main>
    </AppShell>
  )
}
