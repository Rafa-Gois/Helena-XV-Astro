import type { ImageMetadata } from "astro";
import foto1 from "../assets/fotos/foto1.jpg";
import foto2 from "../assets/fotos/foto2.jpg";
import foto3 from "../assets/fotos/foto3.jpg";
import foto3Wide from "../assets/fotos/foto3_wide.jpg";
import foto4 from "../assets/fotos/foto4.jpg";
import foto5 from "../assets/fotos/foto5.jpg";
import foto6 from "../assets/fotos/foto6.jpg";
import foto7 from "../assets/fotos/foto7.jpg";
import foto8 from "../assets/fotos/foto8.jpg";

export type FotoItem = {
  src: ImageMetadata;
  alt: string;
  className: string;
};

export const fotos = {
  capa: {
    src: foto1,
    alt: "Helena de costas, com o vestido pink",
  },
  faixa: {
    src: foto3,
    alt: "Silhueta de Helena sobre fundo magenta",
  },
  faixaLarga: {
    src: foto3Wide,
    alt: "Silhueta de Helena sobre fundo magenta",
  },
  galeria: [
    {
      src: foto2,
      alt: "Helena de perfil, em preto e branco",
      className: "g g--tall pos-2",
    },
    {
      src: foto4,
      alt: "Helena sentada perto da janela, com plantas",
      className: "g pos-4",
    },
    {
      src: foto5,
      alt: "Helena na escada de metal, com o vestido inteiro",
      className: "g g--tall pos-5",
    },
    {
      src: foto7,
      alt: "Helena sorrindo em frente ao jardim vertical",
      className: "g g--tall pos-7",
    },
    {
      src: foto6,
      alt: "Helena em preto e branco, perto da janela",
      className: "g pos-6",
    },
    {
      src: foto8,
      alt: "Helena vista de cima, na escada em caracol",
      className: "g pos-8",
    },
  ] satisfies FotoItem[],
};
