# VARENN — Fashion Commerce Experience

**▶ Demo en vivo:** https://varenn-six.vercel.app

![Captura de la demo](docs/screenshot.png)

Demo funcional de una tienda de indumentaria de alta gama: comercio electrónico, diseño editorial, video cinematográfico interactivo y cambio de color de prendas sobre video. La marca **VARENN** es provisional y se reemplaza desde un archivo central.

**Stack:** Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · GSAP + ScrollTrigger · Motion · Zustand · Lucide · HTML5 Video · WebGL (solo para el recolor de prendas) · Playwright.

No depende de servicios externos ni de APIs pagas. Está lista para desplegarse en Vercel.

---

## 1. Ejecutar la demo

Requisitos: Node 20 o superior.

```bash
npm install
npm run dev          # http://localhost:3000
```

Producción local:

```bash
npm run build
npm start
```

Verificación completa (TypeScript + lint + build):

```bash
npm run check
```

Tests end-to-end (Playwright levanta su propio servidor; primero hay que correr `npm run build`):

```bash
npx playwright install chromium     # la primera vez
npm run test:e2e                    # Chromium escritorio (1440) + móvil (390)
npx playwright install firefox webkit
npm run test:e2e:engines            # Firefox, WebKit (Safari) y Safari móvil
```

---

## 2. Qué incluye

| Sección | Componente | Notas |
|---|---|---|
| Apertura con film por scroll | `ScrollCinematic` + `HeroIntro` | La home abre con el título "FORM follows IDENTITY." sobre el video de estudio. Al bajar, el título se retira y el modelo gira (de espalda a frente) al ritmo del scroll, con 4 capítulos hasta "Explorar productos" (ver §5). En vertical el video llena la pantalla; en horizontal es una columna central sobre una placa desenfocada de su propio poster. El encabezado detecta el contraste de la sección (`data-nav="dark" / "light"`). `CinematicHero` (hero con video en loop) queda disponible como alternativa. |
| Remeras | `ProductVideoShowcase` + `VideoColorSelector` | Cambio de color de la prenda sobre video (ver §4). |
| Camperas | `JacketCampaign` | Composición de campaña: tipografía gigante con parallax, video central, detalles fotográficos, fondo que toma el tono del video y ficha integrada. Los colores fotografiados (oliva, arena) aparecen con un fundido sobre el video, con la etiqueta "foto de campaña". |

| Catálogo | `/shop` · `ShopView` · `ProductCard` | 15 productos, filtros por categoría, color, talle, precio y favoritos, y ordenamiento por novedades o precio. Los filtros se sincronizan con la URL. |
| Ficha de producto | `/product/[slug]` · `ProductGallery` · `ProductDetail` | Galería multimedia con video, variantes que actualizan stock, medios y carrito, guía de talles, materiales, cuidados, envíos, relacionados y barra de compra fija en móvil. |
| Carrito | `CartDrawer` (Zustand + `localStorage`) | Cantidades, talles y colores en líneas separadas, cupones, barra hacia el envío gratis y persistencia. |
| Checkout | `/checkout` · `Checkout` | Contacto, entrega, pago de demostración, confirmación y pedido por WhatsApp. No procesa pagos reales. |

Cupones de demostración: `VARENN10` (10 %), `STUDIO01` (ARS 15.000 de descuento) y `ENVIOGRATIS`.

---

## 3. Dónde se configura todo

```
src/config/
  brand.ts     marca, textos del hero, contacto, redes, paleta, moneda, envíos, cupones, navegación
  catalog.ts   productos, categorías, colores, talles, stock, precios
  media.ts     rutas y parámetros de TODOS los videos e imágenes de las secciones
  content.ts   textos editoriales de la home (manifiesto, remeras, campaña, capítulos del film)
src/app/globals.css   tokens de diseño (paleta, tipografías, easing) — espejo de brand.palette
```

Para adaptar la plantilla a otra tienda alcanza con editar estos cuatro archivos y reemplazar los medios.

### Modificar productos

Cada producto de `src/config/catalog.ts` tiene nombre, categoría, precio, descripción, material, cuidados, calce, etiquetas, talles, fecha (para "Novedades") y una lista de **variantes de color**:

```ts
{
  id: "negro", name: "Negro", hex: "#171717",
  mode: "still",                      // ver tabla de modos en §4
  stock: { S: 4, M: 9, L: 0 },        // 0 = talle agotado (se muestra tachado)
  media: [
    { type: "image", src: "/images/products/mi-producto-negro.webp", alt: "…" },
    { type: "image", src: "/images/products/mi-producto-negro-2.webp", alt: "…" },
  ],
}
```

- La primera imagen es la principal; la segunda aparece al pasar el cursor (o al deslizar en móvil).
- Los productos sin fotografía usan `{ type: "art", kind: "hoodie", view: "front" }`: ilustraciones provisionales (`GarmentArt`) que se presentan como ilustración, nunca como foto. Para reemplazarlas, cambiá el medio a `type: "image"`.
- Las páginas de producto se generan estáticamente a partir de este archivo.

---

## 4. Cambio de color de la prenda (remeras)

Hay tres niveles, y cada color declara cuál usa en `mode`:

| `mode` | Nivel | Qué hace |
|---|---|---|
| `segment` | **A — color filmado** | El video de la remera ya contiene 4 colores reales (marrón, bordó, azul marino y blanco) unidos por un morph de la tela. `MorphVideoPlayer` mueve el cabezal **hacia adelante o hacia atrás** a través del morph hasta el color elegido y queda en una "respiración" lenta dentro de ese tramo. |
| `recolor` | **B — recolor con máscara** | El negro se genera en el navegador (el motor admite cualquier color: basta con agregar una variante `recolor` en el catálogo). `GarmentRecolorEngine` (WebGL) usa un video *empaquetado*: arriba la toma original y abajo una máscara suave de la prenda, ambas en el mismo frame, así que la sincronía es perfecta. El shader conserva la luminancia (sombras, arrugas, costuras, textura, luz) y reemplaza solo el color dentro de la máscara. Piel, fondo, percha, etiqueta y cierre quedan intactos. Nunca se aplican filtros CSS al video completo. |
| `still` | **C — fotografía** | Fundido a la foto de esa variante. También se usa como respaldo si el navegador no tiene WebGL. |
| `pending` | — | No hay medios de ese color: la interfaz lo dice ("Todavía no filmamos esta variante…") en lugar de simular un color que no existe. |

Los tramos de cada color se definen en segundos en `media.tee.segments`:

```ts
segments: [
  { colorId: "marron", hold: [0.1, 1.0] },
  { colorId: "bordo",  hold: [1.5, 2.08] },
  …
]
```

### Usar videos independientes por color

Si recibís un video por color con la misma duración y la misma coreografía, unilos uno detrás de otro (con `ffmpeg -f concat` o un fundido corto entre ellos), codificalos *all-intra* (ver §6) y declarás un `hold` por color. El reproductor mantiene la misma lógica de búsqueda en ambas direcciones.

### Generar máscaras para otra prenda

`scripts/media/garment_mask.py` segmenta por color: funciona cuando la prenda tiene un tono saturado distinto de la piel y del fondo. Ajustá `--hue-min` y `--hue-max` (escala de OpenCV de 0 a 180) y el rango de frames de un tramo estable. El script genera el video empaquetado, `meanLuma` (que lee `media.ts`) y fotos fijas recoloreadas con la misma fórmula que el shader.

**Limitación conocida:** la segmentación por color no es un modelo de segmentación semántica. En prendas del mismo tono que el fondo, o con estampados, conviene producir las máscaras con una herramienta de rotoscopia (por ejemplo, After Effects o DaVinci) y empaquetarlas igual. Para la remera de la demo queda una astilla mínima de azul junto a la mano, en algunos frames.

---

## 5. Film por scroll (`ScrollCinematic`)

Abre la home con el video de estudio (`studio-turn-720.mp4` / `-480.mp4` en móvil). El prop `intro` reemplaza el capítulo 0 por el bloque del título (`HeroIntro`). Sin `intro`, el componente funciona como sección intermedia. Si `src` es `null`, usa `preview` y lo indica en pantalla.

Para cambiar el video:

1. Copiá el archivo original fuera de `public/` y generá una versión all-intra (con cada frame como keyframe, para que las búsquedas sean instantáneas):

   ```bash
   ffmpeg -i original.mp4 -vf "scale=1080:-2:flags=lanczos" -c:v libx264 -preset slow -crf 24 \
     -g 1 -keyint_min 1 -sc_threshold 0 -pix_fmt yuv420p -an -movflags +faststart \
     public/videos/scroll/studio-01-scrub.mp4
   ```

2. En `src/config/media.ts`:

   ```ts
   scroll: {
     src: "/videos/scroll/studio-01-scrub.mp4",
     poster: "/images/posters/studio-01.webp",   // un frame representativo
     aspect: ANCHO / ALTO,                       // relación de aspecto real del video
     length: 4,                                  // recorrido de scroll en alturas de pantalla
     …
   }
   ```

3. Los capítulos (0–20 %, 20–40 %, etc.) se editan en `src/config/content.ts` → `scroll.chapters`.

Cómo funciona: la sección se fija en pantalla (GSAP ScrollTrigger con `pin`) y el progreso del scroll se convierte en tiempo del video, que avanza al bajar y retrocede al subir. El cabezal se suaviza en cada frame y solo se pide una búsqueda nueva cuando la anterior terminó. Si una búsqueda se cuelga más de 1 s (pasa en WebKit), se vuelve a emitir. El video nunca se reproduce solo. Con `prefers-reduced-motion` la sección no se fija y muestra la historia de forma estática.

Si en algún dispositivo las búsquedas sobre video resultaran insuficientes, la alternativa es una secuencia de imágenes dibujada en canvas. No fue necesaria: con la codificación all-intra la búsqueda es fluida en Chromium, Firefox y WebKit.

---

## 6. Pipeline de medios

```bash
npm run media          # genera lo que falte
npm run media:force    # regenera todo
```

Requiere `ffmpeg` en el PATH, y Python 3 con `numpy` y `opencv-python-headless` (solo para las máscaras).

`scripts/media/process-media.mjs`:

- Copia los originales a `media/originals/` (los toma de la carpeta padre del proyecto). **Nunca los modifica.**
- Remera: recorta el letterbox de 18 px que trae el render, y genera versiones all-intra de 720 px (escritorio) y 480 px (móvil), posters y fotos por color.
- Máscaras: video empaquetado color + máscara (`public/masks/`) y fotos recoloreadas.
- Campera: MP4 de 1080 px y 720 px, WebM VP9 de 1080 px, posters y recortes de detalle. El chino caqui del catálogo es un recorte real de esta toma.
- Campera oliva y arena: a partir de las dos fotos PNG (son capturas de pantalla: se recortan las franjas laterales de la interfaz) se generan la foto de producto, el detalle y un encuadre igual al del video para el fundido.
- Estudio: all-intra de 720 px y 480 px para el scroll, posters y las fotos de la Flame Fleece Jacket.

| Archivo | Tamaño aprox. |
|---|---|
| Hero / campera 1080 (MP4 / WebM) | 2,3 MB / 1,3 MB |
| Campera 720 (móvil) | 1,0 MB |
| Remera all-intra 720 / 480 | 1,6 MB / 0,9 MB |
| Estudio all-intra 720 / 480 | 2,8 MB / 1,1 MB |
| Video empaquetado de recolor | 0,36 MB |

### Estructura de `public/`

```
public/videos/tshirt/    remera (morph de colores)
public/videos/jacket/    campera (hero y campaña)
public/videos/scroll/    film de estudio por scroll (apertura)
public/images/products/  fotos de producto
public/images/posters/   posters de video
public/masks/            videos empaquetados color + máscara (+ .json con meanLuma)
```

### Reemplazar un video

Cambiá la ruta en `src/config/media.ts`. Los componentes no tienen rutas escritas en el código. Definí siempre `aspect` con la relación real del archivo: el diseño la usa para que el video **nunca** se estire.

### Rendimiento

- Al cargar la home solo se descarga el video de apertura. El resto se pide al acercarse al viewport (`IntersectionObserver`), y el clip de hover de las tarjetas, recién al pasar el cursor.
- Los videos se pausan fuera de pantalla, y el motor WebGL deja de decodificar y dibujar cuando no hay ningún color recoloreado activo.
- Todos los videos son `muted` y `playsInline`, con poster.
- En móvil se usa el encode liviano. Con `Save-Data` o conexiones 2G, y con `prefers-reduced-motion`, se muestra solo el poster.
- WebM se ofrece en escritorio Chromium/Firefox. Los navegadores Apple reciben H.264 (decodificado por hardware), y si un WebM se cuelga, un watchdog pasa a MP4.
- Todos los listeners, `requestAnimationFrame`, observers, ScrollTriggers y contextos WebGL se limpian al desmontar.

---

## 7. Pagos y pedidos

- `src/lib/integrations/payments.ts` define la interfaz `PaymentProvider`. La demo usa `demoProvider`, que no mueve dinero. `mercadoPagoProvider` está creado y documentado paso a paso: Route Handler en el servidor, recálculo de precios desde el catálogo, Preference, redirección e implementación del webhook.
- `src/lib/integrations/whatsapp.ts` arma un enlace `wa.me` con el detalle del pedido (configurá `brand.contact.whatsapp`).
- **Seguridad:** los cupones y totales del cliente son solo para mostrar. Al conectar un medio de pago real, los precios y descuentos se recalculan en el servidor. La demo no pide datos de tarjeta, y `next.config.ts` agrega headers de seguridad (`nosniff`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`).

---

## 8. Desplegar en Vercel

1. Subí la carpeta `varenn/` a un repositorio de GitHub. `media/originals/` y `.media-cache/` están en `.gitignore`; lo generado en `public/` sí se sube.
2. En Vercel: **Add New → Project**, importá el repositorio. Vercel detecta Next.js y no requiere configuración extra.
3. Opcional: definí `NEXT_PUBLIC_SITE_URL` con el dominio final (para las imágenes Open Graph). Si no está, se usa `VERCEL_PROJECT_PRODUCTION_URL`.
4. Deploy.

---

## 9. Accesibilidad y movimiento

- Enlace para saltar al contenido, foco visible y navegación completa por teclado.
- Diálogos (carrito, filtros, guía de talles, compra rápida) con foco atrapado, cierre con Escape y devolución del foco.
- Selectores de color y talle como `radiogroup`; talles agotados marcados con `aria-disabled`; mensajes de stock, cupón y errores en regiones `aria-live`.
- `prefers-reduced-motion`: sin pin, sin parallax ni reveals, el color cambia sin recorrer el morph y los videos de fondo muestran el poster.

---

## 10. Verificación realizada

- `tsc --noEmit`, ESLint y `next build` sin errores (22 páginas estáticas).
- Playwright: 26 tests en Chromium escritorio (1440) y móvil (390). Las corridas anteriores en WebKit, Safari móvil y Firefox fueron previas a la apertura nueva. Cubren el hero, la carga diferida de videos, el cambio de color (adelante, atrás y recolor), el scroll-scrubbing en ambas direcciones, el carrito (cantidades, cupones, persistencia, líneas por talle y color), el checkout completo, filtros y orden, la ficha, favoritos, el menú y la barra fija móviles, el movimiento reducido y el foco en diálogos.
- Revisión visual en 390, 768, 1024, 1440 y 1920 px, sin desbordes horizontales.

## 11. Limitaciones conocidas

- **Fotografía:** existe para la remera, las dos camperas y el chino, extraída de los renders y fotos de campaña. Los otros 11 productos usan ilustraciones provisionales.
- **Campera:** solo el negro está filmado. Oliva y arena tienen foto (nivel C): al elegirlos, la foto reemplaza al video con un fundido.
- **Remera:** el producto se llama *Essential Zip Polo* porque el video muestra un polo con medio cierre, no una remera oversized.
- **Máscaras:** ver la limitación de la segmentación por color en §4.
- Los renders de Kling traen la marca "KlingAI" abajo a la derecha. El pipeline recorta una franja inferior en todos los videos, posters y fotos derivadas (`TEE_CROP`, `JACKET_CROP`, `STUDIO_CROP` en `process-media.mjs`), sin desenfoques. Los originales en `media/originals/` la conservan. Si regenerás archivos con el mismo nombre, subí `MEDIA_VERSION` en `media.ts` para invalidar la caché de los navegadores.
