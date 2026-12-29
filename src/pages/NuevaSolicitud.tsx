import {
  ActionIcon,
  Alert,
  Anchor,
  Button,
  Card,
  FileButton,
  Input,
  Group,
  Modal,
  Radio,
  Select,
  SimpleGrid,
  Stack,
  Stepper,
  Text,
  Textarea,
  TextInput,
  Title,
} from "@mantine/core";
import { IconPaperclip, IconTrash } from "@tabler/icons-react";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useAreas, useCrear, useSolicitudes } from "../hooks";
import { guardarFolio, misFolios } from "../misFolios";
import {
  TIPOS,
  prioridad,
  type Adjunto,
  type Nivel,
  type NuevaSolicitud as Datos,
  type Tipo,
} from "../types";

const BORRADOR = "portal.borrador";
// const AREAS = ['Ventas', 'Compras', 'Recursos Humanos', 'Finanzas', 'Operaciones', 'Otra']
const AREAS = [
  "Contabilidad",
  "Nominas",
  "Recursos Humanos",
  "Abastecimientos",
  "Otra",
];

// Los archivos no se guardan en el borrador.
type Formulario = Omit<Datos, "adjuntos"> & {
  nombre: string;
  otraArea: string;
};

const MAX_ARCHIVOS = 10;
const MAX_BYTES = 5 * 1024 * 1024;

const peso = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.ceil(bytes / 1024)} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

function leerArchivo(archivo: File) {
  return new Promise<Adjunto>((resolver, rechazar) => {
    const lector = new FileReader();
    lector.onload = () =>
      resolver({
        nombre: archivo.name,
        tamano: archivo.size,
        url: String(lector.result),
      });
    lector.onerror = () => rechazar(lector.error);
    lector.readAsDataURL(archivo);
  });
}

const VACIO: Formulario = {
  nombre: "",
  correo: "",
  tipo: "mejora",
  titulo: "",
  area: "",
  otraArea: "",
  sistema: "",
  problema: "",
  afecta_sicoco: "",
  solucionActual: "",
  personasAfectadas: 1,
  impacto: 2,
  urgencia: 2,
};

const normalizar = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim()
    .toLowerCase();

const SINONIMOS: Record<string, string> = {
  rh: "Recursos Humanos",
};

const areaExistente = (texto: string, areas: string[]) => {
  const escrito = normalizar(texto);
  return SINONIMOS[escrito] ?? areas.find((a) => normalizar(a) === escrito);
};

// Campos que se validan en cada paso del asistente.
const PASOS: (keyof Formulario)[][] = [
  ["correo", "titulo", "area", "otraArea", "sistema", "afecta_sicoco"],
  ["problema"],
  [],
];

function leerBorrador(): Formulario {
  try {
    const guardado = localStorage.getItem(BORRADOR);
    return guardado ? { ...VACIO, ...JSON.parse(guardado) } : VACIO;
  } catch {
    return VACIO;
  }
}

function palabras(texto: string) {
  return texto
    .toLowerCase()
    .split(/\s+/)
    .filter((p) => p.length > 3);
}

export function NuevaSolicitud() {
  const { data: existentes = [] } = useSolicitudes();
  const crear = useCrear();
  // Lista fija más las áreas de la base, sin repetir por acentos o mayúsculas; "Otra" va al final.
  const { data: guardadas = [] } = useAreas();
  const areas = [...AREAS, ...guardadas]
    .filter((a) => normalizar(a) !== "otra")
    .filter(
      (a, i, todas) => todas.findIndex((b) => normalizar(b) === normalizar(a)) === i,
    )
    .concat("Otra");
  const [paso, setPaso] = useState(0);
  const [archivos, setArchivos] = useState<File[]>([]);
  const [rechazado, setRechazado] = useState<string | null>(null);
  const [intentos, setIntentos] = useState(0);
  const totalBytes = archivos.reduce((suma, a) => suma + a.size, 0);

  // Un archivo que rebase el límite no se agrega.
  function agregarArchivo(f: File | null) {
    setIntentos((n) => n + 1);
    if (!f) return;
    if (totalBytes + f.size > MAX_BYTES) {
      setRechazado(
        `No se agregó "${f.name}" (${peso(f.size)}): solo quedan ${peso(MAX_BYTES - totalBytes)}`,
      );
      return;
    }
    setRechazado(null);
    setArchivos([...archivos, f]);
  }

  const [folio, setFolio] = useState<number | null>(null);
  const errorArchivos =
    archivos.length > MAX_ARCHIVOS
      ? `Adjunta máximo ${MAX_ARCHIVOS} archivos`
      : archivos.reduce((suma, a) => suma + a.size, 0) > MAX_BYTES
        ? "Los archivos no deben pasar de 5 MB en total"
        : null;

  const form = useForm<Formulario>({
    initialValues: leerBorrador(),
    validate: {
      // nombre: (v) => (v.trim().length < 3 ? "Escribe tu nombre" : null),
      correo: (v) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
          ? null
          : "Escribe un correo válido",
      titulo: (v) =>
        v.trim().length < 5 ? "Escribe al menos 8 caracteres" : null,
      area: (v) => (v ? null : "Elige tu área"),
      otraArea: (v, datos) => {
        if (datos.area !== "Otra") return null;
        if (!v.trim()) return "Escribe tu área";
        const area = areaExistente(v, areas)
        return area ? `Ya existe: elige "${area}" en la lista` : null
        // return AREAS.some((a) => normalizar(a) === normalizar(v))
          // ? "Esa área ya está en la lista"
          // : null;
      },
      sistema: (v, datos) =>
        datos.tipo !== "sistema_nuevo" && !v.trim()
          ? "Indica el sistema"
          : null,
      problema: (v) => (v.trim().length < 10 ? "Describe un poco más" : null),
      afecta_sicoco: (v) => (v ? null : "Elige sí o no"),
    },
  });

  const valores = form.values;
  useEffect(() => {
    try {
      localStorage.setItem(BORRADOR, JSON.stringify(valores));
    } catch {
      // Sin almacenamiento local no hay borrador, pero el formulario funciona.
    }
  }, [valores]);

  const buscadas = palabras(valores.titulo);
  const parecidas = existentes
    .filter((s) => misFolios().includes(s.id))
    .filter(
      (s) => palabras(s.titulo).filter((p) => buscadas.includes(p)).length >= 2,
    )
    .slice(0, 3);

  function siguiente() {
    const errores = PASOS[paso].map(
      (campo) => form.validateField(campo).hasError,
    );
    if (paso === 1) errores.push(errorArchivos !== null);
    if (!errores.includes(true)) setPaso(paso + 1);
  }

  async function enviar() {
    let adjuntos: Adjunto[];
    try {
      adjuntos = await Promise.all(archivos.map(leerArchivo));
    } catch {
      notifications.show({
        color: "red",
        message: "No se pudo leer un archivo adjunto",
      });
      return;
    }
    const { nombre, otraArea, ...campos } = valores;
    const datos = {
      ...campos,
      area: valores.area === "Otra" ? otraArea.trim() : valores.area,
      correo: valores.correo.trim(),
      adjuntos,
      sistema: valores.tipo === "sistema_nuevo" ? "" : valores.sistema,
    };
    crear.mutate(
      { datos, solicitante: nombre.trim() || valores.correo.trim() },
      {
        onSuccess: (creada) => {
          guardarFolio(creada.id);
          form.setValues(VACIO);
          setArchivos([]);
          setPaso(0);
          setFolio(creada.id);
        },
      },
    );
  }

  const p = prioridad(valores);
  const cerrar = () => setFolio(null);

  return (
    <Stack maw={760} mx="auto">
      <Title order={2}>Nueva solicitud</Title>
      <Text size="sm" c="dimmed">
        Lo que escribas se guarda como borrador en este navegador.
      </Text>

      <Card withBorder padding="lg">
        <Stepper
          active={paso}
          onStepClick={setPaso}
          allowNextStepsSelect={false}
          size="sm"
        >
          <Stepper.Step label="Qué necesitas">
            <Stack mt="md">
              <Radio.Group
                label="Tipo de solicitud"
                value={valores.tipo}
                onChange={(v) => form.setFieldValue("tipo", v as Tipo)}
              >
                <SimpleGrid cols={{ base: 1, sm: 2 }} mt="xs">
                  {Object.entries(TIPOS).map(([valor, texto]) => (
                    <Radio key={valor} value={valor} label={texto} />
                  ))}
                </SimpleGrid>
              </Radio.Group>
              {/* <TextInput label="Tu nombre" {...form.getInputProps("nombre")} /> */}
              <TextInput
                type="email"
                label="Tu correo"
                placeholder="usuario@grupogallegos.mx"
                {...form.getInputProps("correo")}
              />
              <TextInput
                label="Título"
                placeholder="Ej. Reporte de ventas por sucursal"
                {...form.getInputProps("titulo")}
              />
              {parecidas.length > 0 && (
                <Alert color="yellow" title="Ya hay solicitudes parecidas">
                  {parecidas.map((s) => (
                    <div key={s.id}>
                      <Anchor
                        component={Link}
                        to={`/solicitudes/${s.id}`}
                        size="sm"
                      >
                        #{s.id} {s.titulo}
                      </Anchor>
                    </div>
                  ))}
                </Alert>
              )}
              <Select
                label="Tu área"
                data={areas}
                {...form.getInputProps("area")}
              />
              {valores.area === "Otra" && (
                <TextInput
                  label="¿Cuál es tu área?"
                  {...form.getInputProps("otraArea")}
                />
              )}
              {valores.tipo !== "sistema_nuevo" && (
                <TextInput
                  label="¿En qué sistema?"
                  {...form.getInputProps("sistema")}
                />
              )}
              <Radio.Group
                label="¿Afecta a SICOCO?"
                {...form.getInputProps("afecta_sicoco")}
              >
                <Group mt="xs">
                  <Radio value="si" label="Sí" />
                  <Radio value="no" label="No" />
                </Group>
              </Radio.Group>
            </Stack>
          </Stepper.Step>

          <Stepper.Step label="El problema">
            <Stack mt="md">
              <Textarea
                label={
                  valores.tipo === "falla"
                    ? "¿Qué pasa y cómo se reproduce?"
                    : "¿Qué problema tienes hoy?"
                }
                autosize
                minRows={4}
                {...form.getInputProps("problema")}
              />
              <Textarea
                label="¿Cómo lo resuelves mientras tanto?"
                autosize
                minRows={2}
                {...form.getInputProps("solucionActual")}
              />
              {/* <NumberInput
                label="¿A cuántas personas afecta?"
                min={1}
                allowDecimal={false}
                value={valores.personasAfectadas}
                onChange={(v) => form.setFieldValue('personasAfectadas', Number(v) || 1)}
              /> */}
              <Input.Wrapper
                label="Archivos adjuntos (opcional)"
                description={`Hasta ${MAX_ARCHIVOS} archivos, 5 MB en total`}
                error={errorArchivos ?? rechazado}
              >
                <Stack gap="xs" mt="xs">
                  {archivos.map((a, i) => (
                    <Group key={i} gap="xs" wrap="nowrap">
                      <IconPaperclip size={16} aria-hidden />
                      <Text size="sm">
                        {a.name} ({peso(a.size)})
                      </Text>
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        aria-label={`Eliminar ${a.name}`}
                        onClick={() => {
                          setRechazado(null);
                          setArchivos(archivos.filter((_, j) => j !== i));
                        }}
                      >
                        <IconTrash size={16} />
                      </ActionIcon>
                    </Group>
                  ))}
                  {archivos.length < MAX_ARCHIVOS && (
                    // La key reinicia el selector para poder volver a elegir el mismo archivo.
                    <FileButton
                      key={intentos}
                      accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv"
                      onChange={agregarArchivo}
                    >
                      {(props) => (
                        <Button
                          {...props}
                          disabled={totalBytes >= MAX_BYTES}
                          variant="default"
                          className="gg-archivos"
                          fullWidth
                          justify="flex-start"
                          leftSection={<IconPaperclip size={18} aria-hidden />}
                        >
                          {archivos.length ? "Agregar otro archivo" : "Seleccionar archivos"}
                        </Button>
                      )}
                    </FileButton>
                  )}
                  {archivos.length > 0 && (
                    <Text size="sm" c={errorArchivos ? "red" : "dimmed"}>
                      Total: {peso(archivos.reduce((t, a) => t + a.size, 0))} de 5 MB
                    </Text>
                  )}
                </Stack>
              </Input.Wrapper>
            </Stack>
          </Stepper.Step>

          <Stepper.Step label="Prioridad">
            <Stack mt="md">
              {(
                [
                  [
                    "impacto",
                    "¿Qué tanto afecta al trabajo?",
                    ["Poco", "Bastante", "Lo detiene"],
                  ],
                  [
                    "urgencia",
                    "¿Para cuándo lo necesitas?",
                    ["Puede esperar", "Este mes", "Ya"],
                  ],
                ] as const
              ).map(([campo, etiqueta, opciones]) => (
                <Radio.Group
                  key={campo}
                  label={etiqueta}
                  value={String(valores[campo])}
                  onChange={(v) =>
                    form.setFieldValue(campo, Number(v) as Nivel)
                  }
                >
                  <Group mt="xs">
                    {opciones.map((texto, i) => (
                      <Radio key={texto} value={String(i + 1)} label={texto} />
                    ))}
                  </Group>
                </Radio.Group>
              ))}
              <Alert color={p.color} title={`Prioridad sugerida: ${p.texto}`}>
                Sistemas puede ajustarla al revisar la solicitud.
              </Alert>
            </Stack>
          </Stepper.Step>
        </Stepper>

        <Group justify="space-between" mt="xl">
          <Button
            variant="default"
            disabled={paso === 0}
            onClick={() => setPaso(paso - 1)}
          >
            Atrás
          </Button>
          {paso < PASOS.length - 1 ? (
            <Button onClick={siguiente}>Siguiente</Button>
          ) : (
            <Button onClick={enviar} loading={crear.isPending}>
              Enviar solicitud
            </Button>
          )}
        </Group>
      </Card>

      <Modal
        opened={folio !== null}
        onClose={cerrar}
        centered
        size="sm"
        title="Solicitud enviada"
      >
        <Stack align="center" gap="xs">
          <svg
            className="gg-palomita"
            viewBox="0 0 52 52"
            width="96"
            height="96"
            aria-hidden
          >
            <circle cx="26" cy="26" r="24" pathLength="1" />
            <path d="M15 27l8 8 15-17" pathLength="1" />
          </svg>
          <Text size="sm" c="dimmed">
            Tu folio es
          </Text>
          <Text className="gg-folio" fz={44} fw={800} ff="heading" lh={1}>
            #{folio}
          </Text>
          <Text size="sm" ta="center">
            Guárdalo: con él y tu correo puedes consultar el avance.
          </Text>
          <Button mt="md" fullWidth onClick={cerrar}>
            Listo
          </Button>
          <Anchor component={Link} to="/seguimiento" size="sm">
            Ir a seguimiento
          </Anchor>
        </Stack>
      </Modal>
    </Stack>
  );
}
