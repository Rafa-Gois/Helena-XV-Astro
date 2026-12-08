# Helena · 15 anos

Site da festa de 15 anos da Helena — sexta-feira, **12 de fevereiro de 2027, às 21h**, no Buffet Espaço Paulista (Rua Rosa das Neves, 8, Tatuapé, São Paulo). Traje social completo. Tema visual Victoria's Secret (rosa, listras, glam).

A página é estática. O único pedaço dinâmico é o mural de recados, num endpoint da própria Netlify (sem banco pago).

## Como rodar

Requer Node.js 22 ou mais novo.

```bash
npm install
npm run dev
```

Abre em `http://localhost:4321`.

```bash
npm run build    # gera dist/ e confere que o build passa
npm run preview  # serve o build
```

Para ver o mural com recados de exemplo (não são gravados): `http://localhost:4321/?demo=1`.

## Como trocar os dados

Tudo que a família costuma mudar está em [`src/data/festa.ts`](src/data/festa.ts): nome, data, horário, local, traje, texto da confirmação e Pix.

O texto da confirmação é só este — a assessora liga para os convidados; o site **não** publica telefone:

> A assessora entrará em contato para confirmar sua presença até 03/02/2027.

### Pix

`pix.chave` e `pix.recebedor` começam vazios de propósito. Enquanto estiverem vazios, o site mostra um placeholder tracejado e o botão fica **Chave Pix em breve**. `pix.banco` é opcional: se preencher, a linha do banco aparece.

```ts
pix: {
  chave: "helena@email.com", // ou CPF, celular, chave aleatória
  recebedor: "Nome como no banco",
  banco: "",
},
```

Salve o arquivo. No `npm run dev` a página atualiza sozinha.

## Como trocar as fotos

As fontes ficam em `src/assets/fotos/`:

| Arquivo | Onde entra |
| --- | --- |
| `foto1.jpg` | Capa |
| `foto2.jpg` | Galeria — perfil preto e branco |
| `foto3.jpg` | Faixa artística no celular |
| `foto3_wide.jpg` | Faixa artística no desktop |
| `foto4.jpg` … `foto8.jpg` | Galeria |

O Astro (`astro:assets`) gera WebP e JPEG nas larguras certas no build. Não precisa manter uma cópia `.webp` na pasta.

Dá para substituir os arquivos pelos mesmos nomes, ou rodar o script (precisa de Python 3 e Pillow: `pip install pillow`):

```bash
./trocar_fotos.sh capa.jpg perfil.jpg silhueta.jpg janela.jpg escada.jpg extra6.jpg extra7.jpg extra8.jpg
```

São no mínimo 5 fotos e no máximo 8. A terceira vira também a faixa larga (`foto3_wide.jpg`). O enquadramento fino (`object-position`) está em `src/styles/global.css`, nas classes `.pos-2`, `.pos-4` etc.

Os textos alternativos das fotos estão em [`src/data/fotos.ts`](src/data/fotos.ts).

## Mural de recados

O formulário fica na página. O adaptador ativo é `festa.mural.adapter` em `src/data/festa.ts`.

### Netlify (padrão, sem custo extra)

`adapter: "netlify"`. O navegador fala com `GET` e `POST /api/mural`.

- Na Netlify, os recados ficam no **Netlify Blobs** (incluso na hospedagem; não precisa criar banco nem conta em outro serviço).
- No `npm run dev`, o adaptador sobe um Blobs local. O endpoint usa o mesmo código da produção, e os recados ficam em `.netlify/` (não vão para o git). Dá para testar o mural sem publicar.
- Se o endpoint rodar sem o ambiente da Netlify, ele grava em `.data/recados.json`, também fora do git.

Moderação básica, feita no endpoint:

- campo escondido (honeypot) — se vier preenchido, a mensagem é descartada;
- espera mínima de cerca de 1 segundo depois que a página abre;
- limite de tamanho (40 no nome, 400 na mensagem);
- no máximo um link;
- bloqueio de alguns termos óbvios de spam;
- não aceita o mesmo nome + mensagem duas vezes;
- limite por visitante: 1 recado a cada 20 segundos, 5 por hora, 12 por dia.

Para apagar um recado que tenha passado, defina `MURAL_MOD_TOKEN` (veja [`.env.example`](.env.example)) e use o `id` que aparece em `GET /api/mural`:

```bash
curl -X DELETE https://SEU-SITE/api/mural \
  -H "content-type: application/json" \
  -H "x-mod-token: $MURAL_MOD_TOKEN" \
  -d '{"id":"UUID-DO-RECADO"}'
```

Sem o token, essa rota responde que a moderação não está configurada. O token nunca vai para o navegador.

### Supabase (opcional)

Se preferir um banco próprio:

1. Crie um projeto grátis no Supabase e rode [`supabase/schema.sql`](supabase/schema.sql) no SQL Editor.
2. Em `src/data/festa.ts`, mude `mural.adapter` para `"supabase"`.
3. Copie `.env.example` para `.env` e preencha `PUBLIC_SUPABASE_URL` e `PUBLIC_SUPABASE_ANON_KEY`. Na Netlify, cadastre as mesmas variáveis. Não use a service role no site.
4. A leitura pública só devolve recados com `aprovado = true`. Para segurar cada recado até alguém da família aprovar, troque o default da coluna para `false` (o comentário no SQL explica). Aprovar ou apagar é pelo painel do Supabase.

A chave anon é pública por desenho; as regras da tabela é que limitam o que ela pode fazer. Mesmo assim ela fica só em variável de ambiente, nunca no código.

### Só neste navegador

`adapter: "local"` guarda no `localStorage`. Cada convidado só vê o que escreveu naquele aparelho. Serve para demonstrar o formulário, não para a festa.

## Publicar na Netlify

O repositório já vem com [`netlify.toml`](netlify.toml) e o adaptador `@astrojs/netlify`.

1. Na Netlify: **Add new site → Import an existing project** e escolha este repositório.
2. A Netlify lê o `netlify.toml`:
   - comando: `npm run build`
   - pasta publicada: `dist`
   - Node 22
3. O build gera o HTML estático e a função do `/api/mural`. Não é preciso configurar a função à mão.
4. (Opcional) Em **Site configuration → Environment variables**, crie `MURAL_MOD_TOKEN` com uma frase longa. Se for usar Supabase, crie também `PUBLIC_SUPABASE_URL` e `PUBLIC_SUPABASE_ANON_KEY`.
5. Publique. O mapa, o Google Agenda e o arquivo `convite.ics` (iPhone / Outlook) já saem no site.

Quando o domínio estiver definido, dá para colocar `site: "https://seu-dominio"` em `astro.config.mjs` para a imagem de compartilhamento (`og:image`) sair com URL absoluta. Sem isso, a meta usa o caminho da foto (`/_astro/...`), que os apps de mensagem resolvem a partir do domínio da página.
