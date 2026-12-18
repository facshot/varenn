/**
 * Demo catalog. Edit products here; pages, filters, cart and checkout read
 * from this single source. Photography exists for the zip polo, the jacket
 * and the chino (frames of the campaign renders). The rest use illustrated
 * art until real photography is supplied (see README → "Productos").
 */
import type { CategoryId, ColorVariant, GarmentKind, Product, Size } from "@/lib/types";

export const categories: { id: CategoryId; label: string }[] = [
  { id: "remeras", label: "Remeras" },
  { id: "camperas", label: "Camperas" },
  { id: "pantalones", label: "Pantalones" },
  { id: "buzos", label: "Buzos" },
  { id: "accesorios", label: "Accesorios" },
];

/** Shared colour vocabulary for filters. */
export const colorFamilies: Record<string, { name: string; hex: string }> = {
  negro: { name: "Negro", hex: "#171717" },
  blanco: { name: "Blanco", hex: "#F7F6F2" },
  gris: { name: "Gris cemento", hex: "#B8B8B8" },
  arena: { name: "Arena", hex: "#D8CDBE" },
  oliva: { name: "Oliva", hex: "#555D4C" },
  marron: { name: "Marrón", hex: "#4A3426" },
  bordo: { name: "Bordó", hex: "#6E1C22" },
  marino: { name: "Azul marino", hex: "#1C2A4A" },
};

const TOPS: Size[] = ["XS", "S", "M", "L", "XL", "XXL"];

/** deterministic pseudo-stock so the demo shows sold-out sizes */
function stockFor(seed: string, sizes: Size[]): Partial<Record<Size, number>> {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const out: Partial<Record<Size, number>> = {};
  sizes.forEach((s, i) => {
    const v = (h >>> (i * 3)) % 9;
    out[s] = v === 0 ? 0 : v < 3 ? v : v + 4;
  });
  return out;
}

function artColor(slug: string, id: string, kind: GarmentKind, sizes: Size[], label: string): ColorVariant {
  const fam = colorFamilies[id];
  return {
    id,
    name: fam.name,
    hex: fam.hex,
    mode: "still",
    stock: stockFor(slug + id, sizes),
    media: [
      { type: "art", kind, view: "front", alt: `${label} ${fam.name.toLowerCase()}, vista frontal` },
      { type: "art", kind, view: "back", alt: `${label} ${fam.name.toLowerCase()}, vista posterior` },
      { type: "art", kind, view: "detail", alt: `${label} ${fam.name.toLowerCase()}, detalle de textura` },
    ],
  };
}

function polo(id: string, mode: "segment" | "recolor"): ColorVariant {
  const fam = colorFamilies[id];
  return {
    id,
    name: fam.name,
    hex: fam.hex,
    mode,
    stock: stockFor("polo" + id, TOPS),
    media: [
      { type: "image", src: `/images/products/zip-polo-${id}.webp`, alt: `Essential Zip Polo ${fam.name.toLowerCase()} en percha` },
      ...(id !== "blanco"
        ? [{ type: "image" as const, src: `/images/products/zip-polo-blanco.webp`, alt: "Essential Zip Polo, referencia de calce en blanco" }]
        : [{ type: "image" as const, src: `/images/products/zip-polo-marino.webp`, alt: "Essential Zip Polo, referencia en azul marino" }]),
    ],
  };
}

function art(
  slug: string,
  kind: GarmentKind,
  name: string,
  colors: string[],
  sizes: Size[],
): ColorVariant[] {
  return colors.map((c) => artColor(slug, c, kind, sizes, name));
}

export const products: Product[] = [
  {
    slug: "essential-zip-polo",
    name: "Essential Zip Polo",
    category: "remeras",
    price: 29900,
    description:
      "Remera polo de punto liso con medio cierre metálico y cuello estructurado. Caída fluida, hombro levemente caído y terminaciones limpias.",
    material: "Algodón premium peinado 92% · Elastano 8%. Punto jersey de 210 g/m².",
    care: ["Lavar a máquina en frío, del revés", "No usar secadora", "Planchar a baja temperatura", "No usar lavandina"],
    fit: "Calce relajado. Recomendamos tu talle habitual; un talle menos para un calce al cuerpo.",
    tags: ["Nuevo", "Esencial", "Video"],
    sizes: TOPS,
    colors: [
      polo("marron", "segment"),
      polo("bordo", "segment"),
      polo("marino", "segment"),
      polo("blanco", "segment"),
      polo("negro", "recolor"),
    ],
    releasedAt: "2026-11-28",
    videoKey: "tee",
    sizeChart: "top",
  },
  {
    slug: "urban-structure-jacket",
    name: "Urban Structure Jacket",
    category: "camperas",
    price: 89900,
    description:
      "Campera liviana con capucha integrada, cierre frontal de contraste y bolsillos laterales con cierre oculto. Pensada para la ciudad entre estaciones.",
    material:
      "Exterior nylon técnico ripstop 100% con acabado repelente al agua (DWR). Forro de malla respirable. Cierres metálicos de contraste.",
    care: ["Lavar a mano o ciclo delicado en frío", "Cerrar los cierres antes de lavar", "Secar a la sombra", "No planchar"],
    fit: "Calce regular con largo a la cadera. Deja espacio para un buzo debajo.",
    tags: ["Campaña", "Repelente al agua", "Video"],
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      {
        id: "negro",
        name: "Negro",
        hex: "#171717",
        mode: "segment",
        stock: { S: 4, M: 9, L: 7, XL: 2, XXL: 0 },
        media: [
          { type: "image", src: "/images/products/urban-jacket-front.webp", alt: "Urban Structure Jacket negra, modelo caminando" },
          { type: "image", src: "/images/products/urban-jacket-walk.webp", alt: "Urban Structure Jacket negra, vista de frente" },
          { type: "image", src: "/images/products/urban-jacket-detail.webp", alt: "Detalle de bolsillo con cierre" },
          { type: "image", src: "/images/products/urban-jacket-zip.webp", alt: "Detalle del cierre de contraste" },
        ],
      },
      {
        id: "oliva",
        name: "Oliva",
        hex: "#555D4C",
        mode: "still",
        stock: { S: 3, M: 5, L: 4, XL: 1, XXL: 2 },
        media: [
          { type: "image", src: "/images/products/urban-jacket-oliva-front.webp", alt: "Urban Structure Jacket verde oliva, modelo en la ciudad" },
          { type: "image", src: "/images/products/urban-jacket-oliva-detail.webp", alt: "Urban Structure Jacket oliva, detalle del pecho y cierres blancos" },
        ],
      },
      {
        id: "arena",
        name: "Arena",
        hex: "#D8CDBE",
        mode: "still",
        stock: { S: 0, M: 2, L: 6, XL: 3, XXL: 1 },
        media: [
          { type: "image", src: "/images/products/urban-jacket-arena-front.webp", alt: "Urban Structure Jacket arena, modelo en la ciudad" },
          { type: "image", src: "/images/products/urban-jacket-arena-detail.webp", alt: "Urban Structure Jacket arena, detalle del pecho y cierres blancos" },
        ],
      },
    ],
    releasedAt: "2026-12-02",
    videoKey: "jacket",
    sizeChart: "top",
  },
  {
    slug: "flame-fleece-jacket",
    name: "Flame Fleece Jacket",
    category: "camperas",
    price: 119900,
    description:
      "Campera de corderito con cuello alto y cierre completo. Llamas en contraste crudo aplicadas a mano que recorren pecho, espalda y mangas.",
    material: "Corderito (sherpa) de poliéster reciclado 100%, 320 g/m². Aplique de corderito crudo cosido. Cierre de nylon a tono.",
    care: ["Lavar del revés en frío", "No usar suavizante", "Secar en horizontal a la sombra", "No planchar"],
    fit: "Calce oversize con hombro caído y puño elástico. Si buscás un calce regular, elegí un talle menos.",
    tags: ["Nuevo", "Studio 01", "Video"],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      {
        id: "negro",
        name: "Negro / crudo",
        hex: "#171717",
        mode: "segment",
        stock: { S: 3, M: 6, L: 5, XL: 2 },
        media: [
          { type: "image", src: "/images/products/flame-fleece-front.webp", alt: "Flame Fleece Jacket negra con llamas crudas, vista de frente" },
          { type: "image", src: "/images/products/flame-fleece-back.webp", alt: "Flame Fleece Jacket, espalda con aplique de llamas" },
          { type: "image", src: "/images/products/flame-fleece-turn.webp", alt: "Flame Fleece Jacket de perfil, girando" },
          { type: "image", src: "/images/products/flame-fleece-detail.webp", alt: "Detalle del corderito y el cierre frontal" },
        ],
      },
    ],
    releasedAt: "2026-12-08",
    videoKey: "studio",
    sizeChart: "top",
  },
  {
    slug: "relaxed-chino",
    name: "Relaxed Chino",
    category: "pantalones",
    price: 54900,
    description: "Chino de tiro medio y pierna recta relajada en gabardina de algodón. Bolsillos al bies y ruedo limpio.",
    material: "Gabardina de algodón 98% · Elastano 2%, 280 g/m².",
    care: ["Lavar en frío con colores similares", "Secar colgado", "Planchar a temperatura media"],
    fit: "Pierna recta relajada. Tiro medio.",
    tags: ["Campaña"],
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      {
        id: "arena",
        name: "Arena",
        hex: "#B08A5C",
        mode: "still",
        stock: { S: 5, M: 8, L: 0, XL: 4, XXL: 2 },
        media: [
          { type: "image", src: "/images/products/chino-arena-front.webp", alt: "Relaxed Chino arena, modelo caminando" },
          { type: "image", src: "/images/products/chino-arena-walk.webp", alt: "Relaxed Chino arena en movimiento" },
        ],
      },
      ...art("relaxed-chino", "trousers", "Relaxed Chino", ["negro", "oliva"], ["S", "M", "L", "XL", "XXL"]),
    ],
    releasedAt: "2026-11-20",
    sizeChart: "bottom",
  },
  {
    slug: "boxy-heavyweight-tee",
    name: "Boxy Heavyweight Tee",
    category: "remeras",
    price: 24900,
    description: "Remera de cuello redondo con cuerpo boxy y manga a mitad del brazo. Algodón de alto gramaje que mantiene la forma.",
    material: "Algodón 100% peinado, jersey de 260 g/m².",
    care: ["Lavar en frío", "No usar secadora", "Planchar del revés"],
    fit: "Corte boxy, largo al cadera.",
    tags: ["Esencial"],
    sizes: TOPS,
    colors: art("boxy-heavyweight-tee", "tee", "Boxy Heavyweight Tee", ["blanco", "negro", "gris", "arena"], TOPS),
    releasedAt: "2026-10-12",
    sizeChart: "top",
  },
  {
    slug: "rib-longsleeve",
    name: "Rib Long Sleeve",
    category: "remeras",
    price: 32900,
    description: "Remera manga larga en morley acanalado con puños largos. Capa base para el entretiempo.",
    material: "Morley acanalado algodón 95% · Elastano 5%.",
    care: ["Lavar en frío", "Secar en plano"],
    fit: "Calce al cuerpo.",
    tags: ["Nuevo"],
    sizes: TOPS,
    colors: art("rib-longsleeve", "longsleeve", "Rib Long Sleeve", ["negro", "arena", "oliva"], TOPS),
    releasedAt: "2026-11-30",
    sizeChart: "top",
  },
  {
    slug: "pleated-wide-trouser",
    name: "Pleated Wide Trouser",
    category: "pantalones",
    price: 62900,
    description: "Pantalón de pierna ancha con doble pinza frontal y cintura con presillas. Caída limpia y sastrera.",
    material: "Sarga de viscosa 70% · Lino 30%.",
    care: ["Limpieza en seco recomendada", "Planchar a vapor"],
    fit: "Pierna amplia, tiro alto.",
    tags: ["Sastrería"],
    sizes: ["S", "M", "L", "XL"],
    colors: art("pleated-wide-trouser", "trousers", "Pleated Wide Trouser", ["negro", "gris", "arena"], ["S", "M", "L", "XL"]),
    releasedAt: "2026-09-18",
    sizeChart: "bottom",
  },
  {
    slug: "technical-cargo",
    name: "Technical Cargo",
    category: "pantalones",
    price: 58900,
    description: "Cargo en nylon técnico con bolsillos de fuelle y ruedo ajustable con cordón.",
    material: "Nylon técnico 88% · Elastano 12%.",
    care: ["Lavar en frío", "Secar a la sombra"],
    fit: "Calce regular, ruedo ajustable.",
    tags: ["Técnico"],
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: art("technical-cargo", "cargo", "Technical Cargo", ["oliva", "negro"], ["S", "M", "L", "XL", "XXL"]),
    releasedAt: "2026-11-05",
    sizeChart: "bottom",
  },
  {
    slug: "loopback-crewneck",
    name: "Loopback Crewneck",
    category: "buzos",
    price: 46900,
    description: "Buzo cuello redondo en french terry loopback con costuras planas y rib grueso.",
    material: "Algodón 100% french terry 380 g/m².",
    care: ["Lavar en frío", "Secar en plano"],
    fit: "Calce relajado, hombro caído.",
    tags: ["Esencial"],
    sizes: TOPS,
    colors: art("loopback-crewneck", "crewneck", "Loopback Crewneck", ["gris", "negro", "arena"], TOPS),
    releasedAt: "2026-08-22",
    sizeChart: "top",
  },
  {
    slug: "structure-hoodie",
    name: "Structure Hoodie",
    category: "buzos",
    price: 52900,
    description: "Buzo con capucha de doble capa, bolsillo canguro y puños en rib. Construcción pesada y estructurada.",
    material: "Algodón 80% · Poliéster 20% frisa 420 g/m².",
    care: ["Lavar del revés", "No usar secadora"],
    fit: "Oversized.",
    tags: ["Nuevo", "Oversized"],
    sizes: TOPS,
    colors: art("structure-hoodie", "hoodie", "Structure Hoodie", ["negro", "oliva", "blanco"], TOPS),
    releasedAt: "2026-12-01",
    sizeChart: "top",
  },
  {
    slug: "wool-overshirt",
    name: "Wool Overshirt",
    category: "camperas",
    price: 74900,
    description: "Sobrecamisa en paño de lana con bolsillos de parche y botones de corozo.",
    material: "Lana 60% · Poliéster 40%. Forro de viscosa.",
    care: ["Limpieza en seco", "Cepillar después del uso"],
    fit: "Calce regular, para usar en capas.",
    tags: ["Invierno"],
    sizes: ["S", "M", "L", "XL"],
    colors: art("wool-overshirt", "overshirt", "Wool Overshirt", ["arena", "gris", "negro"], ["S", "M", "L", "XL"]),
    releasedAt: "2026-07-14",
    sizeChart: "top",
  },
  {
    slug: "utility-vest",
    name: "Utility Vest",
    category: "camperas",
    price: 49900,
    description: "Chaleco utilitario acolchado liviano con cuatro bolsillos frontales.",
    material: "Nylon 100% con relleno térmico reciclado.",
    care: ["Lavar a mano", "Secar colgado"],
    fit: "Calce regular.",
    tags: ["Técnico"],
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: art("utility-vest", "vest", "Utility Vest", ["oliva", "negro"], ["S", "M", "L", "XL", "XXL"]),
    releasedAt: "2026-10-30",
    sizeChart: "top",
  },
  {
    slug: "canvas-tote",
    name: "Canvas Studio Tote",
    category: "accesorios",
    price: 19900,
    description: "Bolso tote en lona pesada con bolsillo interior y asas largas.",
    material: "Lona de algodón 100% 16 oz.",
    care: ["Limpiar con paño húmedo"],
    fit: "40 × 42 × 12 cm.",
    tags: ["Accesorio"],
    sizes: ["U"],
    colors: art("canvas-tote", "tote", "Canvas Studio Tote", ["arena", "negro"], ["U"]),
    releasedAt: "2026-09-01",
    sizeChart: "one-size",
  },
  {
    slug: "six-panel-cap",
    name: "Six Panel Cap",
    category: "accesorios",
    price: 15900,
    description: "Gorra de seis paneles en gabardina lavada con cierre de hebilla metálica.",
    material: "Gabardina de algodón lavada.",
    care: ["Lavar a mano"],
    fit: "Talle único ajustable.",
    tags: ["Accesorio"],
    sizes: ["U"],
    colors: art("six-panel-cap", "cap", "Six Panel Cap", ["negro", "oliva", "arena"], ["U"]),
    releasedAt: "2026-11-15",
    sizeChart: "one-size",
  },
  {
    slug: "merino-scarf",
    name: "Merino Scarf",
    category: "accesorios",
    price: 27900,
    description: "Bufanda de lana merino tejida en punto inglés con flecos cortos.",
    material: "Lana merino extrafina 100%.",
    care: ["Lavar a mano en frío", "Secar en plano"],
    fit: "180 × 30 cm.",
    tags: ["Invierno"],
    sizes: ["U"],
    colors: art("merino-scarf", "scarf", "Merino Scarf", ["gris", "marron", "negro"], ["U"]),
    releasedAt: "2026-06-20",
    sizeChart: "one-size",
  },
];

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function relatedProducts(p: Product, n = 4) {
  const same = products.filter((x) => x.slug !== p.slug && x.category === p.category);
  const rest = products.filter((x) => x.slug !== p.slug && x.category !== p.category);
  return [...same, ...rest].slice(0, n);
}
