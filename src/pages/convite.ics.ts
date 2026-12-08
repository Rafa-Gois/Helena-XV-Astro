import type { APIRoute } from "astro";
import { icsBody } from "../lib/calendario";

export const prerender = true;

export const GET: APIRoute = () =>
  new Response(icsBody(), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="helena-15-anos.ics"',
    },
  });
