export type CategoryId = 'seating' | 'lighting' | 'tables' | 'textiles' | 'ceramics'

export interface Colour {
  name: string
  hex: string
}

export interface Product {
  id: string
  name: string
  category: CategoryId
  price: number
  compareAt?: number
  rating: number
  reviews: number
  colours: Colour[]
  materials: string[]
  images: [string, string]
  blurb: string
  details: string
  care: string[]
  isNew?: boolean
  isBestseller?: boolean
}

const u = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`

export const CATEGORIES: { id: CategoryId; label: string; tile: string; ink: string }[] = [
  { id: 'seating', label: 'Seating', tile: '#ffd9e8', ink: '#5c1f3d' },
  { id: 'lighting', label: 'Lighting', tile: '#fff0bd', ink: '#5c4400' },
  { id: 'tables', label: 'Tables', tile: '#d2f4e4', ink: '#0f4a38' },
  { id: 'textiles', label: 'Textiles', tile: '#e2dcff', ink: '#2c2470' },
  { id: 'ceramics', label: 'Ceramics', tile: '#ffe0d4', ink: '#6b2a12' },
]

export const CATEGORY_LABEL: Record<CategoryId, string> = {
  seating: 'Seating',
  lighting: 'Lighting',
  tables: 'Tables',
  textiles: 'Textiles',
  ceramics: 'Ceramics',
}

export const PRODUCTS: Product[] = [
  // ---- Seating ----
  {
    id: 'p01',
    name: 'Dune lounge chair',
    category: 'seating',
    price: 689,
    rating: 4.9,
    reviews: 214,
    colours: [
      { name: 'Oat', hex: '#e8ddc9' },
      { name: 'Clay', hex: '#c96f4a' },
      { name: 'Ink', hex: '#2b2b33' },
    ],
    materials: ['Solid oak frame', 'Bouclé upholstery', 'FSC-certified timber'],
    images: [u('photo-1592078615290-033ee584e267'), u('photo-1616486338812-3dadae4b4ace')],
    blurb: 'A deep, low seat that invites you to put your feet up and stay awhile.',
    details:
      'The Dune is our softest chair. A kiln-dried oak frame wraps in a generous seat cushion filled with recycled foam, then dressed in a tight bouclé weave that hides a multitude of lazy-afternoon crumbs. It rocks gently on its curved runners and assembles in under five minutes with the included hex key.',
    care: ['Vacuum weekly with a soft brush attachment', 'Spot-clean with mild soap and lukewarm water', 'Keep out of direct sunlight to protect the bouclé'],
    isBestseller: true,
  },
  {
    id: 'p02',
    name: 'Hearth two-seater sofa',
    category: 'seating',
    price: 1899,
    compareAt: 2299,
    rating: 4.8,
    reviews: 96,
    colours: [
      { name: 'Fog', hex: '#c9c4bd' },
      { name: 'Terracotta', hex: '#b55a3c' },
      { name: 'Sage', hex: '#9aa88f' },
    ],
    materials: ['Kiln-dried hardwood', 'High-resilience foam', 'Performance linen'],
    images: [u('photo-1555041469-a586c61ea9bc'), u('photo-1519947486511-46149fa0a254')],
    blurb: 'Deep seats, low arms, and a silhouette that makes a room feel instantly calmer.',
    details:
      'The Hearth is built like a boat and upholstered like a favourite jumper. Performance linen shrugs off red wine and sun-faded afternoons alike, while the reversible seat cushions hide wear like a polite host. Feels substantial the day it arrives and keeps feeling that way for a decade.',
    care: ['Machine-wash cushion covers on gentle', 'Rotate cushions monthly', 'Professional clean once a year'],
    isBestseller: true,
  },
  {
    id: 'p03',
    name: 'Fold reading chair',
    category: 'seating',
    price: 349,
    rating: 4.6,
    reviews: 158,
    colours: [
      { name: 'Mustard', hex: '#d9a441' },
      { name: 'Forest', hex: '#3f5d45' },
      { name: 'Charcoal', hex: '#3a3a3f' },
    ],
    materials: ['Powder-coated steel', 'Recycled polyester', 'Beech legs'],
    images: [u('photo-1503602642458-232111445657'), u('photo-1493663284031-b7e3aefcae8e')],
    blurb: 'A camp chair for grown-ups, equally happy by the window or in the garden.',
    details:
      'Folds flat in one motion, opens in one pull. The seat is suspended on a forgiving webbing of recycled polyester, and the powder-coated steel frame comes in three colours that never need repainting. Weighs less than a houseplant.',
    care: ['Wipe frame with a damp cloth', 'Spot-clean fabric; do not bleach', 'Store indoors during winter'],
  },
  {
    id: 'p04',
    name: 'Cloud pouf',
    category: 'seating',
    price: 189,
    rating: 4.7,
    reviews: 402,
    colours: [
      { name: 'Cream', hex: '#f3ead9' },
      { name: 'Blush', hex: '#ffb8cf' },
      { name: 'Mint', hex: '#a9ecd0' },
    ],
    materials: ['Recycled fill', 'Washed cotton', 'Removable cover'],
    images: [u('photo-1567538096630-e0c55bd6374c'), u('photo-1618221195710-dd6b41faaea6')],
    blurb: 'An extra seat that doubles as a footrest, a table, or a very soft obstacle.',
    details:
      'Stuffed with a recycled-fibre fill that compresses and recovers like a good joke. The washed-cotton cover zips off and goes straight into the machine. Slouch it against the sofa, stack two for movie-night seating, or kick it under the coffee table when you need floor space.',
    care: ['Machine wash cold, tumble dry low', 'Fluff by hand after washing', 'Spot-clean between washes'],
    isNew: true,
  },
  // ---- Lighting ----
  {
    id: 'p05',
    name: 'Orbit pendant',
    category: 'lighting',
    price: 429,
    rating: 4.9,
    reviews: 87,
    colours: [
      { name: 'Butter', hex: '#ffc93c' },
      { name: 'Coral', hex: '#ff5a3c' },
      { name: 'Indigo', hex: '#4a3aff' },
      { name: 'Mint', hex: '#3ddba7' },
    ],
    materials: ['Spun aluminium', 'Opal glass diffuser', 'Textile cord'],
    images: [u('photo-1565814329452-e1efa11c5b89'), u('photo-1513506003901-1e6a229e2d15')],
    blurb: 'A colour-drenched globe that throws warm light in every direction at once.',
    details:
      'The Orbit is a mouth-blown opal globe cradled in a spun-aluminium ring. Light spills evenly in 360 degrees, so it flatters faces, food, and the occasional impromptu dance party. Hangs from a simple textile cord; comes in four saturated colours.',
    care: ['Dust with a soft dry cloth', 'Clean with a slightly damp cloth, no chemicals', 'Replace bulb with LED only'],
    isBestseller: true,
  },
  {
    id: 'p06',
    name: 'Glint table lamp',
    category: 'lighting',
    price: 279,
    rating: 4.7,
    reviews: 143,
    colours: [
      { name: 'Brass', hex: '#c9973f' },
      { name: 'Black', hex: '#232323' },
      { name: 'Cream', hex: '#efe6d4' },
    ],
    materials: ['Solid brass', 'Linen shade', 'Fabric-wrapped cord'],
    images: [u('photo-1507473885765-e6ed057f782c'), u('photo-1543198126-a8ad8e47fb22')],
    blurb: 'The lamp your reading nook has been waiting for — warm, dimmable, kind.',
    details:
      'A weighted solid-brass base, a hand-pleated linen shade, and a rotary dimmer that goes from "read a novel" to "movie credits" without ever flickering. The fabric-wrapped cord is the small detail that makes it feel considered.',
    care: ['Unplug before cleaning', 'Dust shade with a soft brush', 'Bulb: E27 LED, max 9W'],
  },
  {
    id: 'p07',
    name: 'Halo floor lamp',
    category: 'lighting',
    price: 519,
    rating: 4.8,
    reviews: 61,
    colours: [
      { name: 'White', hex: '#f5f2ea' },
      { name: 'Coral', hex: '#ff5a3c' },
    ],
    materials: ['Powder-coated steel', 'Frosted acrylic', 'Marble base'],
    images: [u('photo-1517991104123-1d56a6e81ed9'), u('photo-1583847268964-b28dc8f51f92')],
    blurb: 'A sculptural arc that parks soft light exactly where you want it.',
    details:
      'The Halo bends over sofas and armchairs like a patient librarian. Its frosted acrylic head diffuses LED light into a pool of warm glow, and the marble base keeps it from wandering. Foot switch on the cord — no app required, which is the point.',
    care: ['Wipe acrylic head with a dry microfibre cloth', 'Check cord annually for wear', 'LED bulb included'],
    isNew: true,
  },
  {
    id: 'p08',
    name: 'Dusk candle lantern',
    category: 'lighting',
    price: 129,
    rating: 4.5,
    reviews: 230,
    colours: [
      { name: 'Amber glass', hex: '#d98e32' },
      { name: 'Smoke', hex: '#7d7469' },
      { name: 'Clear', hex: '#dfe8e4' },
    ],
    materials: ['Mouth-blown glass', 'Steel handle', 'Soy wax candle'],
    images: [u('photo-1602028915047-37269d1a73f7'), u('photo-1600585154340-be6161a56a0c')],
    blurb: 'Candlelight without the guilt — a clean-burning soy candle in a keeper jar.',
    details:
      'A 45-hour soy-and-beeswax candle poured into a thick glass lantern with a real steel handle. Burn it on the table, carry it to the bath, or save the jar for pencils and receipts. When the wax is gone, the jar is the best part.',
    care: ['Trim wick to 5mm before each burn', 'Never leave unattended', 'Jar is dishwasher-safe once empty'],
  },
  // ---- Tables ----
  {
    id: 'p09',
    name: 'Drift coffee table',
    category: 'tables',
    price: 749,
    rating: 4.9,
    reviews: 118,
    colours: [
      { name: 'Oak', hex: '#c9a06c' },
      { name: 'Walnut', hex: '#6e4a2f' },
      { name: 'Painted sage', hex: '#9aa88f' },
    ],
    materials: ['Solid oak top', 'Tapered legs', 'Hardwax oil finish'],
    images: [u('photo-1533090481720-856c6e3c1fdc'), u('photo-1617806118233-18e1de247200')],
    blurb: 'A low slab of warm timber that anchors a room without shouting.',
    details:
      'The Drift is a single slab of FSC oak, oiled with a hardwax finish that you can refresh yourself in ten minutes. Legs taper gently so the table looks light on its feet. Sized to sit between sofa and rug with room for feet underneath.',
    care: ['Wipe spills immediately', 'Re-oil every 12–18 months', 'Use coasters — standing water is the enemy'],
    isBestseller: true,
  },
  {
    id: 'p10',
    name: 'Arc side table',
    category: 'tables',
    price: 329,
    rating: 4.6,
    reviews: 74,
    colours: [
      { name: 'Matte black', hex: '#26262a' },
      { name: 'Brass', hex: '#c9973f' },
    ],
    materials: ['Powder-coated steel', 'Tempered glass', 'Floor protector'],
    images: [u('photo-1616627547584-bf28cee262db'), u('photo-1577140917170-285929fb55b7')],
    blurb: 'A swooping steel arc with a glass top — perch for your mug, anywhere.',
    details:
      'The Arc reaches over sofas and beds with a single graceful curve of powder-coated steel. The tempered glass top wipes clean in seconds, and the weighted base means it never joins in during enthusiastic hugs.',
    care: ['Clean glass with glass cleaner or soapy water', 'Tighten base screws yearly', 'Avoid placing hot pans directly on glass'],
  },
  {
    id: 'p11',
    name: 'Studio writing desk',
    category: 'tables',
    price: 899,
    compareAt: 1099,
    rating: 4.8,
    reviews: 53,
    colours: [
      { name: 'Birch', hex: '#e0cba6' },
      { name: 'Charcoal', hex: '#33333a' },
    ],
    materials: ['Birch plywood', 'Steel drawer slides', 'Cork inlay option'],
    images: [u('photo-1538688525198-9b88f6f53126'), u('photo-1595515106969-1ce29566ff1c')],
    blurb: 'Deep enough for a laptop, a novel, and one very ambitious mug of tea.',
    details:
      'A 140cm birch-ply top with a full-width drawer that swallows notebooks whole. Cable grommets sit where cables actually are, and the modesty panel keeps your chair from bumping your shins. Ships flat-packed with a 20-minute assembly.',
    care: ['Wipe with a damp cloth; avoid soaking', 'Re-tighten bolts after first month', 'Use a desk pad for hot drinks'],
    isNew: true,
  },
  {
    id: 'p12',
    name: 'Nest side table pair',
    category: 'tables',
    price: 449,
    rating: 4.7,
    reviews: 91,
    colours: [
      { name: 'White marble', hex: '#eceae4' },
      { name: 'Travertine', hex: '#cbb894' },
    ],
    images: [u('photo-1578500494198-246f612d3b3d'), u('photo-1610701596061-2ecf227e85b2')],
    materials: ['Solid marble', 'Brass legs', 'Felt pads'],
    blurb: 'Two nestable marble tables — one for coffee, one for the remote.',
    details:
      'A large and a small in matching stone, designed to tuck together or sit apart. Each has solid brass legs with adjustable felt pads. The veining in every marble top is unique; yours will not look exactly like the photo, and that is the point.',
    care: ['Wipe with pH-neutral stone cleaner', 'Seal annually', 'Wipe up acidic spills (wine, citrus) quickly'],
  },
  // ---- Textiles ----
  {
    id: 'p13',
    name: 'Meadow wool rug',
    category: 'textiles',
    price: 649,
    rating: 4.8,
    reviews: 167,
    colours: [
      { name: 'Natural', hex: '#e7dcc7' },
      { name: 'Terracotta', hex: '#b55a3c' },
      { name: 'Indigo', hex: '#4a3aff' },
    ],
    materials: ['New Zealand wool', 'Cotton warp', 'Hand-tufted'],
    images: [u('photo-1522771739844-6a9f6d5f14af'), u('photo-1600166898405-da9535204843')],
    blurb: 'A hand-tufted wool rug with a low pile that feels like walking on a cloud.',
    details:
      'Hand-tufted in a small workshop we visit twice a year. The 8mm pile is dense enough to survive a dog and soft enough to sit cross-legged on for a Sunday. Natural latex backing means no added chemicals under your feet.',
    care: ['Vacuum weekly without beater bar', 'Rotate 180° every few months', 'Professional clean every 2–3 years'],
    isBestseller: true,
  },
  {
    id: 'p14',
    name: 'Cloud knit throw',
    category: 'textiles',
    price: 159,
    rating: 4.9,
    reviews: 512,
    colours: [
      { name: 'Oat', hex: '#eadfc8' },
      { name: 'Rose', hex: '#ffb8cf' },
      { name: 'Sage', hex: '#a9bd97' },
      { name: 'Charcoal', hex: '#3a3a3f' },
    ],
    materials: ['Recycled cotton blend', 'Chunky cable knit'],
    images: [u('photo-1584100936595-c0654b55a2e2'), u('photo-1616627981431-252e7fe8e0c4')],
    blurb: 'Oversized, impossibly soft, and the unofficial uniform of slow Sundays.',
    details:
      'A chunky cable-knit throw spun from recycled cotton with a touch of wool for warmth. Generously sized at 130×180cm — big enough to share, to drape, or to wrap around two people watching the same show.',
    care: ['Machine wash cold on gentle', 'Lay flat to dry', 'Do not iron — the texture is the point'],
    isBestseller: true,
  },
  {
    id: 'p15',
    name: 'Loom cushion cover set',
    category: 'textiles',
    price: 89,
    compareAt: 119,
    rating: 4.6,
    reviews: 198,
    colours: [
      { name: 'Coral stripe', hex: '#ff5a3c' },
      { name: 'Indigo stripe', hex: '#4a3aff' },
      { name: 'Sunshine', hex: '#ffc93c' },
    ],
    materials: ['European linen', 'Hidden zip', 'Pre-washed'],
    images: [u('photo-1616628188859-7a11abb6fcc9'), u('photo-1616627561950-9f746e330187')],
    blurb: 'Three linen covers that instantly reupholster your sofa mood.',
    details:
      'A set of three 45cm covers in our signature wide-stripe weave. European flax linen gets softer with every wash — these ship pre-washed so they feel broken-in on day one. Hidden zips, piped edges, and covers that fit any 45cm feather or foam insert.',
    care: ['Machine wash cold', 'Tumble dry low or line dry', 'Warm iron if you want crisp stripes'],
  },
  {
    id: 'p16',
    name: 'Hearth linen curtains',
    category: 'textiles',
    price: 199,
    rating: 4.7,
    reviews: 84,
    colours: [
      { name: 'Flax', hex: '#efe6d2' },
      { name: 'Stone', hex: '#b8b0a2' },
      { name: 'Forest', hex: '#3f5d45' },
    ],
    materials: ['100% European linen', 'Hidden tabs', 'Blackout lining option'],
    images: [u('photo-1528459801416-a9e53bbf4e17'), u('photo-1586023492125-27b2c045efd7')],
    blurb: 'Heavy, slouchy linen that turns harsh sunlight into a soft glow.',
    details:
      'Woven from heavyweight European linen with hidden tabs that disappear into the fold. The fabric hangs with a relaxed, lived-in drape — iron it and it will droop beautifully by Tuesday. Sold per pair, sized 140×240cm with a 10cm hem allowance.',
    care: ['Machine wash cold, gentle cycle', 'Line dry or tumble low', 'Embrace the wrinkles — that is linen being linen'],
    isNew: true,
  },
  // ---- Ceramics ----
  {
    id: 'p17',
    name: 'Dune stoneware vase',
    category: 'ceramics',
    price: 139,
    rating: 4.9,
    reviews: 263,
    colours: [
      { name: 'Sand', hex: '#e0d3b8' },
      { name: 'Terracotta', hex: '#b55a3c' },
      { name: 'Charcoal', hex: '#3a3a3f' },
    ],
    materials: ['High-fired stoneware', 'Matte glaze', 'Watertight'],
    images: [u('photo-1578500494198-246f612d3b3d'), u('photo-1612196808214-b7e239e5f6dc')],
    blurb: 'A hand-thrown vase with a wabi-sabi silhouette and a watertight seal.',
    details:
      'Thrown on the wheel, trimmed by hand, and glazed in a matte finish that looks different every time the light moves. The neck is sealed watertight — fill it with fresh stems or dried grass and it works beautifully either way.',
    care: ['Hand wash with mild soap', 'Do not put in dishwasher', 'Dry thoroughly before storing'],
    isBestseller: true,
  },
  {
    id: 'p18',
    name: 'Ember mug pair',
    category: 'ceramics',
    price: 59,
    rating: 4.8,
    reviews: 341,
    colours: [
      { name: 'Mustard', hex: '#d9a441' },
      { name: 'Indigo', hex: '#4a3aff' },
      { name: 'Mint', hex: '#3ddba7' },
      { name: 'Blush', hex: '#ff9ec4' },
    ],
    materials: ['Speckled stoneware', 'Ergonomic handle', '350ml'],
    images: [u('photo-1514228742587-6b1558fcca3d'), u('photo-1514222134-b57cbb8ce073')],
    blurb: 'Two generously handled mugs that make any drink feel like a ritual.',
    details:
      'A satisfying heft, a handle shaped for a curled grip, and a speckled glaze that hides the coffee ring of a long life. Dishwasher- and microwave-safe, sized at 350ml — the right size for a slow morning.',
    care: ['Dishwasher and microwave safe', 'Avoid thermal shock (no freezer-to-microwave)', 'Stack carefully — they are friends, not nesting dolls'],
    isBestseller: true,
  },
  {
    id: 'p19',
    name: 'Ridge serving bowl',
    category: 'ceramics',
    price: 119,
    rating: 4.7,
    reviews: 89,
    colours: [
      { name: 'Oat', hex: '#eadfc8' },
      { name: 'Slate', hex: '#5c6470' },
    ],
    materials: ['Wheel-thrown stoneware', 'Reactive glaze', '32cm'],
    images: [u('photo-1576020799627-aeac74d58064'), u('photo-1610701596007-11502861dcfa')],
    blurb: 'A wide, low bowl built for salads, pasta, and dramatic centrepieces.',
    details:
      'Thrown wide and shallow so food has room to be food. The reactive glaze means no two bowls fire exactly alike — each carries its own cloudy blooms and edges. Deep enough for soup, wide enough for a loaf of bread.',
    care: ['Dishwasher safe', 'Microwave safe', 'Hand dry to keep the glaze looking new'],
  },
  {
    id: 'p20',
    name: 'Petal bud vases (set of 3)',
    category: 'ceramics',
    price: 99,
    rating: 4.8,
    reviews: 176,
    colours: [
      { name: 'Blush trio', hex: '#ffb8cf' },
      { name: 'Earth trio', hex: '#b55a3c' },
    ],
    materials: ['Bud vases', 'Matte glaze', '3 heights'],
    images: [u('photo-1610701596061-2ecf227e85b2'), u('photo-1612196808214-b7e239e5f6dc')],
    blurb: 'Three petite vases that turn a single stem into a whole arrangement.',
    details:
      'A trio of bud vases in graduated heights — 10, 14 and 18cm — designed to cluster on a sill, a shelf, or a bathroom ledge. Each holds a few stems or a single branch. Sold as a set of three.',
    care: ['Hand wash recommended', 'Fill with water only when in use', 'Keep out of reach of very small children'],
    isNew: true,
  },
]

export function getProduct(id: string) {
  return PRODUCTS.find((p) => p.id === id)
}

export function relatedProducts(product: Product, count = 4) {
  const same = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id)
  const rest = PRODUCTS.filter((p) => p.category !== product.category)
  return [...same, ...rest].slice(0, count)
}

export function byCategory(cat: CategoryId) {
  return PRODUCTS.filter((p) => p.category === cat)
}
