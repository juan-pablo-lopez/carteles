import type { ImageMetadata } from 'astro';

/**
 * Títulos legibles por slug. El slug es el nombre del archivo sin extensión.
 * Un cartel que no aparezca aquí usa su nombre de archivo humanizado, así que
 * esta tabla es opcional: sirve para acentos y signos que un nombre de archivo
 * no puede llevar.
 */
const titulos: Record<string, string> = {
  'valio-la-pena': '¿Valió la pena mirar el teléfono?',
};

/**
 * Descubre los carteles solos. Para agregar uno: copia la imagen a
 * `src/carteles/` y ya — de ahí salen la ruta, la URL y el índice.
 *
 * Van en `src/` y no en `public/` a propósito: así pasan por el pipeline de
 * imágenes de Astro (WebP + srcset) y de paso obtenemos su ancho y alto reales
 * sin escribirlos a mano.
 */
const archivos = import.meta.glob<{ default: ImageMetadata }>(
  '../carteles/*.{png,jpg,jpeg,webp,avif}',
  { eager: true },
);

export interface Cartel {
  /** Nombre del archivo sin extensión; es también la ruta: /<slug>/ */
  slug: string;
  titulo: string;
  imagen: ImageMetadata;
}

/** "valio-la-pena" -> "Valio la pena" */
function humanizar(slug: string): string {
  const texto = slug.replace(/[-_]+/g, ' ').trim();
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export const carteles: Cartel[] = Object.entries(archivos)
  .map(([ruta, modulo]) => {
    const slug = ruta.split('/').pop()!.replace(/\.[^.]+$/, '');
    return {
      slug,
      titulo: titulos[slug] ?? humanizar(slug),
      imagen: modulo.default,
    };
  })
  .sort((a, b) => a.slug.localeCompare(b.slug, 'es'));
