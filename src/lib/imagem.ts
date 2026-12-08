import { getImage } from "astro:assets";
import type { ImageMetadata } from "astro";

export type ImagemOtimizada = {
  webp: string;
  jpeg: string;
  fallback: string;
  width: number;
  height: number;
};

/** Gera srcset WebP + JPEG com astro:assets, sem ampliar além do arquivo original. */
export async function otimizar(
  src: ImageMetadata,
  wanted: number[],
  quality = 82,
): Promise<ImagemOtimizada> {
  const widths = [
    ...new Set(wanted.filter((w) => w > 0 && w < src.width).concat(src.width)),
  ].sort((a, b) => a - b);

  const webps = await Promise.all(
    widths.map((width) => getImage({ src, width, format: "webp", quality })),
  );
  const jpegs = await Promise.all(
    widths.map((width) =>
      getImage({ src, width, format: "jpeg", quality: Math.min(quality + 4, 90) }),
    ),
  );

  const srcset = (imgs: Awaited<ReturnType<typeof getImage>>[], fallbackWidths: number[]) =>
    imgs
      .map((img, i) => {
        const w = Number(img.attributes.width ?? fallbackWidths[i]);
        return `${img.src} ${w}w`;
      })
      .join(", ");

  const last = jpegs[jpegs.length - 1];
  if (!last) throw new Error("Nenhuma variação de imagem foi gerada.");

  return {
    webp: srcset(webps, widths),
    jpeg: srcset(jpegs, widths),
    fallback: last.src,
    width: src.width,
    height: src.height,
  };
}
