import { notifications } from '@mantine/notifications'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './api'
import type { CambiosSolicitud, NuevaDocumentacion, NuevaSolicitud } from './types'

export function useSolicitudes() {
  return useQuery({ queryKey: ['solicitudes'], queryFn: () => api.listar() })
}

export function useAreas() {
  return useQuery({ queryKey: ['areas'], queryFn: () => api.areas() })
}

export function useSolicitud(id: number, correo?: string | null) {
  return useQuery({
    queryKey: ['solicitudes', id, correo ?? null],
    queryFn: () => (correo ? api.consultar(id, correo) : api.obtener(id)),
  })
}

function useGuardar<V, R>(accion: (variables: V) => Promise<R>) {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: accion,
    onSuccess: () => {
      cliente.invalidateQueries({ queryKey: ['areas'] })
      return cliente.invalidateQueries({ queryKey: ['solicitudes'] })
    },
    onError: (error) =>
      notifications.show({ color: 'red', title: 'No se pudo guardar', message: error.message }),
  })
}

export function useCrear() {
  return useGuardar((v: { datos: NuevaSolicitud; solicitante: string }) =>
    api.crear(v.datos, v.solicitante),
  )
}

export function useCrearDocumentacion() {
  return useGuardar((datos: NuevaDocumentacion) => api.crearDocumentacion(datos))
}

export function useActualizar(id: number) {
  return useGuardar((cambios: CambiosSolicitud) => api.actualizar(id, cambios))
}

export function useComentar(id: number) {
  return useGuardar((v: { texto: string; autor: string }) => api.comentar(id, v.texto, v.autor))
}
