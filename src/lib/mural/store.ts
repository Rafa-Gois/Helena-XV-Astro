import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { getStore, type Store } from "@netlify/blobs";
import { mesmaMensagem, type RecadoLimpo } from "./validate";

export type Recado = RecadoLimpo & {
  id: string;
  criado_em: string;
};

type DB = {
  recados: Recado[];
  rates: Record<string, number[]>;
};

const STORE = "helena15-mural";
const KEY = "db";
const MAX = 500;
const SEGUNDOS = 20_000;
const HORA = 3_600_000;
const DIA = 24 * HORA;

export class MuralError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

function emptyDb(): DB {
  return { recados: [], rates: {} };
}

function asDb(value: unknown): DB {
  if (!value || typeof value !== "object") return emptyDb();
  const raw = value as Partial<DB>;
  const recados = Array.isArray(raw.recados)
    ? raw.recados.filter(
        (item): item is Recado =>
          !!item &&
          typeof item === "object" &&
          typeof item.id === "string" &&
          typeof item.nome === "string" &&
          typeof item.mensagem === "string" &&
          typeof item.criado_em === "string",
      )
    : [];
  const rates: Record<string, number[]> = {};
  if (raw.rates && typeof raw.rates === "object") {
    for (const [ip, times] of Object.entries(raw.rates)) {
      if (Array.isArray(times)) rates[ip] = times.filter((n) => typeof n === "number");
    }
  }
  return { recados, rates };
}

function hashIp(ip: string): string {
  return createHash("sha256").update(`helena15|${ip}`).digest("hex").slice(0, 24);
}

function aplicar(db: DB, recado: RecadoLimpo, ipHash: string, agora: number): Recado {
  const recentes = (db.rates[ipHash] ?? []).filter((t) => agora - t < DIA);
  if (recentes.some((t) => agora - t < SEGUNDOS)) {
    throw new MuralError("Espere um instante antes de enviar outro recado.", 429);
  }
  if (recentes.filter((t) => agora - t < HORA).length >= 5) {
    throw new MuralError("Você já enviou vários recados. Tente mais tarde.", 429);
  }
  if (recentes.length >= 12) {
    throw new MuralError("Você já enviou vários recados. Tente mais tarde.", 429);
  }
  if (db.recados.some((item) => mesmaMensagem(item, recado))) {
    throw new MuralError("Esse recado já está no mural.", 409);
  }

  const item: Recado = {
    id: crypto.randomUUID(),
    nome: recado.nome,
    mensagem: recado.mensagem,
    criado_em: new Date(agora).toISOString(),
  };
  db.recados.unshift(item);
  db.recados = db.recados.slice(0, MAX);
  db.rates[ipHash] = [...recentes, agora];
  return item;
}

function emNetlify(): boolean {
  return Boolean(process.env.NETLIFY || process.env.NETLIFY_BLOBS_CONTEXT || process.env.NETLIFY_LOCAL);
}

const FILE = join(process.cwd(), ".data", "recados.json");
let fila: Promise<unknown> = Promise.resolve();

function comArquivo<T>(fn: (db: DB) => Promise<T> | T): Promise<T> {
  const run = fila.then(async () => {
    let db = emptyDb();
    try {
      db = asDb(JSON.parse(await readFile(FILE, "utf8")));
    } catch {
      db = emptyDb();
    }
    const result = await fn(db);
    await mkdir(join(process.cwd(), ".data"), { recursive: true });
    await writeFile(FILE, JSON.stringify(db));
    return result;
  });
  fila = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function comBlobs<T>(fn: (db: DB) => T): Promise<T> {
  let store: Store;
  try {
    store = getStore({ name: STORE, consistency: "strong" });
  } catch (err) {
    console.error("Netlify Blobs indisponível", err);
    throw new MuralError("O mural está temporariamente indisponível.", 503);
  }

  for (let tentativa = 0; tentativa < 5; tentativa++) {
    let current: { data: unknown; etag?: string } | null = null;
    try {
      current = await store.getWithMetadata(KEY, { type: "json", consistency: "strong" });
    } catch (err) {
      console.error("Falha ao ler o mural", err);
      throw new MuralError("O mural está temporariamente indisponível.", 503);
    }
    const db = asDb(current?.data);
    const result = fn(db);
    try {
      const escrito = !current
        ? await store.setJSON(KEY, db, { onlyIfNew: true })
        : current.etag
          ? await store.setJSON(KEY, db, { onlyIfMatch: current.etag })
          : await store.setJSON(KEY, db);
      if (escrito.modified) return result;
    } catch (err) {
      console.error("Falha ao gravar o mural", err);
      throw new MuralError("O mural está temporariamente indisponível.", 503);
    }
  }
  throw new MuralError("Não foi possível enviar agora. Tente de novo.", 503);
}

async function alterar<T>(fn: (db: DB) => T): Promise<T> {
  if (emNetlify()) return comBlobs(fn);
  return comArquivo(fn);
}

export async function listarRecados(): Promise<Recado[]> {
  if (emNetlify()) {
    try {
      const store = getStore({ name: STORE, consistency: "strong" });
      const data = await store.get(KEY, { type: "json", consistency: "strong" });
      return asDb(data).recados;
    } catch (err) {
      console.error("Falha ao listar o mural", err);
      throw new MuralError("O mural está temporariamente indisponível.", 503);
    }
  }
  return comArquivo((db) => db.recados.slice());
}

export function adicionarRecado(recado: RecadoLimpo, ip: string, agora = Date.now()): Promise<Recado> {
  return alterar((db) => aplicar(db, recado, hashIp(ip || "local"), agora));
}

export function apagarRecado(id: string): Promise<boolean> {
  return alterar((db) => {
    const antes = db.recados.length;
    db.recados = db.recados.filter((item) => item.id !== id);
    return db.recados.length !== antes;
  });
}
