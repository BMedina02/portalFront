import { Button, Group, Modal, Text } from "@mantine/core";
import { useState } from "react";
import type { Adjunto } from "../types";

const sePuedeVer = (url: string) =>
  /^data:(image\/|application\/pdf|text\/plain)/.test(url);

export function Adjuntos({ adjuntos }: { adjuntos: Adjunto[] }) {
  const [abierto, setAbierto] = useState<Adjunto | null>(null);
  return (
    <>
      {adjuntos.map((a, i) => (
        <Group key={i} gap="xs">
          <Text size="sm">{a.nombre}</Text>
          {sePuedeVer(a.url) && (
            <Button size="xs" variant="light" onClick={() => setAbierto(a)}>
              Ver
            </Button>
          )}
          <Button
            size="xs"
            variant="subtle"
            component="a"
            href={a.url}
            download={a.nombre}
          >
            Descargar
          </Button>
        </Group>
      ))}
      <Modal
        opened={abierto !== null}
        onClose={() => setAbierto(null)}
        title={abierto?.nombre}
        size="xl"
      >
        {abierto?.url.startsWith("data:image/") ? (
          <img
            src={abierto.url}
            alt={abierto.nombre}
            style={{ maxWidth: "100%" }}
          />
        ) : (
          <iframe
            src={abierto?.url}
            title={abierto?.nombre}
            width="100%"
            height="600"
          />
        )}
      </Modal>
    </>
  );
}
