import { festa } from "../../data/festa";

const URL_RE = /(?:https?:\/\/|www\.)/gi;
const SPAM_RE =
  /\b(viagra|cialis|casino|bitcoin|crypto|airdrop|seo\s*service|forex)\b/i;

export type RecadoLimpo = {
  nome: string;
  mensagem: string;
};

export type Validacao =
  | { ok: true; recado: RecadoLimpo }
  | { ok: false; status: number; error: string; silencioso?: boolean };

function limpar(valor: unknown): string {
  return String(valor ?? "")
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u200B-\u200D\uFEFF]/g, "")
    .replace(/\r\n/g, "\n")
    .trim();
}

/**
 * Moderação básica, sem serviço pago: honeypot, tempo mínimo,
 * tamanho, excesso de links e uma lista curta de spam.
 * `ts` é o instante em que o formulário abriu (ms).
 */
export function validarRecado(body: Record<string, unknown>, agora = Date.now()): Validacao {
  if (limpar(body.site)) {
    return { ok: false, status: 200, error: "", silencioso: true };
  }

  const ts = Number(body.ts);
  if (!Number.isFinite(ts)) {
    return {
      ok: false,
      status: 400,
      error: "Atualize a página e tente de novo.",
    };
  }
  const idade = agora - ts;
  if (idade < 1200) {
    return { ok: false, status: 400, error: "Espere um instante e envie de novo." };
  }
  if (idade > 7 * 24 * 3600 * 1000 || idade < -60_000) {
    return { ok: false, status: 400, error: "Atualize a página e tente de novo." };
  }

  const nome = limpar(body.nome).slice(0, festa.mural.maxNome);
  let mensagem = limpar(body.mensagem);
  const linhas = mensagem.split("\n");
  if (linhas.length > 8) mensagem = linhas.slice(0, 8).join("\n");
  mensagem = mensagem.slice(0, festa.mural.maxMensagem);

  if (!nome || !mensagem) {
    return { ok: false, status: 400, error: "Preencha seu nome e a mensagem." };
  }

  const links = mensagem.match(URL_RE)?.length ?? 0;
  if (links > 1 || SPAM_RE.test(nome) || SPAM_RE.test(mensagem)) {
    return {
      ok: false,
      status: 400,
      error: "Esse recado parece spam. Tente de novo sem vários links.",
    };
  }

  return { ok: true, recado: { nome, mensagem } };
}

export function mesmaMensagem(a: { nome: string; mensagem: string }, b: { nome: string; mensagem: string }): boolean {
  const norm = (s: string) => s.normalize("NFKC").toLocaleLowerCase("pt-BR").replace(/\s+/g, " ").trim();
  return norm(a.nome) === norm(b.nome) && norm(a.mensagem) === norm(b.mensagem);
}
