# Portal de solicitudes de desarrollo

Front en React + TypeScript (Vite, Mantine, React Router, TanStack Query).

```powershell
npm run dev
```

## Back de práctica (SQLite)

En otra terminal:

```powershell
npm run back
```

Guarda los datos en `server/datos.db`. El front lo usa porque `.env.local`
tiene `VITE_API_URL=/api` y Vite reenvía esa ruta al puerto 3000. Para volver a
los datos de prueba del navegador, borra `.env.local`.

## Demo en Claude

Página privada: https://claude.ai/artifact/EBg19q3AhBhytweHkpoodF

Usa la base de datos de Claude (`src/api/db.ts`), no el back local. Para generar
los archivos a publicar:

```powershell
npm run build:claude
```

Quedan en `dist-claude/`. Publicar de nuevo no borra los datos guardados.

## Datos

Sin configuración, la app usa datos de prueba guardados en el navegador
(`src/api/mock.ts`). Para reiniciarlos, borra la clave `portal.solicitudes`
de localStorage.

Para usar un back real, crea `.env.local` con:

```
VITE_API_URL=http://localhost:3000/api
```

## API que espera el front

| Método | Ruta | Cuerpo |
|---|---|---|
| GET | `/solicitudes` | |
| GET | `/solicitudes/:id` | |
| POST | `/solicitudes` | datos de la solicitud (con `correo` y `adjuntos`) y `solicitante` |
| PATCH | `/solicitudes/:id` | `estado`, `responsable`, `fechaInicio` o `fechaEstimada` |
| POST | `/solicitudes/:id/comentarios` | `texto`, `autor` |

Todas las respuestas devuelven la solicitud (o la lista) con la forma de
`Solicitud` en `src/types.ts`: campos en camelCase, nombres en vez de ids de
usuario, e incluyendo `comentarios` e `historial`. El esquema propuesto para
MySQL está en `db/esquema.sql`.

## Pendiente para el back

- Inicio de sesión. Hoy se usa un usuario de prueba.
- El servidor debe tomar el usuario de la sesión, no del `solicitante` o
  `autor` que manda el navegador.
- El servidor debe filtrar lo que cada usuario puede ver.
- Enviar cada solicitud nueva a Proyectos TI y recibir de regreso su estado y fechas.
- Correo con el folio al solicitante y a Sistemas.
