# Helena · 15 anos

Site da festa de 15 anos da Helena — sexta-feira, **12 de fevereiro de 2027, às 21h**, no Buffet Espaço Paulista (Rua Rosa das Neves, 8, Tatuapé, São Paulo). Traje social completo. Tema visual Victoria's Secret (rosa, listras, glam).

A página é 100% estática, servida como assets do Cloudflare Workers — sem servidor e sem banco de dados. O mural de recados guarda as mensagens apenas no navegador de cada convidado.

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

Sem servidor e sem banco de dados: o formulário valida o recado no navegador e grava no `localStorage` daquele aparelho (chave `helena15_mural_v1`).

Cada convidado só vê o que escreveu naquele navegador — **não é um mural compartilhado** entre convidados. Serve para demonstrar o formulário; compartilhar recados exigiria um armazenamento externo (Cloudflare KV/D1, Supabase etc.), que ficou de fora por decisão do projeto.

Validação básica, feita na hora do envio:

- campo escondido (honeypot) — se vier preenchido, o envio é ignorado;
- espera mínima de cerca de 1 segundo depois que a página abre;
- limite de tamanho (40 no nome, 400 na mensagem) e de linhas;
- no máximo um link;
- bloqueio de alguns termos óbvios de spam;
- não aceita o mesmo nome + mensagem duas vezes.

Para ver uma demonstração com recados de exemplo (não são gravados): `http://localhost:4321/?demo=1`.

Não existe exclusão remota de recados — cada um fica apenas no navegador de quem escreveu.

## Publicar no Cloudflare Workers

O site é um worker só de assets estáticos: o [`wrangler.toml`](wrangler.toml) aponta para a pasta `dist/`, sem script de servidor e sem banco de dados. O [`public/_headers`](public/_headers) mantém o cache imutável das fontes e o download do `convite.ics`.

1. `npm install` e `npm run build`;
2. uma vez só, faça login: `npx wrangler login`;
3. publique com `npm run deploy` (ou `npx wrangler deploy`).

Pelo painel também dá: Workers & Pages → Create → conecte este repositório, com build command `npm run build` e deploy command `npx wrangler deploy`. O mapa, o Google Agenda e o arquivo `convite.ics` (iPhone / Outlook) já saem no site.

Quando o domínio estiver definido, dá para colocar `site: "https://seu-dominio"` em `astro.config.mjs` para a imagem de compartilhamento (`og:image`) sair com URL absoluta. Sem isso, a meta usa o caminho da foto (`/_astro/...`), que os apps de mensagem resolvem a partir do domínio da página.
