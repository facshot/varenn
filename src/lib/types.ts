export type CategoryId = "remeras" | "camperas" | "pantalones" | "buzos" | "accesorios";

export type Size = "XS" | "S" | "M" | "L" | "XL" | "XXL" | "U";

/** Illustrated product art, used when no photography exists yet. */
export type GarmentKind =
  | "tee"
  | "longsleeve"
  | "trousers"
  | "cargo"
  | "crewneck"
  | "hoodie"
  | "overshirt"
  | "vest"
  | "tote"
  | "cap"
  | "scarf";

export type ProductMedia =
  | { type: "image"; src: string; alt: string }
  | { type: "art"; kind: GarmentKind; view: "front" | "back" | "detail"; alt: string };

/**
 * How a colour variant is shown in motion:
 *  - "segment": a real colour that exists in the morph video (Nivel A)
 *  - "recolor": generated in the browser by GarmentRecolorEngine (Nivel B)
 *  - "still":   only photography/art exists (Nivel C)
 *  - "pending": no media for this colour yet; UI says so honestly
 */
export type VariantMediaMode = "segment" | "recolor" | "still" | "pending";

export interface ColorVariant {
  id: string;
  name: string;
  hex: string;
  media: ProductMedia[];
  mode: VariantMediaMode;
  /** sizes with stock 0 are shown as unavailable */
  stock: Partial<Record<Size, number>>;
}

export interface Product {
  slug: string;
  name: string;
  category: CategoryId;
  price: number;
  compareAt?: number;
  description: string;
  material: string;
  care: string[];
  fit: string;
  tags: string[];
  sizes: Size[];
  colors: ColorVariant[];
  /** ISO date, used for "Novedades" sorting */
  releasedAt: string;
  /** key in media config for a model video, if any */
  videoKey?: "tee" | "jacket" | "studio";
  sizeChart: "top" | "bottom" | "one-size";
}

export interface CartLine {
  key: string;
  slug: string;
  name: string;
  colorId: string;
  colorName: string;
  size: Size;
  price: number;
  qty: number;
  image: ProductMedia;
  hex: string;
}
