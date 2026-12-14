export type DemoCollection = {
  handle: string
  title: string
  description: string
}

export type DemoProduct = {
  id: string
  variantId: string
  handle: string
  title: string
  price: number
  description: string
  image: string
  collection: string
}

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
  },
  {
    id: "demo-hoodie",
    variantId: "demo-hoodie-m",
    handle: "alpine-hoodie",
    title: "Alpine Hoodie",
    price: 120,
    description:
      "Heavyweight brushed fleece with a relaxed fit, ribbed cuffs and an embroidered mountain patch. The layer you reach for every morning.",
    image: "/images/demo/alpine-hoodie.svg",
    collection: "apparel",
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
