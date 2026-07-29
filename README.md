# Carteles — imágenes a pantalla completa por QR

Cada imagen tiene su propia URL. Se genera el QR de esa URL (con
[`/qr`](https://juan-pablo-lopez.github.io/qr/)), se imprime, y al escanearlo el
celular abre el cartel a pantalla completa, en vertical, sobre negro: sin
encabezados, sin scroll, sin nada que estorbe.

- **Framework:** [Astro](https://astro.build) (salida estática, cero JavaScript
  en el visor)
- **Hosting:** Cloudflare Pages en `https://carteles.pages.dev/`, construido y
  desplegado con GitHub Actions
- **El QR no se genera aquí.** Este proyecto sólo despliega la imagen; el QR
  sale de `/qr` pegando la URL que muestra el índice.

---

## Agregar un cartel

```bash
cp mi-cartel.png src/carteles/valio-la-pena.png
```

Eso es todo. El nombre del archivo es la URL:

| Archivo                             | URL                                          |
| ----------------------------------- | -------------------------------------------- |
| `src/carteles/valio-la-pena.png`    | `https://carteles.pages.dev/valio-la-pena/`  |

Formatos aceptados: `.png`, `.jpg`, `.jpeg`, `.webp`, `.avif`.

Elige el nombre con cuidado: **una vez impreso el QR, renombrar el archivo rompe
ese QR** (la URL vieja cae en el 404). Usa minúsculas, guiones y sin acentos.

Si el título necesita acentos o signos —para la pestaña del navegador, el texto
alternativo y el índice— agrégalo en `src/data/carteles.ts`:

```ts
const titulos: Record<string, string> = {
  'valio-la-pena': '¿Valió la pena mirar el teléfono?',
};
```

Es opcional: sin entrada ahí, el título es el nombre del archivo humanizado.

---

## Desarrollo local

```bash
npm install        # una vez
npm run dev        # http://localhost:4321/  (recarga en caliente)
npm run build      # build estático → dist/
npm run preview    # sirve el build de producción
npm run check      # astro check (tipos)
```

Requiere Node 20+.

El índice en `/` lista los carteles con su URL completa y un botón para
copiarla. Es una página de trabajo: los QR nunca apuntan ahí.

---

## Cómo funciona

**Descubrimiento automático.** `src/data/carteles.ts` hace un
`import.meta.glob` de `src/carteles/*` y de ahí salen el slug, el título y los
metadatos de la imagen. `src/pages/[slug].astro` genera una página estática por
cada entrada. No hay lista que mantener sincronizada a mano.

**Las imágenes van en `src/`, no en `public/`.** Así pasan por el pipeline de
Astro: se convierten a WebP con `srcset` por ancho (el cartel de ejemplo baja de
2 MB a 186 kB), y de paso Astro conoce su ancho y alto reales, que se escriben
en el `<img>` para que no haya salto de layout mientras carga. El `srcset` se
recorta al ancho original del archivo: pedir más sería escalar hacia arriba.

**El visor.** `.visor` en `src/styles/global.css`:

- `min-height: 100svh` — `svh` es el viewport _más chico_ (con la barra del
  navegador visible). Así el cartel entra completo sin scroll y sin brincar
  cuando la barra se esconde al arrastrar. Con `dvh` la imagen cambiaría de
  tamaño a media lectura.
- `max-width` / `max-height` con `width: auto; height: auto` en lugar de
  `object-fit`: la proporción se respeta sin recortes ni deformación, cualquiera
  que sea la forma del cartel.
- Fondo negro y `theme-color: #000000` para que la barra del navegador se pierda
  contra el cartel.
- **El pinch-zoom queda habilitado** a propósito (no hay `user-scalable=no`),
  para poder acercarse a la letra chica.

**Metadatos.** Todas las páginas llevan `noindex, nofollow`: los carteles se
reparten por QR, no por buscador. Sí llevan etiquetas Open Graph, así que si
además compartes la URL por WhatsApp aparece el preview del cartel.

---

## Deploy

Push a `main` → GitHub Actions corre `astro check`, construye, verifica que se
generó al menos una página de cartel y despliega `dist/` a Cloudflare Pages con
`wrangler pages deploy`.

Ese último chequeo existe por una razón concreta: un build sin imágenes en
`src/carteles/` compila sin error y publicaría un sitio vacío, dejando en 404
todos los QR ya impresos.

### Configuración por única vez

El proyecto de Cloudflare Pages `carteles` ya está creado. Lo que falta si mueves
esto a un repo nuevo de GitHub son los dos **repository secrets** (Settings →
Secrets and variables → Actions):

| Secret                  | De dónde sale                                                       |
| ----------------------- | ------------------------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`  | Cloudflare → My Profile → API Tokens, plantilla "Edit Cloudflare Workers" (o un token con permiso `Cloudflare Pages: Edit`) |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare Dashboard → Workers & Pages → Account ID                 |

Deben ser secrets del *repositorio*, no de un *environment*: GitHub Free sólo
soporta environments en repos públicos.

### Deploy manual

```bash
npm run build
npx wrangler pages deploy dist --project-name=carteles --branch=main
```
