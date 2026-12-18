import type { TexasRegion } from "../types";

export const TEXAS_REGIONS: TexasRegion[] = [
  "Central Texas",
  "Dallas-Fort Worth",
  "Greater Houston",
  "San Antonio & South Central",
  "West Texas",
  "East Texas",
  "Rio Grande Valley & South Texas",
  "Texas Panhandle",
  "Gulf Coast",
];

// Representative Texas ZIP prefix centroids for fast, privacy-safe distance estimation
const TEXAS_ZIP_PREFIX_COORDS: Record<string, { lat: number; lon: number; city: string }> = {
  "750": { lat: 33.0198, lon: -96.6989, city: "Plano / North DFW" },
  "751": { lat: 32.7079, lon: -96.5991, city: "Mesquite / SE DFW" },
  "752": { lat: 32.7767, lon: -96.797, city: "Dallas" },
  "753": { lat: 32.7767, lon: -96.797, city: "Dallas" },
  "754": { lat: 33.1507, lon: -96.1108, city: "Greenville / NE Texas" },
  "755": { lat: 33.4251, lon: -94.0477, city: "Texarkana" },
  "756": { lat: 32.5007, lon: -94.7405, city: "Longview" },
  "757": { lat: 32.3513, lon: -95.3011, city: "Tyler" },
  "758": { lat: 31.7621, lon: -95.6308, city: "Palestine" },
  "759": { lat: 31.3382, lon: -94.7291, city: "Lufkin / Nacogdoches" },
  "760": { lat: 32.7357, lon: -97.1081, city: "Arlington" },
  "761": { lat: 32.7555, lon: -97.3308, city: "Fort Worth" },
  "762": { lat: 33.2148, lon: -97.1331, city: "Denton" },
  "763": { lat: 33.9137, lon: -98.4934, city: "Wichita Falls" },
  "764": { lat: 32.2207, lon: -98.2023, city: "Stephenville" },
  "765": { lat: 31.1171, lon: -97.7278, city: "Killeen / Temple" },
  "766": { lat: 31.5493, lon: -97.1467, city: "Waco Area" },
  "767": { lat: 31.5493, lon: -97.1467, city: "Waco" },
  "768": { lat: 31.7093, lon: -98.9912, city: "Brownwood" },
  "769": { lat: 31.4638, lon: -100.437, city: "San Angelo" },
  "770": { lat: 29.7604, lon: -95.3698, city: "Houston" },
  "772": { lat: 29.7604, lon: -95.3698, city: "Houston" },
  "773": { lat: 30.1658, lon: -95.4613, city: "The Woodlands / Conroe" },
  "774": { lat: 29.7858, lon: -95.8245, city: "Katy / Sugar Land" },
  "775": { lat: 29.5555, lon: -95.0933, city: "Clear Lake / Galveston" },
  "776": { lat: 29.9927, lon: -94.0005, city: "Beaumont / Port Arthur" },
  "777": { lat: 30.0802, lon: -94.1266, city: "Beaumont" },
  "778": { lat: 30.628, lon: -96.3344, city: "College Station / Bryan" },
  "779": { lat: 28.8053, lon: -97.0036, city: "Victoria" },
  "780": { lat: 29.512, lon: -98.615, city: "San Antonio West / Laredo" },
  "781": { lat: 29.703, lon: -98.1245, city: "New Braunfels / Seguin" },
  "782": { lat: 29.4241, lon: -98.4936, city: "San Antonio" },
  "783": { lat: 27.702, lon: -97.542, city: "Kingsville / Coastal Bend" },
  "784": { lat: 27.8006, lon: -97.3964, city: "Corpus Christi" },
  "785": { lat: 26.2034, lon: -98.23, city: "McAllen / Edinburg / Brownsville" },
  "786": { lat: 30.5083, lon: -97.6789, city: "Round Rock / San Marcos" },
  "787": { lat: 30.2672, lon: -97.7431, city: "Austin" },
  "788": { lat: 29.2097, lon: -99.7862, city: "Uvalde / Del Rio" },
  "789": { lat: 29.9055, lon: -96.8766, city: "La Grange" },
  "790": { lat: 35.222, lon: -101.8313, city: "Amarillo Area" },
  "791": { lat: 35.222, lon: -101.8313, city: "Amarillo" },
  "792": { lat: 34.4326, lon: -100.2054, city: "Childress" },
  "793": { lat: 33.5779, lon: -101.8552, city: "Lubbock Area" },
  "794": { lat: 33.5779, lon: -101.8552, city: "Lubbock" },
  "795": { lat: 32.4487, lon: -99.7331, city: "Abilene Area" },
  "796": { lat: 32.4487, lon: -99.7331, city: "Abilene" },
  "797": { lat: 31.9973, lon: -102.0779, city: "Midland / Odessa" },
  "798": { lat: 31.4229, lon: -103.4932, city: "Alpine / West Texas" },
  "799": { lat: 31.7619, lon: -106.485, city: "El Paso" },
};

export function lookupTexasZipCoordinates(
  zip: string | null | undefined
): { lat: number; lon: number; city: string } | null {
  if (!zip) return null;
  const cleaned = zip.trim().replace(/[^0-9]/g, "");
  if (cleaned.length < 3) return null;
  const prefix = cleaned.slice(0, 3);
  return TEXAS_ZIP_PREFIX_COORDS[prefix] ?? null;
}

export function haversineDistanceMiles(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 3958.8; // Earth radius in miles
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function classifyTexasRegion(
  city: string,
  lat: number | null,
  lon: number | null
): TexasRegion {
  const c = city.toLowerCase();
  if (
    [
      "austin",
      "san marcos",
      "georgetown",
      "round rock",
      "waco",
      "killeen",
      "temple",
      "belton",
      "college station",
      "bryan",
      "seguin",
      "brenham",
    ].some((k) => c.includes(k))
  ) {
    return "Central Texas";
  }
  if (
    [
      "dallas",
      "fort worth",
      "arlington",
      "denton",
      "richardson",
      "plano",
      "irving",
      "garland",
      "hurst",
      "mesquite",
      "farmers branch",
      "frisco",
      "mckinney",
      "waxahachie",
      "weatherford",
      "commerce",
      "stephenville",
      "keene",
      "carrollton",
      "grand prairie",
      "sherman",
      "denison",
    ].some((k) => c.includes(k))
  ) {
    return "Dallas-Fort Worth";
  }
  if (
    [
      "houston",
      "pasadena",
      "the woodlands",
      "sugar land",
      "baytown",
      "alvin",
      "prairie view",
      "huntsville",
      "conroe",
      "katy",
      "cypress",
      "texas city",
      "galveston",
      "lake jackson",
      "wharton",
      "spring",
    ].some((k) => c.includes(k))
  ) {
    return "Greater Houston";
  }
  if (
    [
      "san antonio",
      "kerrville",
      "new braunfels",
      "uvalde",
      "del rio",
      "laredo",
      "boerne",
    ].some((k) => c.includes(k))
  ) {
    return "San Antonio & South Central";
  }
  if (
    [
      "edinburg",
      "brownsville",
      "mcallen",
      "harlingen",
      "mission",
      "weslaco",
      "pharr",
      "kingsville",
      "alice",
    ].some((k) => c.includes(k))
  ) {
    return "Rio Grande Valley & South Texas";
  }
  if (
    [
      "corpus christi",
      "beaumont",
      "port arthur",
      "orange",
      "victoria",
      "beeville",
    ].some((k) => c.includes(k))
  ) {
    return "Gulf Coast";
  }
  if (
    [
      "amarillo",
      "canyon",
      "borger",
      "plainview",
      "clarendon",
      "hereford",
      "pampa",
    ].some((k) => c.includes(k))
  ) {
    return "Texas Panhandle";
  }
  if (
    [
      "tyler",
      "longview",
      "nacogdoches",
      "lufkin",
      "texarkana",
      "marshall",
      "kilgore",
      "paris",
      "athens",
      "jacksonville",
      "hawkins",
      "mount pleasant",
      "carthage",
      "corsicana",
    ].some((k) => c.includes(k))
  ) {
    return "East Texas";
  }
  if (
    [
      "el paso",
      "lubbock",
      "abilene",
      "midland",
      "odessa",
      "san angelo",
      "alpine",
      "big spring",
      "levelland",
      "snyder",
      "sweetwater",
      "brownwood",
      "wichita falls",
      "vernon",
      "cisco",
      "ranger",
    ].some((k) => c.includes(k))
  ) {
    return "West Texas";
  }

  // Coordinate fallback
  if (lat !== null && lon !== null) {
    if (lat >= 34.0) return "Texas Panhandle";
    if (lat <= 26.8) return "Rio Grande Valley & South Texas";
    if (lon <= -99.2) return "West Texas";
    if (lon >= -95.2 && lat >= 30.8) return "East Texas";
    if (lat >= 32.2 && lon <= -95.5) return "Dallas-Fort Worth";
    if (lat <= 29.0 && lon >= -97.8) return "Gulf Coast";
    if (lon >= -96.2 && lat >= 29.0 && lat <= 30.8) return "Greater Houston";
    if (lat >= 28.8 && lat <= 29.8 && lon <= -97.8)
      return "San Antonio & South Central";
    return "Central Texas";
  }

  return "Central Texas";
}
