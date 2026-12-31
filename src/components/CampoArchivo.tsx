import { ActionIcon, Button, FileButton, Group, Input, Text } from '@mantine/core'
import { IconPaperclip, IconTrash } from '@tabler/icons-react'
import { useState } from 'react'
import { peso } from '../formulario'

interface Props {
  etiqueta: string
  acepta: string
  archivo: File | null
  error?: string | null
  onChange: (archivo: File | null) => void
}

export function CampoArchivo({ etiqueta, acepta, archivo, error, onChange }: Props) {
  // La key reinicia el selector para poder volver a elegir el mismo archivo.
  const [intentos, setIntentos] = useState(0)

  return (
    <Input.Wrapper label={etiqueta} error={error}>
      {archivo ? (
        <Group gap="xs" wrap="nowrap" className="gg-archivo" mt="xs">
          <IconPaperclip size={18} aria-hidden />
          <Text size="sm" fw={700} truncate flex={1}>
            {archivo.name} ({peso(archivo.size)})
          </Text>
          <ActionIcon
            variant="subtle"
            color="red"
            aria-label={`Eliminar ${archivo.name}`}
            onClick={() => onChange(null)}
          >
            <IconTrash size={16} />
          </ActionIcon>
        </Group>
      ) : (
        <FileButton
          key={intentos}
          accept={acepta}
          onChange={(f) => {
            setIntentos((n) => n + 1)
            if (f) onChange(f)
          }}
        >
          {(props) => (
            <Button
              {...props}
              mt="xs"
              variant="default"
              className="gg-archivos"
              fullWidth
              justify="flex-start"
              leftSection={<IconPaperclip size={18} aria-hidden />}
            >
              Seleccionar archivo
            </Button>
          )}
        </FileButton>
      )}
    </Input.Wrapper>
  )
}
