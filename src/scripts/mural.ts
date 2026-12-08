import { mesmaMensagem, validarRecado } from "../lib/mural/validate";

type Item = {
  id?: string;
  nome: string;
  mensagem: string;
  criado_em: string;
  ex?: boolean;
};

const form = document.querySelector<HTMLFormElement>("#mural-form");
const list = document.querySelector<HTMLElement>("#mural-list");
const status = document.querySelector<HTMLElement>(".mural__status");
if (form && list && status) {
  const adapter = form.dataset.adapter || "netlify";
  const maxMsg = Number(form.dataset.maxMensagem || 400);
  const ta = form.querySelector<HTMLTextAreaElement>("[name=mensagem]");
  const count = form.querySelector<HTMLElement>(".count");
  const dateFmt = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" });
  const aberto = Date.now();
  const tsInput = form.querySelector<HTMLInputElement>("[name=ts]");
  if (tsInput) tsInput.value = String(aberto);

  const demo: Item[] = new URLSearchParams(location.search).has("demo")
    ? [
        {
          nome: "Tia Marta",
          mensagem: "Helena, que essa nova fase seja linda como você. Te amamos!",
          criado_em: "2026-11-28T12:00:00Z",
          ex: true,
        },
        {
          nome: "Bia",
          mensagem: "Amigaaa, já tô contando os dias pra essa festa! 💖",
          criado_em: "2026-11-27T12:00:00Z",
          ex: true,
        },
        {
          nome: "Vô Antônio",
          mensagem: "Minha neta querida, quinze anos de muito orgulho.",
          criado_em: "2026-11-26T12:00:00Z",
          ex: true,
        },
      ]
    : [];

  function render(items: Item[]) {
    list.replaceChildren();
    if (!items.length) {
      const li = document.createElement("li");
      li.className = "mural__empty";
      li.textContent = "Seja o primeiro a deixar um recado ✦";
      list.append(li);
      return;
    }
    for (const item of items) {
      const li = document.createElement("li");
      li.className = item.ex ? "msg msg--exemplo" : "msg";
      const p = document.createElement("p");
      p.textContent = item.mensagem;
      const footer = document.createElement("footer");
      const b = document.createElement("b");
      b.textContent = item.nome;
      const time = document.createElement("time");
      time.dateTime = item.criado_em;
      const quando = new Date(item.criado_em);
      time.textContent = Number.isNaN(quando.getTime()) ? "" : dateFmt.format(quando);
      footer.append(b, time);
      li.append(p, footer);
      list.append(li);
    }
  }

  const supabaseEnv = () => {
    const url = (import.meta.env.PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
    const key = import.meta.env.PUBLIC_SUPABASE_ANON_KEY || "";
    if (!url || !key) {
      throw new Error("Configure PUBLIC_SUPABASE_URL e PUBLIC_SUPABASE_ANON_KEY.");
    }
    return { url, key };
  };

  async function listar(): Promise<Item[]> {
    if (adapter === "local") {
      try {
        return JSON.parse(localStorage.getItem("helena15_mural_v1") || "[]") as Item[];
      } catch {
        return [];
      }
    }
    if (adapter === "supabase") {
      const { url, key } = supabaseEnv();
      const r = await fetch(
        `${url}/rest/v1/recados?select=id,nome,mensagem,criado_em&aprovado=eq.true&order=criado_em.desc&limit=500`,
        { headers: { apikey: key, Authorization: `Bearer ${key}` } },
      );
      if (!r.ok) throw new Error("list");
      return (await r.json()) as Item[];
    }
    const r = await fetch("/api/mural");
    const data = (await r.json().catch(() => null)) as unknown;
    if (!r.ok || !Array.isArray(data)) throw new Error("list");
    return data as Item[];
  }

  async function enviar(nome: string, mensagem: string) {
    if (adapter === "local") {
      const all = await listar();
      if (all.some((item) => mesmaMensagem(item, { nome, mensagem }))) {
        throw new Error("Esse recado já está no mural.");
      }
      const item: Item = {
        id: Date.now().toString(36),
        nome,
        mensagem,
        criado_em: new Date().toISOString(),
      };
      all.unshift(item);
      localStorage.setItem("helena15_mural_v1", JSON.stringify(all.slice(0, 500)));
      return;
    }
    if (adapter === "supabase") {
      const { url, key } = supabaseEnv();
      const r = await fetch(`${url}/rest/v1/recados`, {
        method: "POST",
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({ nome, mensagem }),
      });
      if (!r.ok) throw new Error("Não foi possível enviar agora. Tente de novo.");
      return;
    }
    const r = await fetch("/api/mural", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome,
        mensagem,
        site: new FormData(form).get("site") || "",
        ts: tsInput?.value || aberto,
      }),
    });
    const data = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (!r.ok || data.ok === false) {
      throw new Error(data.error || "Não foi possível enviar agora. Tente de novo.");
    }
  }

  async function desenhar() {
    try {
      const items = (await listar()).concat(demo);
      render(items);
    } catch (err) {
      render(demo);
      status.textContent =
        err instanceof Error && err.message.startsWith("Configure")
          ? err.message
          : "Não foi possível carregar o mural agora.";
    }
  }

  ta?.addEventListener("input", () => {
    if (count && ta) count.textContent = `${ta.value.length}/${maxMsg}`;
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (String(new FormData(form).get("site") || "")) return;

    const bruto = Object.fromEntries(new FormData(form));
    const validado = validarRecado(bruto);
    if (!validado.ok) {
      if (!validado.silencioso) status.textContent = validado.error;
      return;
    }

    const btn = form.querySelector("button");
    if (btn) btn.disabled = true;
    status.textContent = "";
    try {
      await enviar(validado.recado.nome, validado.recado.mensagem);
      form.reset();
      if (tsInput) tsInput.value = String(aberto);
      if (count) count.textContent = `0/${maxMsg}`;
      status.textContent = "Recado enviado! Obrigada pelo carinho ✦";
      await desenhar();
    } catch (err) {
      status.textContent =
        err instanceof Error && err.message
          ? err.message
          : "Não foi possível enviar agora. Tente de novo.";
    }
    if (btn) btn.disabled = false;
  });

  void desenhar();
}
