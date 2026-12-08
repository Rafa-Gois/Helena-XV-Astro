/**
 * Dados da festa. Troque aqui — data, local, traje, Pix e o mural.
 * As fotos ficam em src/assets/fotos/ (veja o README).
 */
export type MuralAdapter = "netlify" | "supabase" | "local";

export const festa = {
  nome: "Helena",
  idade: 15,

  /** Horário de Brasília. A contagem regressiva usa este instante. */
  dataISO: "2027-02-12T21:00:00-03:00",
  dataLabel: "12 de fevereiro de 2027",
  dataCurta: "12.02.2027",
  horario: "21h",
  horarioNota: "recepção dos convidados",

  local: {
    nome: "Buffet Espaço Paulista",
    endereco: "Rua Rosa das Neves, 8 – Tatuapé",
    cidade: "São Paulo/SP",
    /** Texto usado no mapa, no Google Maps e no Waze. */
    busca: "Buffet Espaço Paulista, Rua Rosa das Neves, 8, Tatuapé, São Paulo - SP",
  },

  traje: "Social completo",
  trajeNota: "capriche no brilho ✦",

  confirmacao: {
    ate: "03/02/2027",
    texto: "A assessora entrará em contato para confirmar sua presença até 03/02/2027.",
  },

  /**
   * Pix — a família ainda vai passar a chave e o nome.
   * Enquanto chave ou recebedor estiverem vazios, o site mostra um
   * placeholder tracejado e o botão fica "Chave Pix em breve".
   * banco é opcional.
   */
  pix: {
    chave: "",
    recebedor: "",
    banco: "",
  },

  /**
   * "netlify"  — padrão. Grava no endpoint /api/mural (Netlify Blobs, sem custo extra).
   * "supabase" — lê/grava direto no Supabase. Preencha o .env (veja o README).
   * "local"    — só neste navegador (localStorage). Serve para testar sem servidor.
   */
  mural: {
    adapter: "netlify" as MuralAdapter,
    maxNome: 40,
    maxMensagem: 400,
  },

  titulo: "Helena · 15 anos · 12.02.2027",
  descricao:
    "Você é nosso convidado para os 15 anos de Helena — sexta-feira, 12 de fevereiro de 2027, às 21h, no Buffet Espaço Paulista.",
  ogTitle: "Helena · 15 anos",
  ogDescricao: "Sexta-feira, 12 de fevereiro de 2027 · 21h · Buffet Espaço Paulista",
  temaCor: "#0d0a0c",
};

const TZ = "America/Sao_Paulo";
const party = new Date(festa.dataISO);

export const weekdayLong = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  timeZone: TZ,
}).format(party);

/** "sexta-feira" → partes de "Sexta" + "feira" para o hífen com a fonte do site. */
export function weekdayTitulo(): { antes: string; depois: string } {
  const titulo = weekdayLong.charAt(0).toLocaleUpperCase("pt-BR") + weekdayLong.slice(1);
  const i = titulo.indexOf("-");
  if (i === -1) return { antes: titulo, depois: "" };
  return { antes: titulo.slice(0, i), depois: titulo.slice(i + 1) };
}

/** "03/02/2027" → "03 · 02 · 2027" */
export function confirmacaoFormatada(): string {
  return festa.confirmacao.ate.split("/").join(" · ");
}

const busca = encodeURIComponent(festa.local.busca);

export const linksLocal = {
  mapa: `https://maps.google.com/maps?q=${busca}&z=16&hl=pt-BR&output=embed`,
  google: `https://www.google.com/maps/search/?api=1&query=${busca}`,
  waze: `https://waze.com/ul?q=${busca}&navigate=yes`,
};
