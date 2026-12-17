export interface SeedCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  image: string;
  accentColor: string;
  sortOrder: number;
}

export interface SeedVariant {
  id: string;
  sku: string;
  label: string;
  colorHex: string | null;
  priceCents: number; // Exact INR Paise (₹1 = 100)
  compareAtCents: number | null; // Exact MRP in INR Paise
  negotiatedCents: number | null; // Special / Negotiated Price in INR Paise
  stockQty: number;
}

export interface SeedReview {
  id: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
}

export interface SeedProduct {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  categoryId: string;
  badge: string | null;
  images: string[];
  specs: Record<string, string>;
  highlights: string[];
  offers: string[];
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  isBestseller: boolean;
  variants: SeedVariant[];
  reviews: SeedReview[];
}

const DEFAULT_OFFERS = [
  "Special Price: Direct WhatsApp Negotiated Deal price unlocked on this item",
  "Prepaid Offer: Zero extra fee + FREE Delivery on UPI / Online payment",
  "Combo Offer: Buy any 2 kitchen utensils & ask for extra 10% bundle discount on WhatsApp",
  "COD Available: Pay on delivery anywhere with just ₹39 COD handling charge",
];

export const SEED_CATEGORIES: SeedCategory[] = [
  {
    id: "cat_sets",
    name: "Utensil Sets & Holders",
    slug: "utensil-sets-holders",
    description:
      "Complete countertop utensil kits with ceramic crocks and acacia or stainless handles.",
    icon: "Utensils",
    image: "/api/art/artisan-silicone-acacia-utensil-set?v=1",
    accentColor: "#1D2A49",
    sortOrder: 1,
  },
  {
    id: "cat_spatulas",
    name: "Spatulas & Turners",
    slug: "spatulas-turners",
    description:
      "Scratch-safe silicone spatulas, slotted fish turners, and hand-carved wooden spurtles.",
    icon: "Utensils",
    image: "/api/art/seamless-unibody-silicone-spatula-trio?v=1",
    accentColor: "#1D2A49",
    sortOrder: 2,
  },
  {
    id: "cat_knives",
    name: "Knives & Chopping",
    slug: "knives-chopping",
    description:
      "Forged Damascus chef knives, Santoku blades, and detachable kitchen shears.",
    icon: "Utensils",
    image: "/api/art/forged-8-inch-damascus-chefs-knife?v=1",
    accentColor: "#1D2A49",
    sortOrder: 3,
  },
  {
    id: "cat_tongs",
    name: "Tongs & Grabbers",
    slug: "tongs-grabbers",
    description:
      "One-hand pull-lock cooking tongs, grill tweezers, and non-scratch air-fryer tongs.",
    icon: "Utensils",
    image: "/api/art/one-hand-locking-silicone-tongs-duo?v=1",
    accentColor: "#1D2A49",
    sortOrder: 4,
  },
  {
    id: "cat_ladles",
    name: "Ladles & Serving Spoons",
    slug: "ladles-serving-spoons",
    description:
      "Drip-free pour-spout soup ladles, deep curry spoons, and pasta servers.",
    icon: "Utensils",
    image: "/api/art/drip-free-pour-spout-soup-ladle-set?v=1",
    accentColor: "#1D2A49",
    sortOrder: 5,
  },
  {
    id: "cat_whisks",
    name: "Whisks & Baking Tools",
    slug: "whisks-baking-tools",
    description:
      "French balloon whisks, silicone basting brushes, and dough bench scrapers.",
    icon: "Utensils",
    image: "/api/art/french-balloon-whisk-basting-brush-duo?v=1",
    accentColor: "#1D2A49",
    sortOrder: 6,
  },
  {
    id: "cat_strainers",
    name: "Strainers & Skimmers",
    slug: "strainers-skimmers",
    description:
      "Woven stainless spider skimmers, fine-mesh tea/flour sieves, and oil strainers.",
    icon: "Utensils",
    image: "/api/art/woven-spider-skimmer-fine-strainer-duo?v=1",
    accentColor: "#1D2A49",
    sortOrder: 7,
  },
  {
    id: "cat_prep",
    name: "Peelers & Measuring",
    slug: "measuring-prep-tools",
    description:
      "Engraved brass measuring spoons, swivel Y-peelers, and micro-zester graters.",
    icon: "Utensils",
    image: "/api/art/engraved-measuring-cups-spoons-peeler-kit?v=1",
    accentColor: "#1D2A49",
    sortOrder: 8,
  },
];

export const SEED_PRODUCTS: SeedProduct[] = [
  {
    id: "prod_silicone_utensil_set",
    name: "Artisan 7-Piece Silicone & Acacia Utensil Set",
    slug: "artisan-silicone-acacia-utensil-set",
    subtitle: "450°F Platinum Silicone + Weighted Ceramic Crock",
    description:
      "Upgrade every stir, flip, and fold. Crafted with LFGB food-grade platinum silicone heads that never scratch non-stick pans, paired with ergonomic sustainable acacia wood handles and a weighted countertop ceramic holder.",
    categoryId: "cat_sets",
    badge: "Bestseller",
    images: [
      "/api/art/artisan-silicone-acacia-utensil-set?v=1",
      "/api/art/artisan-silicone-acacia-utensil-set?v=2",
      "/api/art/artisan-silicone-acacia-utensil-set?v=3",
      "/api/art/artisan-silicone-acacia-utensil-set?v=4",
    ],
    specs: {
      Material: "Platinum Food-Grade Silicone & Natural Acacia Wood",
      "Pack Of": "7 Pieces (6 Utensils + 1 Ceramic Holder)",
      "Heat Resistance": "Up to 232°C / 450°F",
      "Food Safety": "100% BPA-Free, PTFE-Free & Odor Resistant",
      "Country of Origin": "India",
    },
    highlights: [
      "Scratch-safe for ceramic & non-stick cookware",
      "Seamless heads trap zero food residue",
      "Includes weighted matte ceramic countertop caddy",
    ],
    offers: [
      "Special Negotiated Price: Get it for ₹1,349 on direct WhatsApp Prepaid order",
      ...DEFAULT_OFFERS.slice(1),
    ],
    rating: 4.9,
    reviewCount: 214,
    isFeatured: true,
    isBestseller: true,
    variants: [
      {
        id: "var_utensil_terracotta",
        sku: "DLC-UT-001-TC",
        label: "7-Pc Set • Terracotta",
        colorHex: "#C25E43",
        priceCents: 149900,
        compareAtCents: 219900,
        negotiatedCents: 134900,
        stockQty: 42,
      },
      {
        id: "var_utensil_sage",
        sku: "DLC-UT-001-SG",
        label: "7-Pc Set • Sage Olive",
        colorHex: "#5F7A61",
        priceCents: 149900,
        compareAtCents: 219900,
        negotiatedCents: 134900,
        stockQty: 28,
      },
      {
        id: "var_utensil_oat",
        sku: "DLC-UT-001-OT",
        label: "7-Pc Set • Oat Cream",
        colorHex: "#D8CFC2",
        priceCents: 149900,
        compareAtCents: 219900,
        negotiatedCents: 134900,
        stockQty: 35,
      },
    ],
    reviews: [
      {
        id: "rev_1",
        authorName: "Ananya R.",
        rating: 5,
        title: "Gorgeous on the counter and super sturdy!",
        comment:
          "Replaced all my plastic spatulas with the Terracotta set. Zero staining even with turmeric curries.",
        createdAt: "2026-11-28T10:15:00Z",
      },
      {
        id: "rev_2",
        authorName: "Meera K.",
        rating: 5,
        title: "Balanced and easy to clean",
        comment:
          "The acacia handles feel warm in the hand, and the ceramic holder doesn't tip over.",
        createdAt: "2026-12-03T14:40:00Z",
      },
    ],
  },
  {
    id: "prod_stainless_10pc_carousel",
    name: "Pro-Forged 304 Stainless Steel 6-Piece Utensil Rack Set",
    slug: "pro-forged-stainless-utensil-rack-set",
    subtitle: "Brushed 18/10 Steel • Hollow Cool-Touch Handles + Counter Stand",
    description:
      "Built for lifetime durability in high-heat kitchens. Heavy-gauge brushed 304 stainless steel heads with heat-insulated ergonomic handles and a sleek minimalist hanging bar.",
    categoryId: "cat_sets",
    badge: "Pro Grade",
    images: [
      "/api/art/pro-forged-stainless-utensil-rack-set?v=1",
      "/api/art/pro-forged-stainless-utensil-rack-set?v=2",
      "/api/art/pro-forged-stainless-utensil-rack-set?v=3",
      "/api/art/pro-forged-stainless-utensil-rack-set?v=4",
    ],
    specs: {
      Material: "18/10 (304) Brushed Stainless Steel",
      "Pack Of": "6 Pieces + Countertop Rack",
      "Dishwasher Safe": "Yes — Rust & Warp Proof",
      Included:
        "Skimmer, Deep Ladle, Slotted Turner, Pasta Server, Carving Fork + Counter Stand",
    },
    highlights: [
      "Dishwasher-safe seamless one-piece forged steel",
      "Hollow stay-cool handles never overheat on stove",
      "Space-saving vertical countertop stand included",
    ],
    offers: DEFAULT_OFFERS,
    rating: 4.8,
    reviewCount: 132,
    isFeatured: true,
    isBestseller: false,
    variants: [
      {
        id: "var_ss_set_6pc",
        sku: "DLC-UT-002-SS",
        label: "6-Piece Steel Set",
        colorHex: "#9CA3AF",
        priceCents: 189900,
        compareAtCents: 269900,
        negotiatedCents: 174900,
        stockQty: 24,
      },
    ],
    reviews: [],
  },
  {
    id: "prod_silicone_spatula_trio",
    name: "Seamless Unibody Silicone Spatula & Spoonula Trio",
    slug: "seamless-unibody-silicone-spatula-trio",
    subtitle: "Steel-Core Flex • Jar Scraper, Wide Spatula & Deep Spoonula",
    description:
      "Zero seams, zero cracks for water or batter to hide in. Reinforced internal stainless steel core gives firm lifting strength with flexible feather-thin edges that scrape mixing bowls spotless.",
    categoryId: "cat_spatulas",
    badge: "Daily Essential",
    images: [
      "/api/art/seamless-unibody-silicone-spatula-trio?v=1",
      "/api/art/seamless-unibody-silicone-spatula-trio?v=2",
      "/api/art/seamless-unibody-silicone-spatula-trio?v=3",
      "/api/art/seamless-unibody-silicone-spatula-trio?v=4",
    ],
    specs: {
      Construction: "1-Piece Molded Platinum Silicone over Steel Core",
      "Pack Of": "3 Spatulas",
      "Max Temp": "260°C / 500°F High-Heat Safe",
      "Dishwasher Safe": "100% Top & Bottom Rack Safe",
    },
    highlights: [
      "Scrapes every last drop of batter, chutney & sauce",
      "Rigid steel core + soft flexible non-scratch rim",
      "Dishwasher-safe hygienic unibody build",
    ],
    offers: DEFAULT_OFFERS,
    rating: 4.9,
    reviewCount: 286,
    isFeatured: true,
    isBestseller: true,
    variants: [
      {
        id: "var_trio_terracotta",
        sku: "DLC-SP-001-TC",
        label: "Set of 3 • Terracotta",
        colorHex: "#C25E43",
        priceCents: 59900,
        compareAtCents: 89900,
        negotiatedCents: 52900,
        stockQty: 65,
      },
      {
        id: "var_trio_charcoal",
        sku: "DLC-SP-001-CH",
        label: "Set of 3 • Espresso",
        colorHex: "#292524",
        priceCents: 59900,
        compareAtCents: 89900,
        negotiatedCents: 52900,
        stockQty: 48,
      },
    ],
    reviews: [],
  },
  {
    id: "prod_slotted_fish_dosa_turner",
    name: "Beveled Flex Slotted Turner & Dosa Flipper",
    slug: "beveled-flex-slotted-turner-flipper",
    subtitle: "Ultra-Thin Silicone-Edge Spring Steel Blade • Walnut Grip",
    description:
      "Glides effortlessly beneath delicate crepes, crispy dosas, sunny-side eggs, and flaky fish fillets without tearing.",
    categoryId: "cat_spatulas",
    badge: "Chef Favorite",
    images: [
      "/api/art/beveled-flex-slotted-turner-flipper?v=1",
      "/api/art/beveled-flex-slotted-turner-flipper?v=2",
      "/api/art/beveled-flex-slotted-turner-flipper?v=3",
      "/api/art/beveled-flex-slotted-turner-flipper?v=4",
    ],
    specs: {
      Blade: "Flexible Spring Steel + High-Temp Silicone Bevel Edge",
      Handle: "Riveted American Walnut",
      Length: "31.5 cm Total Length",
    },
    highlights: [
      "Paper-thin beveled front edge slides cleanly under eggs & dosas",
      "Wide slots drain excess oil instantly",
      "Safe on cast iron, carbon steel & ceramic non-stick",
    ],
    offers: DEFAULT_OFFERS,
    rating: 4.8,
    reviewCount: 167,
    isFeatured: false,
    isBestseller: true,
    variants: [
      {
        id: "var_turner_std",
        sku: "DLC-SP-002-STD",
        label: "12.5-Inch Slotted Turner",
        colorHex: "#57534E",
        priceCents: 49900,
        compareAtCents: 74900,
        negotiatedCents: 44900,
        stockQty: 53,
      },
    ],
    reviews: [],
  },
  {
    id: "prod_teak_spurtle_set",
    name: "Hand-Carved Plantation Teak Wood Spurtle & Sauté Set (4-Pc)",
    slug: "hand-carved-teak-spurtle-saute-set",
    subtitle: "Organic Beeswax Finish • Flat Sauté, Slotted & Skinny Stirrers",
    description:
      "Naturally dense, moisture-resistant teak wood utensils shaped to reach every curved corner of your pots and kadhais without scratching.",
    categoryId: "cat_spatulas",
    badge: "Eco Craft",
    images: [
      "/api/art/hand-carved-teak-spurtle-saute-set?v=1",
      "/api/art/hand-carved-teak-spurtle-saute-set?v=2",
      "/api/art/hand-carved-teak-spurtle-saute-set?v=3",
      "/api/art/hand-carved-teak-spurtle-saute-set?v=4",
    ],
    specs: {
      Wood: "100% Solid Sustainably Harvested Teak",
      Finish: "Food-Safe Organic Beeswax & Mineral Oil",
      "Pack Of": "4 Wooden Utensils",
    },
    highlights: [
      "Naturally antibacterial tight wood grain",
      "Never conducts heat—comfortable for slow simmering",
      "Zero glue, zero lacquer, zero microplastics",
    ],
    offers: DEFAULT_OFFERS,
    rating: 4.8,
    reviewCount: 119,
    isFeatured: false,
    isBestseller: false,
    variants: [
      {
        id: "var_teak_4pc",
        sku: "DLC-SP-003-4PC",
        label: "4-Piece Teak Set",
        colorHex: "#92400E",
        priceCents: 79900,
        compareAtCents: 119900,
        negotiatedCents: 69900,
        stockQty: 44,
      },
    ],
    reviews: [],
  },
  {
    id: "prod_damascus_chef_knife",
    name: "Forged 8-Inch Damascus Chef's Knife",
    slug: "forged-8-inch-damascus-chefs-knife",
    subtitle: "67-Layer High-Carbon Steel • Olivewood Full-Tang Handle",
    description:
      "Precision-honed to a razor 15° edge per side for effortless dicing, mincing, and julienning. Balanced right at the pinch-grip bolster.",
    categoryId: "cat_knives",
    badge: "Chef's Pick",
    images: [
      "/api/art/forged-8-inch-damascus-chefs-knife?v=1",
      "/api/art/forged-8-inch-damascus-chefs-knife?v=2",
      "/api/art/forged-8-inch-damascus-chefs-knife?v=3",
      "/api/art/forged-8-inch-damascus-chefs-knife?v=4",
    ],
    specs: {
      "Blade Steel": "67-Layer VG-10 Core Damascus Stainless Steel",
      Hardness: "60 ± 1 HRC Rockwell",
      "Edge Angle": "15° Hand-finished Double Bevel",
      Handle: "Mediterranean Olivewood, Full Tang + Walnut Guard",
    },
    highlights: [
      "Slices tomatoes & herbs paper-thin without crushing",
      "Includes magnetic walnut blade sheath for safe drawer storage",
      "Ergonomic bolster fits all hand sizes comfortably",
    ],
    offers: DEFAULT_OFFERS,
    rating: 4.9,
    reviewCount: 148,
    isFeatured: true,
    isBestseller: true,
    variants: [
      {
        id: "var_knife_8in",
        sku: "DLC-KN-001-8IN",
        label: "8-Inch Chef Knife",
        colorHex: "#78716C",
        priceCents: 219900,
        compareAtCents: 299900,
        negotiatedCents: 199900,
        stockQty: 19,
      },
      {
        id: "var_knife_duo",
        sku: "DLC-KN-001-DUO",
        label: "Chef 8\" + Paring 4\" Duo",
        colorHex: "#44403C",
        priceCents: 289900,
        compareAtCents: 399900,
        negotiatedCents: 264900,
        stockQty: 12,
      },
    ],
    reviews: [
      {
        id: "rev_3",
        authorName: "Rohan S.",
        rating: 5,
        title: "Razor sharp straight out of the box",
        comment: "Prep time literally dropped in half. Balance is spot on.",
        createdAt: "2026-12-01T09:00:00Z",
      },
    ],
  },
  {
    id: "prod_heavy_duty_kitchen_shears",
    name: "Come-Apart Forged Poultry & Herb Kitchen Shears",
    slug: "forged-kitchen-herb-poultry-shears",
    subtitle: "Micro-Serrated Stainless Blades • 1-Second Detachable Wash",
    description:
      "Snip fresh coriander, trim poultry, crack walnuts, and open stubborn packages cleanly. Blades unhook at 90° for full sanitizing.",
    categoryId: "cat_knives",
    badge: "Smart Prep",
    images: [
      "/api/art/forged-kitchen-herb-poultry-shears?v=1",
      "/api/art/forged-kitchen-herb-poultry-shears?v=2",
      "/api/art/forged-kitchen-herb-poultry-shears?v=3",
      "/api/art/forged-kitchen-herb-poultry-shears?v=4",
    ],
    specs: {
      Steel: "High-Carbon 420J2 Japanese Stainless Steel",
      Feature: "90° Quick-Detach Pivot + Built-In Bottle/Nut Opener",
      Length: "22 cm Heavy-Duty Grip",
    },
    highlights: [
      "Separates in 1 second for thorough hygienic washing",
      "Micro-serrated lower blade grips slippery stems & skin",
      "Ambidextrous cushioned non-slip handles",
    ],
    offers: DEFAULT_OFFERS,
    rating: 4.8,
    reviewCount: 97,
    isFeatured: false,
    isBestseller: false,
    variants: [
      {
        id: "var_shears_std",
        sku: "DLC-KN-002-STD",
        label: "Heavy-Duty Detachable Shears",
        colorHex: "#1C1917",
        priceCents: 54900,
        compareAtCents: 79900,
        negotiatedCents: 48900,
        stockQty: 58,
      },
    ],
    reviews: [],
  },
  {
    id: "prod_locking_tongs_duo",
    name: "One-Hand Pull-Lock Silicone-Tip Kitchen Tongs (9\" & 12\" Duo)",
    slug: "one-hand-locking-silicone-tongs-duo",
    subtitle: "Scalloped Non-Slip Grip • Built-In Counter Rest Stand",
    description:
      "Toss salads, sear proteins, and flip air-fryer veggies with precision. Elevated integrated stand props keep messy tips off your kitchen counter.",
    categoryId: "cat_tongs",
    badge: "2-Pack Value",
    images: [
      "/api/art/one-hand-locking-silicone-tongs-duo?v=1",
      "/api/art/one-hand-locking-silicone-tongs-duo?v=2",
      "/api/art/one-hand-locking-silicone-tongs-duo?v=3",
      "/api/art/one-hand-locking-silicone-tongs-duo?v=4",
    ],
    specs: {
      Sizes: "9-Inch Everyday Prep Tong + 12-Inch Grill/Stove Tong",
      Frame: "1mm Extra-Thick 304 Stainless Steel",
      Tips: "BPA-Free Scalloped Silicone (450°F Rated)",
    },
    highlights: [
      "Smooth thumb-pull lock opens and closes with one hand",
      "Built-in feet keep dirty tips off your countertop",
      "Includes both 9-inch and 12-inch sizes",
    ],
    offers: DEFAULT_OFFERS,
    rating: 4.9,
    reviewCount: 204,
    isFeatured: true,
    isBestseller: true,
    variants: [
      {
        id: "var_tongs_terracotta",
        sku: "DLC-LD-001-TC",
        label: "9\" + 12\" Duo • Terracotta",
        colorHex: "#C25E43",
        priceCents: 69900,
        compareAtCents: 99900,
        negotiatedCents: 62900,
        stockQty: 61,
      },
      {
        id: "var_tongs_sage",
        sku: "DLC-LD-001-SG",
        label: "9\" + 12\" Duo • Sage",
        colorHex: "#5F7A61",
        priceCents: 69900,
        compareAtCents: 99900,
        negotiatedCents: 62900,
        stockQty: 39,
      },
    ],
    reviews: [],
  },
  {
    id: "prod_pour_spout_soup_ladle",
    name: "Deep Drip-Free Pour-Spout Soup & Curry Ladle + Serving Spoon",
    slug: "drip-free-pour-spout-soup-ladle-set",
    subtitle: "150ml Brushed 304 Steel Bowl • Dual Left/Right Pour Lips",
    description:
      "Serve hot dals, curries, gravies, and broths without a single drop hitting your tablecloth. Includes a matching deep solid basting & serving spoon.",
    categoryId: "cat_ladles",
    badge: "Zero Drip",
    images: [
      "/api/art/drip-free-pour-spout-soup-ladle-set?v=1",
      "/api/art/drip-free-pour-spout-soup-ladle-set?v=2",
      "/api/art/drip-free-pour-spout-soup-ladle-set?v=3",
      "/api/art/drip-free-pour-spout-soup-ladle-set?v=4",
    ],
    specs: {
      Material: "Heavy-Gauge 304 Brushed Stainless Steel",
      Capacity: "150 ml Deep Ladle + 60 ml Serving Spoon",
      Handle: "Ergonomic Satin-Finish Hook Handle",
    },
    highlights: [
      "Dual-sided precision pour spouts work left- or right-handed",
      "Thick one-piece forged neck never bends on thick stews",
      "Dishwasher-safe mirror rim & brushed grip",
    ],
    offers: DEFAULT_OFFERS,
    rating: 4.8,
    reviewCount: 112,
    isFeatured: false,
    isBestseller: false,
    variants: [
      {
        id: "var_ladle_duo",
        sku: "DLC-LD-003-2PC",
        label: "Ladle + Serving Spoon Duo",
        colorHex: "#9CA3AF",
        priceCents: 64900,
        compareAtCents: 89900,
        negotiatedCents: 57900,
        stockQty: 42,
      },
    ],
    reviews: [],
  },
  {
    id: "prod_french_balloon_whisk_brush",
    name: "11-Wire French Balloon Whisk & Silicone Basting Brush Duo",
    slug: "french-balloon-whisk-basting-brush-duo",
    subtitle: "Waterproof Sealed Barrel • Whip Eggs, Batter & Glazes Fast",
    description:
      "High-tension spring-steel wires incorporate air twice as fast for fluffy omelettes, pancakes, and whipped cream, paired with a heat-proof pastry/tawa oil brush.",
    categoryId: "cat_whisks",
    badge: "Whip & Bake",
    images: [
      "/api/art/french-balloon-whisk-basting-brush-duo?v=1",
      "/api/art/french-balloon-whisk-basting-brush-duo?v=2",
      "/api/art/french-balloon-whisk-basting-brush-duo?v=3",
      "/api/art/french-balloon-whisk-basting-brush-duo?v=4",
    ],
    specs: {
      Whisk: "28 cm 11-Tine 304 Stainless Steel Balloon Whisk",
      Brush: "26 cm One-Piece Platinum Silicone Oil & Glaze Brush",
      "Dishwasher Safe": "Yes — Waterproof Sealed Handle",
    },
    highlights: [
      "Waterproof handle seal stops soapy water from leaking out",
      "Silicone bristles never shed into hot pans or marinades",
      "Balanced weighted grip reduces wrist strain",
    ],
    offers: DEFAULT_OFFERS,
    rating: 4.9,
    reviewCount: 129,
    isFeatured: false,
    isBestseller: true,
    variants: [
      {
        id: "var_whisk_duo",
        sku: "DLC-WH-001-2PC",
        label: "Whisk + Basting Brush Duo",
        colorHex: "#9CA3AF",
        priceCents: 57900,
        compareAtCents: 79900,
        negotiatedCents: 51900,
        stockQty: 47,
      },
    ],
    reviews: [],
  },
  {
    id: "prod_spider_skimmer_strainer_duo",
    name: "Woven Mesh Spider Frying Skimmer & Fine Sieve Strainer Duo",
    slug: "woven-spider-skimmer-fine-strainer-duo",
    subtitle: "14cm Frying Basket + Double-Mesh Flour/Tea Strainer",
    description:
      "Lift crispy puris, pakoras, blanched veggies, and dumplings out of boiling oil or water in seconds while draining cleanly.",
    categoryId: "cat_strainers",
    badge: "Stove Classic",
    images: [
      "/api/art/woven-spider-skimmer-fine-strainer-duo?v=1",
      "/api/art/woven-spider-skimmer-fine-strainer-duo?v=2",
      "/api/art/woven-spider-skimmer-fine-strainer-duo?v=3",
      "/api/art/woven-spider-skimmer-fine-strainer-duo?v=4",
    ],
    specs: {
      Material: "18/8 Rust-Proof Woven Stainless Steel",
      Sizes: "14 cm Spider Skimmer + 10 cm Fine Double-Mesh Sieve",
      Handle: "Long 36 cm Heat-Safe Loop Handle",
    },
    highlights: [
      "Long handle keeps hands safely away from splattering oil",
      "Reinforced outer rim never warps or unravels",
      "Resting hook sits securely across pots and bowls",
    ],
    offers: DEFAULT_OFFERS,
    rating: 4.8,
    reviewCount: 141,
    isFeatured: false,
    isBestseller: false,
    variants: [
      {
        id: "var_strainer_duo",
        sku: "DLC-ST-001-2PC",
        label: "Spider Skimmer + Fine Sieve",
        colorHex: "#9CA3AF",
        priceCents: 74900,
        compareAtCents: 109900,
        negotiatedCents: 67900,
        stockQty: 38,
      },
    ],
    reviews: [],
  },
  {
    id: "prod_brass_measuring_peeler_kit",
    name: "Engraved Heavy-Gauge Measuring Cups, Spoons & Swivel Peeler Kit",
    slug: "engraved-measuring-cups-spoons-peeler-kit",
    subtitle: "11-Piece Nesting Steel Cups/Spoons + Razor Y-Peeler",
    description:
      "Deeply stamped metric & cup measurements on heavy-gauge nesting spoons and cups that fit narrow spice jars, paired with a Japanese-blade Y-peeler.",
    categoryId: "cat_prep",
    badge: "Baker's Pick",
    images: [
      "/api/art/engraved-measuring-cups-spoons-peeler-kit?v=1",
      "/api/art/engraved-measuring-cups-spoons-peeler-kit?v=2",
      "/api/art/engraved-measuring-cups-spoons-peeler-kit?v=3",
      "/api/art/engraved-measuring-cups-spoons-peeler-kit?v=4",
    ],
    specs: {
      Cups: "1/4, 1/3, 1/2, 2/3, 3/4, and 1 Cup (ml engraved)",
      Spoons: "1/4 tsp, 1/2 tsp, 1 tsp, 1/2 tbsp, 1 tbsp (Slim Rectangular)",
      Bonus: "Ultra-Sharp Swivel Stainless Y-Peeler",
    },
    highlights: [
      "Slim rectangular spoons fit directly inside spice jars",
      "Permanently stamped ml & tsp markings never rub off",
      "Includes razor-sharp swivel Y-peeler for effortless prep",
    ],
    offers: DEFAULT_OFFERS,
    rating: 4.9,
    reviewCount: 178,
    isFeatured: true,
    isBestseller: true,
    variants: [
      {
        id: "var_meas_brushed",
        sku: "DLC-PR-001-SS",
        label: "Brushed Steel (11-Pc)",
        colorHex: "#9CA3AF",
        priceCents: 84900,
        compareAtCents: 119900,
        negotiatedCents: 75900,
        stockQty: 49,
      },
      {
        id: "var_meas_brass",
        sku: "DLC-PR-001-BR",
        label: "Warm Brass Finish (11-Pc)",
        colorHex: "#D4AF6A",
        priceCents: 99900,
        compareAtCents: 139900,
        negotiatedCents: 89900,
        stockQty: 31,
      },
    ],
    reviews: [],
  },
];
