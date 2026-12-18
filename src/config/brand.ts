/**
 * VARENN — central brand configuration.
 * Replace the values in this file to re-skin the template for another store.
 * Colours are mirrored as CSS variables in src/app/globals.css (@theme).
 */
export const brand = {
  name: "VARENN",
  studio: "STUDIO 01",
  season: "SS / 27",
  collectionNumber: "01",
  tagline: "Form follows identity.",
  heroTitle: ["FORM", "FOLLOWS", "IDENTITY."],
  heroCopy: "Indumentaria diseñada para quienes eligen su propia forma de vestir.",
  description:
    "VARENN es una marca provisional de indumentaria urbana contemporánea. Siluetas precisas, materiales nobles y una paleta reducida.",
  city: "Buenos Aires",
  contact: {
    email: "hola@varenn.example",
    phone: "+54 9 11 0000-0000",
    /** WhatsApp number in international format, digits only */
    whatsapp: "5491100000000",
    address: "Showroom con cita previa · Palermo, CABA",
  },
  social: [
    { label: "Instagram", href: "https://instagram.com/" },
    { label: "TikTok", href: "https://tiktok.com/" },
    { label: "Pinterest", href: "https://pinterest.com/" },
  ],
  palette: {
    carbon: "#171717",
    bone: "#F7F6F2",
    cement: "#B8B8B8",
    sand: "#D8CDBE",
    olive: "#555D4C",
  },
} as const;

export const commerce = {
  currency: "ARS",
  locale: "es-AR",
  freeShippingFrom: 150000,
  shippingOptions: [
    { id: "caba", label: "Envío CABA (24–48 h)", price: 4900 },
    { id: "nacional", label: "Envío nacional (3–6 días)", price: 8900 },
    { id: "pickup", label: "Retiro en showroom", price: 0 },
  ],
  /** Demo coupons. Never treat client-side coupons as secure pricing. */
  coupons: {
    VARENN10: { type: "percent", value: 10, label: "10% de bienvenida" },
    STUDIO01: { type: "fixed", value: 15000, label: "ARS 15.000 off" },
    ENVIOGRATIS: { type: "shipping", value: 0, label: "Envío sin cargo" },
  } as Record<string, { type: "percent" | "fixed" | "shipping"; value: number; label: string }>,
  installments: 3,
} as const;

export const nav = [
  { label: "Colección", href: "/shop" },
  { label: "Remeras", href: "/shop?c=remeras" },
  { label: "Camperas", href: "/shop?c=camperas" },
  { label: "Studio", href: "/#studio" },
] as const;
