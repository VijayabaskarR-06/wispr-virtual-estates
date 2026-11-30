export type LightingMood = "golden" | "daylight" | "midnight";

export interface SpatialHotspot {
  id: string;
  label: string;
  category: "architecture" | "material" | "smart-home" | "view";
  /** Percentage position in panoramic scene (0-100) */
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
  /** Initial panoramic offset (-25 to +25) */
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
  neighborhood: string;
  coordinates: string;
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
    voiceStyle: string;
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
    tagline: "Double-Height Sky Sanctuary Above Lower Manhattan",
    location: "432 Greenwich Skyway, PH-A · Tribeca, New York",
    neighborhood: "Historic Tribeca North",
    coordinates: "40.7216° N, 74.0094° W",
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
    energyRating: "LEED Gold · Passive Acoustic Triple-Glaze",
    conciergePersona: {
      name: "Elena Vance",
      role: "Senior Architectural AI Advisor",
      voiceStyle: "Warm, articulate Manhattan private-client advisor",
      greeting:
        "Welcome to The Crown Penthouse on the 64th floor in Tribeca. We're standing in the double-height Grand Salon at twilight. Speak naturally anytime via Wispr Flow — ask me to walk into the Chef's Kitchen, step onto the Sky Terrace, inspect the Calacatta marble, or run live carrying costs.",
    },
    wisprDictionary: [
      "Tribeca",
      "Calacatta Viola",
      "Gaggenau",
      "Lutron Ketra",
      "Roman Travertine",
      "HOA",
      "Wispr Flow",
      "Vitrocsa",
      "cap rate",
    ],
    highlights: [
      "Private high-speed key-locked elevator vestibule opening directly to 64th floor",
      "22-foot acoustic triple-laminated low-iron glass curtain wall with 270° Hudson & skyline views",
      "1,850 sq ft landscaped wrap-around terrace with heated salt-water infinity plunge pool",
      "24-hour white-glove concierge, automated subterranean valet vault, and private wellness club",
    ],
    rooms: [
      {
        id: "grand-salon",
        name: "Grand Sky Salon",
        subtitle: "Double-Height Living & Architectural Hearth",
        floorLevel: "Level 64 · West Wing",
        dimensions: "48' × 32'",
        ceilingHeight: "22' 4\"",
        elevationFt: 782,
        compassBearing: "268° WSW (Hudson Sunset Axis)",
        imageUrl: "/estates/penthouse-living.jpg",
        initialYaw: 0,
        initialPitch: 0,
        ambientSoundProfile: "28 dBA whisper-quiet acoustic isolation",
        aiNarration:
          "Notice how the 22-foot low-iron glass walls dissolve the boundary between the salon and the Hudson River horizon. The monolithic hearth is hand-carved vein-cut Roman travertine, paired with Lutron Ketra circadian cove lighting that shifts color temperature with the Manhattan sunset.",
        floorplanCoords: { x: 10, y: 18, width: 42, height: 56 },
        hotspots: [
          {
            id: "travertine-hearth",
            label: "Vein-Cut Travertine Hearth",
            category: "material",
            x: 26,
            y: 54,
            summary: "22-foot monolithic flue clad in Tivoli quarry Roman travertine.",
            specification: "Bookmatched 6cm slabs · Bio-ethanol zero-vent linear flame",
            provenance: "Tivoli, Italy",
          },
          {
            id: "curtain-wall",
            label: "270° Acoustic Curtain Wall",
            category: "architecture",
            x: 62,
            y: 38,
            summary: "Triple-glazed Schüco structural glass rated to STC-48.",
            specification: "UV-selective solar coating · Motorized recessed pocket shades",
            provenance: "Bielefeld, Germany",
          },
          {
            id: "ketra-cove",
            label: "Lutron Ketra Circadian Halo",
            category: "smart-home",
            x: 48,
            y: 18,
            summary: "Full-spectrum architectural lighting synced to solar elevation.",
            specification: "1,400K–10,000K dynamic CRI >95 · Voice & scene programmable",
            provenance: "Austin, USA",
          },
        ],
      },
      {
        id: "chefs-atelier",
        name: "Chef's Atelier Kitchen",
        subtitle: "Calacatta Viola Island & Gaggenau Culinary Suite",
        floorLevel: "Level 64 · Center Gallery",
        dimensions: "30' × 24'",
        ceilingHeight: "13' 6\"",
        elevationFt: 782,
        compassBearing: "185° S (One World Trade Axis)",
        imageUrl: "/estates/penthouse-kitchen.jpg",
        initialYaw: 4,
        initialPitch: -2,
        ambientSoundProfile: "Silent remote-blower extraction (31 dBA)",
        aiNarration:
          "Here in the Chef's Atelier, the centerpiece is a 16-foot cantilevered Calacatta Viola marble island with dramatic cabernet veining. Behind pocket oak doors sits a full Gaggenau 400 Series suite and a dual-zone 480-bottle Sommelier wine vault.",
        floorplanCoords: { x: 52, y: 24, width: 24, height: 44 },
        hotspots: [
          {
            id: "calacatta-island",
            label: "Calacatta Viola Monolith",
            category: "material",
            x: 49,
            y: 66,
            summary: "Single-block hand-honed marble waterfall island with mitered edges.",
            specification: "Invisible Pitt induction burners integrated beneath stone",
            provenance: "Carrara, Italy",
          },
          {
            id: "gaggenau-wall",
            label: "Gaggenau 400 Culinary Wall",
            category: "smart-home",
            x: 24,
            y: 44,
            summary: "Combi-steam, convection, vacuum drawer, and 480-bottle wine column.",
            specification: "Brushed Champagne Bronze custom hardware by Dornbracht",
            provenance: "Baden-Württemberg, Germany",
          },
          {
            id: "south-skyline",
            label: "Financial District Panorama",
            category: "view",
            x: 77,
            y: 36,
            summary: "Unobstructed protected view corridor south to New York Harbor.",
            specification: "Air-rights protected view plane · Heated perimeter floor grilles",
            provenance: "Lower Manhattan",
          },
        ],
      },
      {
        id: "sky-terrace",
        name: "Skyline Plunge Terrace",
        subtitle: "1,850 Sq Ft Wrap-Around Outdoor Sanctuary",
        floorLevel: "Level 65 · Private Roof Deck",
        dimensions: "68' × 28'",
        ceilingHeight: "Open Sky",
        elevationFt: 798,
        compassBearing: "240° SW (Harbor & Midtown Dual View)",
        imageUrl: "/estates/penthouse-terrace.jpg",
        initialYaw: -6,
        initialPitch: 2,
        ambientSoundProfile: "Elevated urban breeze · Integrated Sonance landscape audio",
        aiNarration:
          "Stepping out onto the 65th-floor Sky Terrace, you have 1,850 square feet of private outdoor living. The stainless-steel infinity plunge pool stays heated year-round to 98 degrees, framed by wind-baffled glass balustrades and a sunken firepit lounge.",
        floorplanCoords: { x: 76, y: 14, width: 18, height: 66 },
        hotspots: [
          {
            id: "infinity-plunge",
            label: "Heated Hydro-Plunge Pool",
            category: "architecture",
            x: 36,
            y: 63,
            summary: "Four-season UV-ozonated salt-water infinity pool with hydrotherapy jets.",
            specification: "Acoustic structural isolation pads · Automated thermal cover",
            provenance: "Custom Marine Grade 316L Steel",
          },
          {
            id: "sunken-firepit",
            label: "Sunken Basalt Fire Lounge",
            category: "material",
            x: 68,
            y: 58,
            summary: "Heated porcelain pavers and wind-shielded linear gas hearth.",
            specification: "Radiant snow-melt subfloor · Weatherproof Loro Piana upholstery",
            provenance: "Milan, Italy",
          },
        ],
      },
    ],
  },
  {
    id: "malibu-pacific-pavilion",
    slug: "pacific-horizon-malibu",
    name: "Pacific Horizon Pavilion",
    tagline: "Cantilevered Glass & Limestone Villa Over the Surf",
    location: "28910 Cliffside Drive · Point Dume, Malibu, CA",
    neighborhood: "Point Dume Bluff",
    coordinates: "34.0019° N, 118.8065° W",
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
    energyRating: "Net-Zero Solar Microgrid + 3× Tesla Powerwall",
    conciergePersona: {
      name: "julian Mercer",
      role: "Coastal Estate Director",
      voiceStyle: "Calm, discerning Malibu architectural specialist",
      greeting:
        "Welcome to Pacific Horizon Pavilion on the Point Dume bluff in Malibu. Feel the ocean light across the cantilevered salon. With Wispr Flow active, just speak naturally to tour the Ocean Primary Suite, inspect the Vitrocsa motorized glass, or model coastal financing.",
    },
    wisprDictionary: [
      "Malibu",
      "Point Dume",
      "Vitrocsa",
      "Burmese teak",
      "Catalina Island",
      "Powerwall",
      "cantilevered",
    ],
    highlights: [
      "125 feet of direct blufftop frontage with deeded private staircase to Little Dume cove",
      "44-foot motorized Vitrocsa disappearing glass wall merging salon and zero-edge ocean pool",
      "Decommissioned seismic caisson foundation engineered 45 feet into coastal bedrock",
      "Private screening lounge, infrared cedar sauna, cold plunge, and 6-car gallery garage",
    ],
    rooms: [
      {
        id: "ocean-salon",
        name: "Cantilevered Ocean Salon",
        subtitle: "Indoor-Outdoor Pavilion Above the Pacific",
        floorLevel: "Main Bluff Level",
        dimensions: "54' × 34'",
        ceilingHeight: "16' 0\"",
        elevationFt: 142,
        compassBearing: "212° SSW (Catalina Horizon)",
        imageUrl: "/estates/malibu-living.jpg",
        initialYaw: 0,
        initialPitch: 0,
        ambientSoundProfile: "Natural Pacific surf cadence · 42 dBA open-wall",
        aiNarration:
          "The Ocean Salon cantilevers 18 feet past the coastal bluff on post-tensioned steel beams. With one voice command, 44 feet of Swiss Vitrocsa glass slides completely into a concealed limestone wall pocket, turning the entire living room into an open-air ocean loggia.",
        floorplanCoords: { x: 12, y: 20, width: 48, height: 54 },
        hotspots: [
          {
            id: "vitrocsa-pocket",
            label: "44-Ft Disappearing Glass",
            category: "architecture",
            x: 55,
            y: 44,
            summary: "Motorized Swiss invisible-frame glass panels pocketed in 18 seconds.",
            specification: "Marine-anodized tracks · Salt-mist self-cleaning coating",
            provenance: "Saint-Aubin, Switzerland",
          },
          {
            id: "teak-soffit",
            label: "Reclaimed Burmese Teak Ceiling",
            category: "material",
            x: 42,
            y: 16,
            summary: "Micro-perforated acoustic timber slats running seamlessly outdoors.",
            specification: "FSC reclaimed old-growth teak · Concealed linear HVAC diffusers",
            provenance: "artisanal millwork, California",
          },
        ],
      },
      {
        id: "primary-sanctuary",
        name: "Primary Ocean Sanctuary",
        subtitle: "Frameless Corner Glass Suite & Monolithic Spa",
        floorLevel: "Upper Coastal Wing",
        dimensions: "38' × 28'",
        ceilingHeight: "12' 8\"",
        elevationFt: 160,
        compassBearing: "245° WSW (Point Dume Sunset)",
        imageUrl: "/estates/malibu-suite.jpg",
        initialYaw: -5,
        initialPitch: 0,
        ambientSoundProfile: "24 dBA acoustic sanctuary mode",
        aiNarration:
          "Waking up in the Primary Ocean Sanctuary feels like floating on the Pacific. Two structural glass planes meet at a mitered corner with zero vertical mullion, framing migrating whales by day and Point Dume sunsets every evening.",
        floorplanCoords: { x: 60, y: 22, width: 30, height: 50 },
        hotspots: [
          {
            id: "mitered-corner",
            label: "Zero-Mullion Ocean Corner",
            category: "view",
            x: 68,
            y: 42,
            summary: "Structural silicone-bonded corner glass with 180° coastal sweep.",
            specification: "Electrochromic privacy tinting · Blackout linen drapery pocket",
            provenance: "Point Dume Viewplane",
          },
          {
            id: "limestone-spa",
            label: "Carved Jura Limestone Bath",
            category: "material",
            x: 26,
            y: 62,
            summary: "Hand-carved 1,400-lb monolithic soaking vessel overlooking the surf.",
            specification: "Radiant heated limestone slab floors · Private outdoor rain shower",
            provenance: "Bavaria, Germany",
          },
        ],
      },
    ],
  },
  {
    id: "kyoto-zen-sanctuary",
    slug: "kamo-zen-sanctuary-kyoto",
    name: "Kamo Zen Sanctuary",
    tagline: "Modern Sukiya Timber & Moss Courtyard Estate",
    location: "84 Nanzenji Fukuchicho · Sakyo-ku, Kyoto, Japan",
    neighborhood: "Nanzen-ji Temple District",
    coordinates: "35.0116° N, 135.7929° W",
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
    energyRating: "Geothermal Hydronic Floor + Passive Cross-Ventilation",
    conciergePersona: {
      name: "Kenji Takahashi",
      role: "Heritage & Modern Sanctuary Curator",
      voiceStyle: "Poised, poetic Kyoto architectural host",
      greeting:
        "Welcome to Kamo Zen Sanctuary beside Kyoto's historic Nanzen-ji groves. We are looking across the Hinoki timber gallery into the private moss garden. Speak anytime with Wispr Flow to inspect the traditional joinery, explore the geothermal onsen, or compare estates.",
    },
    wisprDictionary: [
      "Kyoto",
      "Nanzen-ji",
      "Hinoki",
      "Sukiya",
      "onsen",
      "Juraku",
      "Yoshino cedar",
    ],
    highlights: [
      "Rare freehold walled estate in Kyoto's coveted Nanzen-ji temple villa enclave",
      "Nail-free Yoshino cedar & Hinoki cypress post-and-beam joinery crafted by Miyadaiku masters",
      "Private mineral spring-fed black granite onsen bath overlooking 400-year moss garden",
      "Museum-grade humidity-controlled art vault and detached Chashitsu tea pavilion",
    ],
    rooms: [
      {
        id: "hinoki-gallery",
        name: "Hinoki Courtyard Gallery",
        subtitle: "Engawa Veranda & Reflecting Moss Garden",
        floorLevel: "Garden Pavilion Level",
        dimensions: "46' × 26'",
        ceilingHeight: "11' 8\"",
        elevationFt: 295,
        compassBearing: "118° ESE (Higashiyama Mountain Borrowed Scenery)",
        imageUrl: "/estates/kyoto-courtyard.jpg",
        initialYaw: 0,
        initialPitch: 0,
        ambientSoundProfile: "22 dBA · Bamboo shishi-odoshi & mountain breeze",
        aiNarration:
          "Built using nail-free Miyadaiku joinery, this gallery frames Higashiyama's forested peaks as 'shakkei' — borrowed scenery. Low-iron glass panels slide away along a hinoki engawa veranda beside a black-granite reflecting basin and 40 varieties of Kyoto temple moss.",
        floorplanCoords: { x: 16, y: 18, width: 68, height: 62 },
        hotspots: [
          {
            id: "miyadaiku-joinery",
            label: "Miyadaiku Hinoki Joinery",
            category: "architecture",
            x: 30,
            y: 28,
            summary: "Interlocking Japanese cypress beams assembled without metal fasteners.",
            specification: "Aromatic Yoshino Hinoki · Seismic base-isolation bearings beneath foundation",
            provenance: "Nara Prefecture, Japan",
          },
          {
            id: "moss-basin",
            label: "Karesansui & Water Basin",
            category: "view",
            x: 58,
            y: 64,
            summary: "azawa black granite mirror basin fed by filtered mountain aquifer water.",
            specification: "12th-generation Kyoto master landscape design · Dusk lantern scenes",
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
