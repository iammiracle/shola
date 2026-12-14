export type DemoCollection = {
  handle: string
  title: string
  description: string
}

export type DemoBadge = "Sale" | "New" | "Last chance"

export type DemoRule = {
  slug: string
  name: string
  note: string
}

export type DemoProduct = {
  id: string
  variantId: string
  handle: string
  title: string
  price: number
  compareAtPrice?: number
  description: string
  image: string
  collection: string
  ruleSlug: string
  badge?: DemoBadge
}

/** Demo pricing rules; thresholds and items match apps/api/examples/seed_demo.py. */
export const demoRules: DemoRule[] = [
  {
    slug: "2664ac42bba148",
    name: "Everyday deals",
    note: "Negotiable — up to 10% off",
  },
  {
    slug: "demo-new-stock",
    name: "New stock",
    note: "New arrivals — limited discounts (up to 3% off)",
  },
  {
    slug: "demo-last-chance",
    name: "Last chance",
    note: "Clearance — up to 25% off",
  },
]

export const ruleBySlug = (slug: string) =>
  demoRules.find((rule) => rule.slug === slug)

/** Demo catalog; product/variant ids and prices match apps/api/examples/seed_demo.py. */
export const demoCollections: DemoCollection[] = [
  {
    handle: "snowboards",
    title: "Snowboards",
    description: "Boards built for park laps, powder days and everything between.",
  },
  {
    handle: "apparel",
    title: "Apparel",
    description: "Warm layers and everyday essentials for the mountain and the city.",
  },
  {
    handle: "accessories",
    title: "Accessories",
    description: "The small things that make a day on the mountain better.",
  },
]

export const demoProducts: DemoProduct[] = [
  {
    id: "8941757595961",
    variantId: "47526031294777",
    handle: "the-collection-snowboard-hydrogen",
    title: "The Collection Snowboard: Hydrogen",
    price: 600,
    description:
      "A lightweight all-mountain board with a responsive flex and a clean, minimal graphic. Built for riders who want one board for every condition.",
    image: "/images/demo/snowboard-hydrogen.svg",
    collection: "snowboards",
    ruleSlug: "2664ac42bba148",
  },
  {
    id: "8941757989177",
    variantId: "47526031950137",
    handle: "the-collection-snowboard-liquid",
    title: "The Collection Snowboard: Liquid",
    price: 749.95,
    description:
      "Our premium freeride shape with a stiffer core and sintered base. Smooth edge-to-edge transitions and confident float in deep snow.",
    image: "/images/demo/snowboard-liquid.svg",
    collection: "snowboards",
    ruleSlug: "2664ac42bba148",
  },
  {
    id: "demo-powder-ridge",
    variantId: "demo-powder-ridge-158",
    handle: "powder-ridge-158",
    title: "Powder Ridge 158",
    price: 520,
    description:
      "Just landed for the new season. A tapered directional shape with rocker tips that stays on top of fresh snow. Limited launch stock.",
    image: "/images/demo/powder-ridge.svg",
    collection: "snowboards",
    ruleSlug: "demo-new-stock",
    badge: "New",
  },
  {
    id: "demo-park-series",
    variantId: "demo-park-series-152",
    handle: "park-series-152",
    title: "Park Series 152",
    price: 480,
    compareAtPrice: 560,
    description:
      "A twin-tip freestyle board with a forgiving flex, made for rails, jumps and creative lines. Last pieces at this price.",
    image: "/images/demo/park-series.svg",
    collection: "snowboards",
    ruleSlug: "demo-last-chance",
    badge: "Last chance",
  },
  {
    id: "demo-hoodie",
    variantId: "demo-hoodie-m",
    handle: "alpine-hoodie",
    title: "Alpine Hoodie",
    price: 96,
    compareAtPrice: 120,
    description:
      "Heavyweight brushed fleece with a relaxed fit, ribbed cuffs and an embroidered mountain patch. The layer you reach for every morning.",
    image: "/images/demo/alpine-hoodie.svg",
    collection: "apparel",
    ruleSlug: "2664ac42bba148",
    badge: "Sale",
  },
  {
    id: "demo-cap",
    variantId: "demo-cap-one",
    handle: "trail-cap",
    title: "Trail Cap",
    price: 35,
    description:
      "A six-panel cotton cap with a low profile, curved brim and adjustable strap. Simple, comfortable and made for long days outside.",
    image: "/images/demo/trail-cap.svg",
    collection: "apparel",
    ruleSlug: "2664ac42bba148",
  },
  {
    id: "demo-base-layer",
    variantId: "demo-base-layer-m",
    handle: "merino-base-layer",
    title: "Merino Base Layer",
    price: 85,
    description:
      "A soft merino wool long-sleeve that regulates temperature and stays warm even when damp. New season colour, limited stock.",
    image: "/images/demo/merino-base-layer.svg",
    collection: "apparel",
    ruleSlug: "demo-new-stock",
    badge: "New",
  },
  {
    id: "demo-summit-fleece",
    variantId: "demo-summit-fleece-m",
    handle: "summit-fleece",
    title: "Summit Fleece",
    price: 140,
    compareAtPrice: 175,
    description:
      "A warm grid fleece with a full-zip front and zipped pockets. End-of-season colour while the last sizes remain.",
    image: "/images/demo/summit-fleece.svg",
    collection: "apparel",
    ruleSlug: "demo-last-chance",
    badge: "Last chance",
  },
  {
    id: "demo-wax-kit",
    variantId: "demo-wax-kit-one",
    handle: "board-wax-kit",
    title: "Board Wax Kit",
    price: 25,
    description:
      "Everything you need to keep your base fast: all-temperature wax, a scraper and a cork pad in a compact tin.",
    image: "/images/demo/board-wax-kit.svg",
    collection: "accessories",
    ruleSlug: "2664ac42bba148",
  },
  {
    id: "demo-goggles",
    variantId: "demo-goggles-one",
    handle: "snow-goggles",
    title: "Snow Goggles",
    price: 180,
    compareAtPrice: 220,
    description:
      "A wide cylindrical lens with anti-fog coating and a helmet-compatible frame. Clear vision in changing light conditions.",
    image: "/images/demo/snow-goggles.svg",
    collection: "accessories",
    ruleSlug: "demo-last-chance",
    badge: "Last chance",
  },
  {
    id: "demo-bottle",
    variantId: "demo-bottle-one",
    handle: "insulated-bottle",
    title: "Insulated Bottle",
    price: 38,
    description:
      "Double-wall stainless steel keeps drinks hot or cold for hours. New colour, tough powder-coated finish and a leakproof cap.",
    image: "/images/demo/insulated-bottle.svg",
    collection: "accessories",
    ruleSlug: "demo-new-stock",
    badge: "New",
  },
]

export const productsByCollection = (handle: string) =>
  demoProducts.filter((product) => product.collection === handle)

export const collectionByHandle = (handle: string) =>
  demoCollections.find((collection) => collection.handle === handle)

export const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)

export const discountPercent = (product: DemoProduct) =>
  product.compareAtPrice
    ? Math.round((1 - product.price / product.compareAtPrice) * 100)
    : null
