-- Opção Supabase para o mural. Rode no SQL Editor do projeto.
-- Depois, em src/data/festa.ts, troque mural.adapter para "supabase"
-- e preencha PUBLIC_SUPABASE_URL e PUBLIC_SUPABASE_ANON_KEY.

create table if not exists public.recados (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(nome) between 1 and 40),
  mensagem text not null check (char_length(mensagem) between 1 and 400),
  criado_em timestamptz not null default now(),
  aprovado boolean not null default true,
  constraint recados_sem_spam check (
    mensagem !~* '(viagra|cialis|casino|bitcoin|crypto|airdrop)'
    and nome !~* '(viagra|cialis|casino|bitcoin|crypto|airdrop)'
  )
);

create index if not exists recados_criado_em_idx on public.recados (criado_em desc);

alter table public.recados enable row level security;

drop policy if exists "leitura publica dos aprovados" on public.recados;
create policy "leitura publica dos aprovados"
  on public.recados
  for select
  to anon, authenticated
  using (aprovado = true);

drop policy if exists "insercao anonima" on public.recados;
create policy "insercao anonima"
  on public.recados
  for insert
  to anon, authenticated
  with check (
    char_length(nome) between 1 and 40
    and char_length(mensagem) between 1 and 400
  );

-- Para moderar antes de publicar, troque o default:
--   alter table public.recados alter column aprovado set default false;
-- A família aprova (ou apaga) pelo painel do Supabase, com a service role.
-- O site só lista linhas com aprovado = true.
-- Não há política de update/delete para a chave anon.
