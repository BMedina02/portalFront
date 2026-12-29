import '@mantine/core/styles.css'
import '@mantine/notifications/styles.css'

import { MantineProvider } from '@mantine/core'
import { Notifications } from '@mantine/notifications'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { tema } from './tema.ts'
import './tema.css'
import { Rutas } from './Rutas.tsx'

const consultas = new QueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MantineProvider theme={tema} defaultColorScheme="auto">
      <Notifications />
      <QueryClientProvider client={consultas}>
        <Rutas>
          <App />
        </Rutas>
      </QueryClientProvider>
    </MantineProvider>
  </StrictMode>,
)
