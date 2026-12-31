import { Alert, Button, Card, Select, Stack, Text, TextInput, Title } from '@mantine/core'
import { useForm } from '@mantine/form'
import { notifications } from '@mantine/notifications'
import { useState } from 'react'
import { CampoArchivo } from '../components/CampoArchivo'
import { areaExistente, leerArchivo, listaAreas, MAX_BYTES, peso } from '../formulario'
import { useAreas, useCrearDocumentacion } from '../hooks'

const DOCUMENTOS = 'image/*,.pdf,.doc,.docx'
const VACIO = { nombre: '', correo: '', area: '', otraArea: '', url: '' }

interface Archivos {
  usuario: File | null
  tecnica: File | null
  zip: File | null
}

const SIN_ARCHIVOS: Archivos = { usuario: null, tecnica: null, zip: null }

export function Documentacion() {
  const { data: guardadas = [] } = useAreas()
  const areas = listaAreas(guardadas)
  const crear = useCrearDocumentacion()
  const [archivos, setArchivos] = useState(SIN_ARCHIVOS)
  const [revisado, setRevisado] = useState(false)
  const [enviada, setEnviada] = useState(false)

  const total = Object.values(archivos).reduce((suma, a) => suma + (a?.size ?? 0), 0)

  const form = useForm({
    initialValues: VACIO,
    validate: {
      nombre: (v) => (v.trim().length < 3 ? 'Escribe tu nombre' : null),
      correo: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? null : 'Escribe un correo válido'),
      area: (v) => (v ? null : 'Elige tu área'),
      otraArea: (v, datos) => {
        if (datos.area !== 'Otra') return null
        if (!v.trim()) return 'Escribe tu área'
        const area = areaExistente(v, areas)
        return area ? `Ya existe: elige "${area}" en la lista` : null
      },
      url: (v) => (/^https?:\/\/\S+$/i.test(v.trim()) ? null : 'Escribe una dirección que empiece con http:// o https://'),
    },
  })

  const elegir = (campo: keyof Archivos) => (archivo: File | null) => {
    setEnviada(false)
    setArchivos((actuales) => ({ ...actuales, [campo]: archivo }))
  }

  async function enviar() {
    setRevisado(true)
    setEnviada(false)
    const { usuario, tecnica, zip } = archivos
    if (form.validate().hasErrors || !usuario || !tecnica || total > MAX_BYTES) return

    let leidos
    try {
      leidos = await Promise.all([
        leerArchivo(usuario),
        leerArchivo(tecnica),
        zip ? leerArchivo(zip) : null,
      ])
    } catch {
      notifications.show({ color: 'red', message: 'No se pudo leer un archivo' })
      return
    }
    const [docUsuario, docTecnica, archivoZip] = leidos
    const { nombre, correo, area, otraArea, url } = form.values

    crear.mutate(
      {
        nombre: nombre.trim(),
        correo: correo.trim(),
        area: area === 'Otra' ? otraArea.trim() : area,
        url: url.trim(),
        docUsuario: docUsuario!,
        docTecnica: docTecnica!,
        zip: archivoZip,
      },
      {
        onSuccess: () => {
          form.reset()
          setArchivos(SIN_ARCHIVOS)
          setRevisado(false)
          setEnviada(true)
        },
      },
    )
  }

  return (
    <Stack maw={760} mx="auto">
      <Title order={2}>Información a requerir</Title>
      <Text size="sm" c="dimmed">
        Entrega la documentación de tu sistema. Los archivos no deben pasar de 5 MB en total.
      </Text>

      <Card withBorder padding="lg">
        <Stack>
          <TextInput label="Tu nombre" placeholder="Juan Perez" {...form.getInputProps('nombre')} />
          <TextInput
            type="email"
            label="Tu correo"
            placeholder="usuario@grupogallegos.mx"
            {...form.getInputProps('correo')}
          />
          <Select label="Tu área" data={areas} {...form.getInputProps('area')} />
          {form.values.area === 'Otra' && (
            <TextInput label="¿Cuál es tu área?" {...form.getInputProps('otraArea')} />
          )}
          <CampoArchivo
            etiqueta="Documentación de usuario"
            acepta={DOCUMENTOS}
            archivo={archivos.usuario}
            onChange={elegir('usuario')}
            error={revisado && !archivos.usuario ? 'Adjunta la documentación de usuario' : null}
          />
          <CampoArchivo
            etiqueta="Documentación técnica"
            acepta={DOCUMENTOS}
            archivo={archivos.tecnica}
            onChange={elegir('tecnica')}
            error={revisado && !archivos.tecnica ? 'Adjunta la documentación técnica' : null}
          />
          <TextInput type="url" label="URL" placeholder="https://" {...form.getInputProps('url')} />
          <CampoArchivo
            etiqueta="Archivo ZIP (opcional)"
            acepta=".zip"
            archivo={archivos.zip}
            onChange={elegir('zip')}
          />
          {total > MAX_BYTES && (
            <Alert color="red">
              Los archivos pesan {peso(total)} y el máximo es 5 MB en total.
            </Alert>
          )}
          {enviada && <Alert color="green">La documentación se envió.</Alert>}
          <Button onClick={enviar} loading={crear.isPending} ml="auto">
            Enviar solicitud
          </Button>
        </Stack>
      </Card>
    </Stack>
  )
}
