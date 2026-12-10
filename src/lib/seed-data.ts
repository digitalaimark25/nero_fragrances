import {
  Governorate,
  PerkItem,
  Product,
  PromoCode,
  StoreSettings,
} from "@/types/nero";

export const SAMPLE_PRODUCTS: Product[] = [
  {
    id: "cinnamon-rush",
    name: "Cinnamon Rush",
    slug: "cinnamon-rush",
    subtitle: "Velvety Ceylon spice meets molten salted caramel",
    concentration: "EXTRAIT DE PARFUM",
    category: "Warm & Spicy",
    gender: "for-him",
    price: 1250,
    compareAtPrice: 1500,
    image: "/images/cinnamon-rush.jpg",
    cutoutImage: "/images/cinnamon-rush-cutout.png",
    imageUrl: "/images/cinnamon-rush.jpg",
    hasTransparentBg: true,
    notes: ["Cinnamon", "Caramel", "Vanilla", "Amberwood"],
    orbitNotes: ["cinnamon", "caramel", "vanilla"],
    pyramid: {
      top: ["Ceylon Cinnamon", "Warm Cardamom", "Italian Bergamot"],
      heart: ["Salted Caramel", "Spiced Honey", "Roasted Praline"],
      base: ["Madagascar Vanilla", "Amberwood", "Siam Benzoin"],
    },
    description:
      "Our signature Cairo evening gourmand. Cinnamon Rush opens with crushed Ceylon bark and warm cardamom before melting into rich caramel, Madagascar vanilla, and luminous amberwood that lingers for 12+ hours.",
    longevity: "12–16 Hours",
    rating: 4.9,
    reviewCount: 184,
    stockStatus: "In Stock",
    featured: true,
    createdAt: 1730000001000,
  },
  {
    id: "inferno",
    name: "Inferno",
    slug: "inferno",
    subtitle: "Smoldering amber resin & dark smoked cedarwood",
    concentration: "EXTRAIT DE PARFUM",
    category: "Woody & Oud",
    gender: "for-him",
    price: 1250,
    compareAtPrice: 1500,
    image: "/images/inferno.jpg",
    cutoutImage: "/images/inferno-cutout.png",
    imageUrl: "/images/inferno.jpg",
    hasTransparentBg: true,
    notes: ["Spiced Amber", "Smoky Woods", "Vanilla"],
    orbitNotes: ["amber", "smoky-woods", "vanilla"],
    pyramid: {
      top: ["Black Pepper", "Red Saffron", "Frankincense"],
      heart: ["Spiced Amber", "Smoked Cedar", "Spanish Labdanum"],
      base: ["Aged Oud", "Charred Guaiac Wood", "Dark Vanilla"],
    },
    description:
      "Unapologetically magnetic. Inferno layers resinous spiced amber and sacred incense over charred cedarwood and smooth dark vanilla—crafted to turn heads the moment you enter the room.",
    longevity: "14+ Hours",
    rating: 4.8,
    reviewCount: 142,
    stockStatus: "In Stock",
    featured: true,
    createdAt: 1730000002000,
  },
  {
    id: "coconut-nero",
    name: "Coconut Nero",
    slug: "coconut-nero",
    subtitle: "Sunlit tropical coconut chilled with crisp ginger",
    concentration: "EXTRAIT DE PARFUM",
    category: "Fresh & Tropical",
    gender: "for-her",
    price: 1200,
    compareAtPrice: 1450,
    image: "/images/coconut-nero.jpg",
    cutoutImage: "/images/coconut-nero-cutout.png",
    imageUrl: "/images/coconut-nero.jpg",
    hasTransparentBg: true,
    notes: ["Coconut", "Pineapple", "Fresh Ginger"],
    orbitNotes: ["coconut", "pineapple", "ginger"],
    pyramid: {
      top: ["Fresh Ginger", "Crushed Pineapple", "Coastal Lime"],
      heart: ["Creamy Coconut", "White Tea", "Tiare Blossom"],
      base: ["Sun-Bleached Driftwood", "White Musk", "Tonka Bean"],
    },
    description:
      "Mediterranean sunlight bottled. Bright pineapple and zesty fresh ginger cut through velvety coconut cream and clean white musk for an effortlessly fresh, all-day signature.",
    longevity: "12+ Hours",
    rating: 4.9,
    reviewCount: 98,
    stockStatus: "In Stock",
    featured: true,
    createdAt: 1730000003000,
  },
];

export const DEFAULT_SHIPPING_RATES: Record<Governorate, number> = {
  Cairo: 60,
  Giza: 60,
  Alexandria: 75,
  Delta: 85,
  "Upper Egypt": 95,
};

export const GOVERNORATES: Governorate[] = [
  "Cairo",
  "Giza",
  "Alexandria",
  "Delta",
  "Upper Egypt",
];

export const DEFAULT_PERKS_BANNER: PerkItem[] = [
  {
    id: "perk-1",
    icon: "gift",
    text: "Free 5 ml tester included",
  },
  {
    id: "perk-2",
    icon: "truck",
    text: "Free delivery all over Egypt",
  },
  {
    id: "perk-3",
    icon: "refresh",
    text: "Try it for 3 days, exchange if it’s not for you",
  },
];

export const DEFAULT_SETTINGS: StoreSettings = {
  marqueeText:
    "✦ FAST SHIPPING ACROSS EGYPT • CASH ON DELIVERY • FREE SAMPLE WITH EVERY BOTTLE ✦",
  shippingRates: DEFAULT_SHIPPING_RATES,
  instapayHandle: "nerofragrances@instapay",
  vodafoneCashNumber: "0100 000 0000",
  perksBanner: DEFAULT_PERKS_BANNER,
};

export const DEFAULT_PROMO_CODES: PromoCode[] = [
  {
    id: "nero10",
    code: "NERO10",
    type: "percent",
    value: 10,
    active: true,
    description: "10% off your first Nero Extrait order",
  },
  {
    id: "cairo100",
    code: "CAIRO100",
    type: "fixed",
    value: 100,
    active: true,
    description: "100 EGP off orders across Egypt",
  },
];

export const CLIENT_REVIEWS = [
  {
    id: "rev-1",
    author: "Nour El-Din",
    city: "Zamalek, Cairo",
    scent: "Cinnamon Rush",
    rating: 5,
    quote:
      "I sprayed Cinnamon Rush at 9 AM before work and my friend asked what I was wearing at 11 PM. The caramel dry-down is pure luxury.",
    verified: true,
  },
  {
    id: "rev-2",
    author: "Youssef Mansour",
    city: "Sheikh Zayed, Giza",
    scent: "Inferno",
    rating: 5,
    quote:
      "Ordered Inferno after seeing it on Instagram. The heavy marble-cap bottle feels like a 10,000 EGP niche house, and the smoky amber lasts days on jackets.",
    verified: true,
  },
  {
    id: "rev-3",
    author: "Salma Hassan",
    city: "Kafr Abdo, Alexandria",
    scent: "Coconut Nero",
    rating: 5,
    quote:
      "Not a synthetic sunscreen coconut at all—fresh ginger makes it crisp and addictive. Arrived in Alexandria in 48 hours with a free sample!",
    verified: true,
  },
  {
    id: "rev-4",
    author: "Karim Tarek",
    city: "New Cairo",
    scent: "3-Scent Discovery Set",
    rating: 5,
    quote:
      "Started with the 250 EGP discovery set, fell in love with all three, and ordered full 100ml bottles of Cinnamon Rush and Inferno the same week.",
    verified: true,
  },
];
