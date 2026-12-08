import type { APIRoute } from "astro";
import { adicionarRecado, apagarRecado, listarRecados, MuralError } from "../../lib/mural/store";
import { validarRecado } from "../../lib/mural/validate";

export const prerender = false;

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

function ipDe(request: Request, clientAddress: string | undefined): string {
  if (clientAddress) return clientAddress;
  return (
    request.headers.get("x-nf-client-connection-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local"
  );
}

function origemConfiavel(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("host");
  if (!host) return false;
  return origin === `https://${host}` || origin === `http://${host}`;
}

export const GET: APIRoute = async () => {
  try {
    const recados = await listarRecados();
    return json(recados);
  } catch (err) {
    if (err instanceof MuralError) return json({ ok: false, error: err.message }, err.status);
    console.error(err);
    return json({ ok: false, error: "O mural está temporariamente indisponível." }, 503);
  }
};

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!origemConfiavel(request)) return json({ ok: false, error: "Origem não permitida." }, 403);

  let raw = "";
  try {
    raw = await request.text();
  } catch {
    return json({ ok: false, error: "Não foi possível ler o recado." }, 400);
  }
  if (raw.length > 4000) return json({ ok: false, error: "Recado grande demais." }, 400);

  let body: Record<string, unknown>;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("json");
    body = parsed as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: "Não foi possível ler o recado." }, 400);
  }

  const validado = validarRecado(body);
  if (!validado.ok) {
    if (validado.silencioso) return json({ ok: true });
    return json({ ok: false, error: validado.error }, validado.status);
  }

  let ip = "local";
  try {
    ip = ipDe(request, clientAddress);
  } catch {
    ip = ipDe(request, undefined);
  }

  try {
    const item = await adicionarRecado(validado.recado, ip);
    return json({ ok: true, item }, 201);
  } catch (err) {
    if (err instanceof MuralError) return json({ ok: false, error: err.message }, err.status);
    console.error(err);
    return json({ ok: false, error: "Não foi possível enviar agora. Tente de novo." }, 500);
  }
};

export const DELETE: APIRoute = async ({ request }) => {
  const token = process.env.MURAL_MOD_TOKEN ?? "";
  if (!token) return json({ ok: false, error: "Moderação por token não está configurada." }, 404);
  if (request.headers.get("x-mod-token") !== token) {
    return json({ ok: false, error: "Não autorizado." }, 401);
  }

  let id = "";
  try {
    const body = (await request.json()) as { id?: unknown };
    id = typeof body.id === "string" ? body.id : "";
  } catch {
    id = "";
  }
  if (!id) return json({ ok: false, error: "Informe o id do recado." }, 400);

  try {
    const apagou = await apagarRecado(id);
    if (!apagou) return json({ ok: false, error: "Recado não encontrado." }, 404);
    return json({ ok: true });
  } catch (err) {
    if (err instanceof MuralError) return json({ ok: false, error: err.message }, err.status);
    console.error(err);
    return json({ ok: false, error: "Não foi possível apagar agora." }, 500);
  }
};
