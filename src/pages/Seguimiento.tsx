import { Alert, Button, Card, Stack, Text, TextInput, Title } from '@mantine/core'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { api } from '../api'
import { guardarFolio, recordarCorreo } from '../misFolios'

export function Seguimiento() {
  const navegar = useNavigate()
  const [folio, setFolio] = useState('')
  const [correo, setCorreo] = useState('')
  const [buscando, setBuscando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function consultar(evento: FormEvent) {
    evento.preventDefault()
    const id = Number(folio.replace('#', '').trim())
    if (!Number.isInteger(id) || id < 1 || !correo.trim()) {
      setError('Escribe tu folio y tu correo')
      return
    }
    setBuscando(true)
    setError(null)
    try {
      await api.consultar(id, correo.trim())
      recordarCorreo(id, correo.trim())
      guardarFolio(id)
      navegar(`/seguimiento/${id}`)
    } catch {
      setError('No encontramos una solicitud con ese folio/correo')
      setBuscando(false)
    }
  }

  return (
    <Stack maw={460} mx="auto">
      <Title order={2}>Seguimiento</Title>
      <Text size="sm" c="dimmed">
        Consulta cómo va tu solicitud con el folio que recibiste al enviarla.
      </Text>
      <Card withBorder padding="lg">
        <form onSubmit={consultar} noValidate>
          <Stack>
            <TextInput
              label="Folio"
              inputMode="numeric"
              value={folio}
              onChange={(e) => setFolio(e.currentTarget.value)}
            />
            <TextInput
              type="email"
              label="Correo con el que la enviaste"
              value={correo}
              onChange={(e) => setCorreo(e.currentTarget.value)}
            />
            {error && <Alert color="red">{error}</Alert>}
            <Button type="submit" loading={buscando}>
              Consultar
            </Button>
          </Stack>
        </form>
      </Card>
    </Stack>
  )
}
