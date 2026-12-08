import { festa } from "../data/festa";

const DURACAO_MS = 6 * 3600e3;

function stamp(d: Date): string {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function intervalo() {
  const inicio = new Date(festa.dataISO);
  const fim = new Date(inicio.getTime() + DURACAO_MS);
  return { inicio, fim };
}

export function googleCalendarUrl(): string {
  const { inicio, fim } = intervalo();
  const title = `15 anos da ${festa.nome}`;
  const loc = `${festa.local.nome}, ${festa.local.endereco}, ${festa.local.cidade}`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${stamp(inicio)}/${stamp(fim)}`,
    location: loc,
    details: `Traje: ${festa.traje}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function icsBody(agora = new Date()): string {
  const { inicio, fim } = intervalo();
  const title = `15 anos da ${festa.nome}`;
  const loc = `${festa.local.nome}, ${festa.local.endereco}, ${festa.local.cidade}`;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//helena15//PT",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:helena15-${stamp(inicio)}@convite`,
    `DTSTAMP:${stamp(agora)}`,
    `DTSTART:${stamp(inicio)}`,
    `DTEND:${stamp(fim)}`,
    `SUMMARY:${title}`,
    `LOCATION:${loc.replace(/,/g, "\\,")}`,
    `DESCRIPTION:Traje: ${festa.traje}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
