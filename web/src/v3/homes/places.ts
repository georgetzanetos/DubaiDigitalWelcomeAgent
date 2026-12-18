import type { WorkArea } from "./engine";

// Rough positions for the map: the middle of each area or neighbourhood, and a
// few places a family needs early on. Good to a kilometre or so, not to an
// address. The map says so.

export type LatLng = [number, number];

/** The middle of each area in areas.json, by its id. */
export const AREA_AT: Record<string, LatLng> = {
  "dubai-marina": [25.0805, 55.1403],
  jbr: [25.078, 55.1335],
  jlt: [25.0693, 55.1413],
  downtown: [25.1972, 55.2744],
  "business-bay": [25.185, 55.265],
  "difc-area": [25.2125, 55.281],
  "palm-jumeirah": [25.1124, 55.139],
  jumeirah: [25.205, 55.248],
  "umm-suqeim": [25.148, 55.208],
  "al-barsha": [25.11, 55.198],
  "barsha-heights": [25.097, 55.176],
  "greens-views": [25.094, 55.17],
  "springs-meadows-lakes": [25.062, 55.161],
  "emirates-hills": [25.07, 55.168],
  jvc: [25.06, 55.21],
  jvt: [25.047, 55.195],
  "al-furjan": [25.03, 55.145],
  "discovery-gardens": [25.041, 55.139],
  "jumeirah-park": [25.048, 55.158],
  "arabian-ranches-1-2": [25.05, 55.27],
  "arabian-ranches-3": [25.015, 55.305],
  "damac-hills": [25.025, 55.25],
  "damac-hills-2": [24.995, 55.385],
  "dubai-hills-estate": [25.105, 55.245],
  mudon: [25.02, 55.27],
  "town-square": [25.005, 55.295],
  "motor-city": [25.045, 55.237],
  "sports-city": [25.04, 55.22],
  "silicon-oasis": [25.12, 55.38],
  mirdif: [25.22, 55.42],
  "al-warqa": [25.195, 55.41],
  "deira-bur-dubai": [25.262, 55.302],
  karama: [25.245, 55.303],
  "al-nahda": [25.29, 55.37],
  "international-city": [25.165, 55.41],
  "creek-harbour": [25.2, 55.345],
  "meydan-mbr-city": [25.16, 55.3],
  "tilal-al-ghaf": [25.028, 55.233],
  "dubai-south": [24.885, 55.165],
  "sobha-hartland": [25.18, 55.315],
  arjan: [25.064, 55.24],
  "the-valley": [24.985, 55.48],
};

/** Each school's neighbourhood, as schools.json names it. */
export const SCHOOL_AREA_AT: Record<string, LatLng> = {
  "Academic City": [25.124, 55.418],
  "Al Ain Road / The Villa": [25.07, 55.32],
  "Al Barsha": [25.11, 55.198],
  "Al Barsha South": [25.08, 55.22],
  "Al Furjan": [25.03, 55.145],
  "Al Garhoud": [25.242, 55.348],
  "Al Khail": [25.135, 55.25],
  "Al Khawaneej": [25.225, 55.48],
  "Al Mamzar": [25.295, 55.345],
  "Al Meydan Road": [25.165, 55.295],
  "Al Mizhar": [25.242, 55.43],
  "Al Nahda": [25.29, 55.37],
  "Al Quoz": [25.145, 55.23],
  "Al Qusais": [25.275, 55.385],
  "Al Rashidiya": [25.23, 55.39],
  "Al Safa": [25.18, 55.24],
  "Al Satwa": [25.225, 55.275],
  "Al Sufouh": [25.105, 55.17],
  "Al Twar": [25.26, 55.385],
  "Al Waha": [25.095, 55.37],
  "Al Warqa": [25.195, 55.41],
  "Al Wasl": [25.195, 55.25],
  "Al Wuheida": [25.28, 55.34],
  "Arabian Ranches": [25.055, 55.268],
  "Bur Dubai": [25.255, 55.295],
  "City of Arabia": [25.07, 55.29],
  "Damac Hills": [25.025, 55.25],
  Deira: [25.27, 55.31],
  "Dubai Festival City": [25.222, 55.352],
  "Dubai Healthcare City": [25.231, 55.323],
  "Dubai Hills": [25.105, 55.245],
  "Dubai Investments Park": [24.985, 55.175],
  "Dubai Knowledge Park": [25.1, 55.165],
  "Dubai Silicon Oasis": [25.12, 55.38],
  "Dubai South": [24.885, 55.165],
  "Dubai Sports City": [25.04, 55.22],
  Dubailand: [25.07, 55.3],
  "Emirates Hills": [25.07, 55.168],
  "Hor Al Anz": [25.278, 55.34],
  JVC: [25.06, 55.21],
  "JVC / JVT": [25.054, 55.202],
  "Jebel Ali": [25.01, 55.11],
  "Jebel Ali Village": [25.035, 55.13],
  Jumeirah: [25.205, 55.248],
  "Jumeirah Islands": [25.058, 55.155],
  "Jumeirah Park": [25.048, 55.158],
  Mankhool: [25.25, 55.293],
  Mirdif: [25.22, 55.42],
  "Motor City": [25.045, 55.237],
  Mudon: [25.02, 55.27],
  Muhaisnah: [25.265, 55.415],
  "Mushrif / Mirdif": [25.225, 55.44],
  "Nad Al Hamar": [25.205, 55.38],
  "Nad Al Sheba": [25.165, 55.33],
  "Oud Metha": [25.235, 55.315],
  Remraam: [25.005, 55.26],
  "The Meadows": [25.065, 55.155],
  "The Sustainable City": [25.025, 55.282],
  "Tilal Al Ghaf": [25.028, 55.233],
  "Umm Al Sheif": [25.135, 55.205],
  "Umm Suqeim": [25.148, 55.208],
  "Wadi Al Safa": [25.08, 55.31],
};

/** Where each choice of work area is. */
export const WORK_AT: Record<WorkArea, LatLng> = {
  downtown_difc: [25.2048, 55.277],
  media_internet_city: [25.095, 55.16],
  jafza_dubai_south: [25.0, 55.07],
  dxb: [25.2532, 55.3657],
};

export type PlaceKind = "hospital" | "mall" | "airport";

export interface Place {
  name: string;
  kind: PlaceKind;
  at: LatLng;
}

/** Big hospitals, malls and the airports. The map shows the ones nearest an area. */
export const PLACES: Place[] = [
  { name: "Mediclinic City Hospital", kind: "hospital", at: [25.23, 55.322] },
  { name: "American Hospital Dubai", kind: "hospital", at: [25.235, 55.313] },
  { name: "King's College Hospital Dubai", kind: "hospital", at: [25.109, 55.245] },
  { name: "Saudi German Hospital Dubai", kind: "hospital", at: [25.098, 55.18] },
  { name: "Mediclinic Parkview Hospital", kind: "hospital", at: [25.066, 55.239] },
  { name: "Fakeeh University Hospital", kind: "hospital", at: [25.118, 55.383] },
  { name: "The Dubai Mall", kind: "mall", at: [25.1975, 55.2796] },
  { name: "Mall of the Emirates", kind: "mall", at: [25.1181, 55.2006] },
  { name: "Dubai Hills Mall", kind: "mall", at: [25.102, 55.239] },
  { name: "City Centre Mirdif", kind: "mall", at: [25.216, 55.408] },
  { name: "Ibn Battuta Mall", kind: "mall", at: [25.044, 55.117] },
  { name: "Dubai Marina Mall", kind: "mall", at: [25.0765, 55.141] },
  { name: "Dubai Festival City Mall", kind: "mall", at: [25.222, 55.353] },
  { name: "Dubai International Airport (DXB)", kind: "airport", at: [25.2532, 55.3657] },
  { name: "Al Maktoum International Airport (DWC)", kind: "airport", at: [24.896, 55.1614] },
];

/** Straight-line distance in kilometres. */
export function km(a: LatLng, b: LatLng): number {
  const rad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * rad;
  const dLng = (b[1] - a[1]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** The nearest places of one kind to a point. */
export function nearest(at: LatLng, kind: PlaceKind, count: number): Place[] {
  return PLACES.filter((p) => p.kind === kind)
    .sort((a, b) => km(at, a.at) - km(at, b.at))
    .slice(0, count);
}
