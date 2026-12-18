/** Editorial copy for the home page sections. */
export const content = {
  manifesto: {
    kicker: "Manifiesto",
    text: "Prendas que no piden atención: la sostienen. Construcción precisa, paleta reducida y materiales que mejoran con el uso.",
    stats: [
      { k: "Colección", v: "01" },
      { k: "Piezas", v: "14" },
      { k: "Producción", v: "Local" },
      { k: "Tiradas", v: "Limitadas" },
    ],
  },
  tee: {
    index: "01",
    kicker: "Remeras — Pieza esencial",
    title: "Un color para cada versión de vos.",
    note: "Cuatro colores fueron filmados: el video recorre la tela hasta el que elijas. El negro se tiñe en tiempo real sobre la prenda, conservando sus pliegues, sombras y costuras.",
  },
  jacket: {
    index: "02",
    kicker: "Camperas — Campaña SS/27",
    title: ["URBAN", "STRUCTURE"],
    lead: "Diseñada para moverse entre la piedra y el asfalto. Nylon técnico, cierres de contraste y una silueta que acompaña el paso.",
    specs: [
      { k: "Exterior", v: "Ripstop repelente al agua" },
      { k: "Peso", v: "480 g · talle M" },
      { k: "Bolsillos", v: "2 laterales con cierre" },
    ],
  },
  scroll: {
    chapters: [
      // chapter 0 is covered by the hero lettering (HeroIntro) while the film opens
      { from: 0, to: 0.12, kicker: "Colección 01", title: "Studio 01", body: "Una colección pensada como un sistema: pocas piezas, infinitas combinaciones." },
      { from: 0.12, to: 0.36, kicker: "Diseño", title: "Silueta antes que adorno", body: "Hombro caído, volumen medido al centímetro. Cada costura cumple una función." },
      { from: 0.36, to: 0.58, kicker: "Materiales", title: "Lo que se siente", body: "Corderito, nylon técnico y algodón peinado, elegidos por cómo envejecen." },
      {
        from: 0.58,
        to: 0.8,
        kicker: "Pieza 01 · Flame Fleece",
        title: "De frente y de espalda",
        body: "Llamas de corderito crudo aplicadas a mano sobre negro.",
        cta: { label: "Ver la campera", href: "/product/flame-fleece-jacket" },
      },
      { from: 0.8, to: 1.01, kicker: "La colección", title: "Elegí tu forma", body: "Quince piezas disponibles en tiradas limitadas.", cta: { label: "Explorar productos", href: "/shop" } },
    ],
  },
} as const;
