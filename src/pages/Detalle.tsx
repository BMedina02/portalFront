import {
  Alert,
  Button,
  Card,
  Grid,
  Group,
  Stack,
  Text,
  Textarea,
  Timeline,
  Title,
} from "@mantine/core";
import { useState } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router";
import { Cargando, EstadoBadge, PrioridadBadge, TipoBadge } from "../components/Comunes";
import { useActualizar, useComentar, useSolicitud } from "../hooks";
import { correoConsultado, misFolios } from "../misFolios";
import { ESTADOS, type Estado, type Solicitud } from "../types";
import { Adjuntos } from "./Adjuntos";

const SIGUIENTE: Record<Estado, string> = {
  nueva: "Sistemas la revisará.",
  en_analisis: "Sistemas decidirá si se aprueba.",
  aprobada: "En espera de iniciar el desarrollo.",
  en_desarrollo: "Cuando esté lista pasará a pruebas.",
  pruebas: "Después de probarla se entregará.",
  entregada: "El solicitante debe aceptarla o regresarla.",
  cerrada: "No hay pasos pendientes.",
  rechazada: "No se realizará. Revisa los comentarios.",
};

const fecha = (iso: string) =>
  new Date(iso).toLocaleDateString("es-MX", { dateStyle: "medium" });

export function Detalle() {
  const id = Number(useParams().id);
  const enSeguimiento = useLocation().pathname.startsWith("/seguimiento");
  const correo = enSeguimiento ? correoConsultado(id) : null;
  const { data, error } = useSolicitud(id, correo);
  // Sin haber validado el correo no se muestra el seguimiento.
  if (enSeguimiento && !correo) return <Navigate to="/seguimiento" replace />;
  if (!data) return <Cargando error={error} />;
  // El solicitante solo puede abrir lo suyo. El back real también debe validarlo.
  if (!misFolios().includes(data.id)) {
    return <Alert color="red">No se encontró la solicitud</Alert>;
  }
  return <Contenido key={data.id} solicitud={data} />;
}

function Contenido({ solicitud: s }: { solicitud: Solicitud }) {
  const actualizar = useActualizar(s.id);
  const comentar = useComentar(s.id);
  const [texto, setTexto] = useState("");
  const porAceptar = s.estado === "entregada";
  const enSeguimiento = useLocation().pathname.startsWith("/seguimiento");

  function publicar() {
    comentar.mutate(
      { texto: texto.trim(), autor: s.solicitante },
      { onSuccess: () => setTexto("") },
    );
  }

  function regresar() {
    comentar.mutate(
      { texto: texto.trim(), autor: s.solicitante },
      {
        onSuccess: () => {
          setTexto("");
          actualizar.mutate({ estado: "en_desarrollo" });
        },
      },
    );
  }

  return (
    <Stack>
      {enSeguimiento && (
        <Button
          component={Link}
          to="/seguimiento"
          variant="default"
          w="fit-content"
        >
          Consultar otro folio
        </Button>
      )}
      <div>
        <Text size="sm" c="teal">
          #{s.id} · {" "}
          <Text
            span
            fw={enSeguimiento ? 900 : undefined}
            c={enSeguimiento ? "yellow" : undefined}
          >
            {s.solicitante}
          </Text>{" · "}   
          <Text
            span
            fw={enSeguimiento ? 900 : undefined}
            c={enSeguimiento ? "violet" : undefined}
          >
            {s.correo}
          </Text>{" · "}  
          {" "} {fecha(s.fechaCreacion)}
        </Text>
        <Title order={2}>{s.titulo}</Title>
        <Group mt="xs">
          <TipoBadge tipo={s.tipo} />
          <EstadoBadge estado={s.estado} />
          <PrioridadBadge solicitud={s} />
        </Group>
      </div>

      <Alert color={ESTADOS[s.estado].color} title="Siguiente paso">
        {SIGUIENTE[s.estado]}
        {porAceptar &&
          " Para regresarla, escribe tus observaciones en los comentarios."}
        {porAceptar && (
          <Group mt="sm">
            <Button
              color="teal"
              onClick={() => actualizar.mutate({ estado: "cerrada" })}
            >
              Aceptar entrega
            </Button>
            <Button
              variant="default"
              disabled={!texto.trim()}
              onClick={regresar}
            >
              Regresar con observaciones
            </Button>
          </Group>
        )}
      </Alert>

      {/* Cada fila iguala la altura de sus recuadros. */}
      <Grid>
        <Grid.Col span={{ base: 12, md: 8 }}>
          <Card withBorder h="100%">
            {[
              ["Área", s.area],
              ["Sistema", s.sistema || "Por definir"],
              ["Problema", s.problema],
              ["Solución actual", s.solucionActual || "Sin especificar"],
              // ['Personas afectadas', s.personasAfectadas],
              ["Correo de contacto", s.correo || "Sin especificar"],
            ].map(([etiqueta, valor]) => (
              <div key={etiqueta}>
                <Text size="xs" c="dimmed" mt="xs">
                  {etiqueta}
                </Text>
                <Text style={{ whiteSpace: "pre-wrap" }}>{valor}</Text>
              </div>
            ))}
            {s.adjuntos?.length > 0 && (
              <>
                <Text size="xs" c="dimmed" mt="xs">
                  Archivos adjuntos
                </Text>

                <Adjuntos adjuntos={s.adjuntos} />
              </>
            )}
          </Card>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 4 }}>
          <Card withBorder h="100%">
            <Text size="xs" c="dimmed">
              Responsable
            </Text>
            <Text>{s.responsable ?? "Sin asignar"}</Text>
            <Text size="xs" c="dimmed" mt="xs">
              Fecha estimada
            </Text>
            <Text>
              {s.fechaEstimada
                ? fecha(`${s.fechaEstimada}T00:00`)
                : "Por definir"}
            </Text>
          </Card>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 8 }}>
          <Card withBorder h="100%">
            <Title order={4} mb="sm">
              Comentarios
            </Title>
            <Stack gap="sm">
              {s.comentarios.map((c) => (
                <div key={c.id}>
                  <Text size="xs" c="dimmed">
                    {c.autor} · {fecha(c.fecha)}
                  </Text>
                  <Text size="sm">{c.texto}</Text>
                </div>
              ))}
              <Textarea
                aria-label="Nuevo comentario"
                placeholder="Escribe un comentario"
                autosize
                minRows={2}
                value={texto}
                onChange={(e) => setTexto(e.currentTarget.value)}
              />
              <Button
                w="fit-content"
                disabled={!texto.trim()}
                loading={comentar.isPending}
                onClick={publicar}
              >
                Comentar
              </Button>
            </Stack>
          </Card>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 4 }}>
          <Card withBorder h="100%">
            <Title order={4} mb="sm">
              Historial
            </Title>
            <Timeline
              active={s.historial.length - 1}
              bulletSize={16}
              lineWidth={2}
            >
              {s.historial.map((h, i) => (
                <Timeline.Item key={i} title={ESTADOS[h.estado].texto}>
                  <Text size="xs" c="dimmed">
                    {fecha(h.fecha)}
                  </Text>
                </Timeline.Item>
              ))}
            </Timeline>
          </Card>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
