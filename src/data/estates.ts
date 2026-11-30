export type LightingMood = "golden" | "daylight" | "midnight";

export interface SpatialHotspot {
  id: string;
  label: string;
  category: "architecture" | "material" | "smart-home" | "view";
  x: number;
  y: number;
  summary: string;
  specification: string;
  provenance: string;
}

export interface EstateRoom {
  id: string;
  name: string;
  subtitle: string;
  floorLevel: string;
  dimensions: string;
  ceilingHeight: string;
  elevationFt: number;
  compassBearing: string;
  imageUrl: string;
  initialYaw: number;
  initialPitch: number;
  ambientSoundProfile: string;
  aiNarration: string;
  floorplanCoords: { x: number; y: number; width: number; height: number };
  hotspots: SpatialHotspot[];
}

export interface LuxuryEstate {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  location: string;
  shortLocation: string;
  neighborhood: string;
  coordinates: string;
  mlsId: string;
  price: number;
  priceFormatted: string;
  pricePerSqFt: number;
  sqft: number;
  bedrooms: number;
  bathrooms: number;
  yearBuilt: number;
  architect: string;
  hoaMonthly: number;
  propertyTaxAnnual: number;
  estimatedCapRate: string;
  appreciation5Yr: string;
  walkScore: number;
  energyRating: string;
  conciergePersona: {
    name: string;
    role: string;
    licenseId: string;
    phoneDisplay: string;
    greeting: string;
  };
  wisprDictionary: string[];
  highlights: string[];
  rooms: EstateRoom[];
}

export const LUXURY_ESTATES: LuxuryEstate[] = [
  {
    id: "tribeca-crown-penthouse",
    slug: "crown-penthouse-tribeca",
    name: "The Crown Penthouse",
    tagline: "Double-Height Sky Residence Above Lower Manhattan",
    location: "432 Greenwich Street, PH-A · Tribeca, New York",
    shortLocation: "Tribeca, NY",
    neighborhood: "Historic Tribeca North",
    coordinates: "40.7216° N, 74.0094° W",
    mlsId: "NYC-RLS-884920",
    price: 24850000,
    priceFormatted: "$24,850,000",
    pricePerSqFt: 3870,
    sqft: 6420,
    bedrooms: 4,
    bathrooms: 5.5,
    yearBuilt: 2025,
    architect: "Studio Kengo & Vandoren Partners",
    hoaMonthly: 6850,
    propertyTaxAnnual: 118400,
    estimatedCapRate: "4.6%",
    appreciation5Yr: "+31.4%",
    walkScore: 98,
    energyRating: "LEED Gold · Acoustic Triple-Glaze",
    conciergePersona: {
      name: "Elena Vance",
      role: "Senior Private Client Advisor",
      licenseId: "NY Lic. #104012984",
      phoneDisplay: "+1 (212) 555-0194",
      greeting:
        "Hi, welcome to The Crown Penthouse on the sixty-fourth floor in Tribeca. We're standing in the double-height Grand Salon at twilight. Just speak naturally whenever you'd like to step into the Chef's Kitchen, walk out to the Sky Terrace, inspect any finish, or go over monthly ownership numbers.",
    },
    wisprDictionary: [
      "Tribeca",
      "Calacatta Viola",
      "Gaggenau",
      "Lutron Ketra",
      "Roman Travertine",
      "HOA",
      "Vitrocsa",
      "cap rate",
    ],
    highlights: [
      "Private key-locked high-speed elevator vestibule opening directly onto the 64th floor",
      "22-foot triple-laminated low-iron glass curtain wall with 270° Hudson River & skyline views",
      "1,850 sq ft landscaped wrap-around terrace with heated salt-water infinity plunge pool",
      "24-hour white-glove concierge, automated subterranean valet vault, and residents' wellness club",
    ],
    rooms: [
      {
        id: "grand-salon",
        name: "Grand Sky Salon",
        subtitle: "Double-Height Living & Travertine Hearth",
        floorLevel: "64th Floor · West Wing",
        dimensions: "48' × 32'",
        ceilingHeight: "22' 4\"",
        elevationFt: 782,
        compassBearing: "268° WSW",
        imageUrl: "/estates/penthouse-living.jpg",
        initialYaw: 0,
        initialPitch: 0,
        ambientSoundProfile: "STC-48 Acoustic Isolation",
        aiNarration:
          "Notice how the twenty-two-foot low-iron glass walls open directly onto the Hudson River horizon. The monolithic hearth is hand-carved Roman travertine from Tivoli, paired with recessed circadian cove lighting that warms naturally at sunset.",
        floorplanCoords: { x: 10, y: 18, width: 42, height: 56 },
        hotspots: [
          {
            id: "travertine-hearth",
            label: "Roman Travertine Hearth",
            category: "material",
            x: 26,
            y: 54,
            summary: "22-foot monolithic flue clad in vein-cut Roman travertine.",
            specification: "Bookmatched 6cm slabs · Flueless architectural linear hearth",
            provenance: "Tivoli, Italy",
          },
          {
            id: "curtain-wall",
            label: "270° Structural Glass Wall",
            category: "architecture",
            x: 62,
            y: 38,
            summary: "Triple-glazed Schüco structural curtain wall rated to STC-48.",
            specification: "Low-iron solar glass · Motorized recessed linen & blackout shades",
            provenance: "Bielefeld, Germany",
          },
          {
            id: "ketra-cove",
            label: "Lutron Ketra Lighting",
            category: "smart-home",
            x: 48,
            y: 18,
            summary: "Full-spectrum architectural cove lighting synced to natural daylight.",
            specification: "1,400K–10,000K dynamic CRI >95 · Custom keypad scenes",
            provenance: "New York Custom Integration",
          },
        ],
      },
      {
        id: "chefs-atelier",
        name: "Chef's Kitchen",
        subtitle: "Calacatta Viola Island & Gaggenau Suite",
        floorLevel: "64th Floor · North Gallery",
        dimensions: "30' × 24'",
        ceilingHeight: "13' 6\"",
        elevationFt: 782,
        compassBearing: "185° S",
        imageUrl: "/estates/penthouse-kitchen.jpg",
        initialYaw: 4,
        initialPitch: -2,
        ambientSoundProfile: "Silent Remote Extraction",
        aiNarration:
          "Here in the Chef's Kitchen, the centerpiece is a sixteen-foot cantilevered Calacatta Viola marble island with rich cabernet veining. Behind fluted dark oak pocket doors sits a full Gaggenau 400 Series suite and a 480-bottle dual-zone wine vault.",
        floorplanCoords: { x: 52, y: 24, width: 24, height: 44 },
        hotspots: [
          {
            id: "calacatta-island",
            label: "Calacatta Viola Island",
            category: "material",
            x: 49,
            y: 66,
            summary: "Single-quarry honed marble waterfall island with hand-mitered edges.",
            specification: "Integrated Pitt gas & induction cooking · Dornbracht fixtures",
            provenance: "Carrara, Italy",
          },
          {
            id: "gaggenau-wall",
            label: "Gaggenau 400 Suite",
            category: "smart-home",
            x: 24,
            y: 44,
            summary: "Combi-steam oven, culinary warming drawer, and 480-bottle wine column.",
            specification: "Custom fluted smoked oak millwork · Champagne bronze pulls",
            provenance: "Baden-Württemberg, Germany",
          },
          {
            id: "south-skyline",
            label: "Harbor & Skyline View",
            category: "view",
            x: 77,
            y: 36,
            summary: "Protected southern view corridor stretching to One World Trade and New York Harbor.",
            specification: "Deeded air-rights view plane · Perimeter radiant floor heating",
            provenance: "Lower Manhattan",
          },
        ],
      },
      {
        id: "sky-terrace",
        name: "Sky Plunge Terrace",
        subtitle: "1,850 Sq Ft Private Wrap-Around Deck",
        floorLevel: "65th Floor · Upper Terrace",
        dimensions: "68' × 28'",
        ceilingHeight: "Open Sky",
        elevationFt: 798,
        compassBearing: "240° SW",
        imageUrl: "/estates/penthouse-terrace.jpg",
        initialYaw: -6,
        initialPitch: 2,
        ambientSoundProfile: "Wind-Baffled Acoustic Glass",
        aiNarration:
          "Out on the sixty-fifth-floor Sky Terrace, you have over eighteen hundred square feet of private outdoor space. The dark-stone infinity plunge pool stays heated year-round to ninety-eight degrees alongside a sunken travertine firepit lounge.",
        floorplanCoords: { x: 76, y: 14, width: 18, height: 66 },
        hotspots: [
          {
            id: "infinity-plunge",
            label: "Heated Infinity Plunge Pool",
            category: "architecture",
            x: 36,
            y: 63,
            summary: "Four-season UV salt-water plunge pool with hydrotherapy jets.",
            specification: "Acoustic structural isolation · Motorized concealed thermal cover",
            provenance: "Custom Architectural Basin",
          },
          {
            id: "sunken-firepit",
            label: "Sunken Fire Lounge",
            category: "material",
            x: 68,
            y: 58,
            summary: "Radiant snow-melt pavers and wind-shielded linear gas fire table.",
            specification: "All-season outdoor textiles · Integrated Sonance landscape audio",
            provenance: "Milan, Italy",
          },
        ],
      },
    ],
  },
  {
    id: "malibu-pacific-pavilion",
    slug: "pacific-horizon-malibu",
    name: "Pacific Horizon Villa",
    tagline: "Cantilevered Glass & Limestone Bluff Estate",
    location: "28910 Cliffside Drive · Point Dume, Malibu, CA",
    shortLocation: "Malibu, CA",
    neighborhood: "Point Dume Bluff",
    coordinates: "34.0019° N, 118.8065° W",
    mlsId: "CA-CLAW-240918",
    price: 31500000,
    priceFormatted: "$31,500,000",
    pricePerSqFt: 3992,
    sqft: 7890,
    bedrooms: 5,
    bathrooms: 6.5,
    yearBuilt: 2026,
    architect: "Olson & Cove Coastal Architecture",
    hoaMonthly: 950,
    propertyTaxAnnual: 346500,
    estimatedCapRate: "4.2%",
    appreciation5Yr: "+38.2%",
    walkScore: 64,
    energyRating: "Solar Microgrid · 3× Tesla Powerwall",
    conciergePersona: {
      name: "Julian Mercer",
      role: "Malibu Estates Director",
      licenseId: "CA DRE #02081942",
      phoneDisplay: "+1 (310) 555-0148",
      greeting:
        "Welcome to Pacific Horizon Villa on Point Dume in Malibu. We're standing in the cantilevered Ocean Salon overlooking the surf. Let me know anytime you'd like to step upstairs to the Primary Ocean Suite, inspect the pocketed glass walls, or review financing.",
    },
    wisprDictionary: [
      "Malibu",
      "Point Dume",
      "Vitrocsa",
      "Burmese teak",
      "Catalina",
      "cantilevered",
    ],
    highlights: [
      "125 feet of direct Point Dume bluff frontage with deeded private stairs to Little Dume cove",
      "44-foot motorized Swiss Vitrocsa disappearing glass wall merging salon and zero-edge pool",
      "Seismic caisson foundation engineered 45 feet into coastal bedrock",
      "Private screening room, cedar sauna, cold plunge, and 6-car collector's gallery",
    ],
    rooms: [
      {
        id: "ocean-salon",
        name: "Ocean Pavilion Salon",
        subtitle: "Cantilevered Living Above the Pacific",
        floorLevel: "Main Bluff Level",
        dimensions: "54' × 34'",
        ceilingHeight: "16' 0\"",
        elevationFt: 142,
        compassBearing: "212° SSW",
        imageUrl: "/estates/malibu-living.jpg",
        initialYaw: 0,
        initialPitch: 0,
        ambientSoundProfile: "Natural Pacific Surf",
        aiNarration:
          "The Ocean Salon cantilevers eighteen feet beyond the coastal bluff. Forty-four feet of Swiss Vitrocsa glass slides completely into a concealed limestone wall pocket, opening the entire living space directly over the infinity edge and Pacific horizon.",
        floorplanCoords: { x: 12, y: 20, width: 48, height: 54 },
        hotspots: [
          {
            id: "vitrocsa-pocket",
            label: "44-Ft Pocketed Glass Wall",
            category: "architecture",
            x: 55,
            y: 44,
            summary: "Motorized minimal-frame Swiss glass panels pocketed in 18 seconds.",
            specification: "Marine-grade anodized tracks · Coastal salt-resistant glazing",
            provenance: "Saint-Aubin, Switzerland",
          },
          {
            id: "teak-soffit",
            label: "Burmese Teak Acoustic Ceiling",
            category: "material",
            x: 42,
            y: 16,
            summary: "Micro-perforated reclaimed teak slats extending seamlessly outdoors.",
            specification: "FSC reclaimed old-growth timber · Concealed linear climate slots",
            provenance: "Custom Millwork, California",
          },
        ],
      },
      {
        id: "primary-sanctuary",
        name: "Primary Ocean Suite",
        subtitle: "Frameless Corner Glass & Travertine Spa",
        floorLevel: "Upper Coastal Wing",
        dimensions: "38' × 28'",
        ceilingHeight: "12' 8\"",
        elevationFt: 160,
        compassBearing: "245° WSW",
        imageUrl: "/estates/malibu-suite.jpg",
        initialYaw: -5,
        initialPitch: 0,
        ambientSoundProfile: "24 dBA Coastal Sanctuary",
        aiNarration:
          "Upstairs in the Primary Ocean Suite, two structural glass planes meet at a zero-mullion corner overlooking Catalina Island and Point Dume sunsets, paired with an open travertine spa bath and hand-carved soaking tub.",
        floorplanCoords: { x: 60, y: 22, width: 30, height: 50 },
        hotspots: [
          {
            id: "mitered-corner",
            label: "Zero-Mullion Ocean Corner",
            category: "view",
            x: 68,
            y: 42,
            summary: "Structural glass corner framing 180 degrees of coastline.",
            specification: "Recessed motorized linen & blackout pocket drapery",
            provenance: "Point Dume Coastline",
          },
          {
            id: "limestone-spa",
            label: "Monolithic Stone Soaking Tub",
            category: "material",
            x: 26,
            y: 62,
            summary: "Carved 1,400-lb limestone vessel with direct ocean sightlines.",
            specification: "Radiant heated stone slab floors · Private outdoor rain shower",
            provenance: "Bavaria, Germany",
          },
        ],
      },
    ],
  },
  {
    id: "kyoto-zen-sanctuary",
    slug: "kamo-zen-sanctuary-kyoto",
    name: "Nanzen-ji Courtyard Villa",
    tagline: "Modern Sukiya Cedar & Moss Garden Sanctuary",
    location: "84 Nanzenji Fukuchicho · Sakyo-ku, Kyoto",
    shortLocation: "Kyoto, Japan",
    neighborhood: "Nanzen-ji Temple Enclave",
    coordinates: "35.0116° N, 135.7929° E",
    mlsId: "JP-KYO-119045",
    price: 14200000,
    priceFormatted: "$14,200,000",
    pricePerSqFt: 2741,
    sqft: 5180,
    bedrooms: 4,
    bathrooms: 4.5,
    yearBuilt: 2025,
    architect: "Atelier Hashimoto Kyoto",
    hoaMonthly: 420,
    propertyTaxAnnual: 48900,
    estimatedCapRate: "5.1%",
    appreciation5Yr: "+29.8%",
    walkScore: 89,
    energyRating: "Geothermal Hydronic Floor Heating",
    conciergePersona: {
      name: "Kenji Takahashi",
      role: "Heritage Estates Director",
      licenseId: "Kyoto Gov. #61209",
      phoneDisplay: "+81 75-555-0182",
      greeting:
        "Welcome to Nanzen-ji Courtyard Villa in Kyoto. We're looking from the Hinoki cedar gallery into the private moss and reflecting-basin garden at dusk. Ask me anytime about the traditional joinery, property ownership in Japan, or scheduling an in-person visit.",
    },
    wisprDictionary: [
      "Kyoto",
      "Nanzen-ji",
      "Hinoki",
      "Sukiya",
      "onsen",
      "Yoshino cedar",
    ],
    highlights: [
      "Rare freehold walled estate inside Kyoto's historic Nanzen-ji temple villa enclave",
      "Nail-free Yoshino cedar & Hinoki cypress joinery crafted by master Miyadaiku carpenters",
      "Private mineral spring-fed black granite onsen bath overlooking mature moss garden",
      "Climate-controlled fine art gallery and detached Chashitsu tea house",
    ],
    rooms: [
      {
        id: "hinoki-gallery",
        name: "Hinoki Garden Gallery",
        subtitle: "Engawa Veranda & Moss Reflecting Courtyard",
        floorLevel: "Main Garden Pavilion",
        dimensions: "46' × 26'",
        ceilingHeight: "11' 8\"",
        elevationFt: 295,
        compassBearing: "118° ESE",
        imageUrl: "/estates/kyoto-courtyard.jpg",
        initialYaw: 0,
        initialPitch: 0,
        ambientSoundProfile: "22 dBA Temple Enclave Quiet",
        aiNarration:
          "Crafted using nail-free Miyadaiku joinery, this gallery frames Higashiyama's forested hills as borrowed scenery. Glass panels retract seamlessly along a fragrant Hinoki veranda beside a basalt mirror basin and forty varieties of Kyoto temple moss.",
        floorplanCoords: { x: 16, y: 18, width: 68, height: 62 },
        hotspots: [
          {
            id: "miyadaiku-joinery",
            label: "Miyadaiku Cedar Joinery",
            category: "architecture",
            x: 30,
            y: 28,
            summary: "Interlocking Japanese cypress beams assembled without exposed metal.",
            specification: "Aromatic Yoshino Hinoki · Concealed seismic base isolation",
            provenance: "Nara Prefecture, Japan",
          },
          {
            id: "moss-basin",
            label: "Basalt Reflecting Basin",
            category: "view",
            x: 58,
            y: 64,
            summary: "Hand-split black granite water mirror fed by filtered mountain spring water.",
            specification: "Master Kyoto landscape architecture · Custom dusk lantern lighting",
            provenance: "Sakyo-ku, Kyoto",
          },
        ],
      },
    ],
  },
];

export function getEstateById(id: string): LuxuryEstate {
  return LUXURY_ESTATES.find((e) => e.id === id) ?? LUXURY_ESTATES[0];
}
