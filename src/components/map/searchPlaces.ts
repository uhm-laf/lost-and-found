import { CAMPUS_BOUNDS, isOnCampus, LatLng } from './campus';
import { campusPlaces } from './buildings';
import { friendlyPlaceName, isZoneQuery, matchParking } from './parking';

/**
 * One row in the search list. Parking rows have no `point` yet; `findPoint` asks the map
 * where the lot is only after the row is picked, so listing every zone costs nothing.
 */
export type PlaceResult = {
  name: string;
  detail?: string;
  point?: LatLng;
  findPoint?: () => Promise<LatLng | null>;
};

/** Campus places we already know, matched instantly as the user types. */
export function searchKnownPlaces(query: string): PlaceResult[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  return campusPlaces.filter((place) => place.name.toLowerCase().includes(q));
}

type PhotonFeature = {
  geometry?: { coordinates?: [number, number] };
  properties?: { name?: string; street?: string; housenumber?: string };
};

/** Asks Photon (a free OpenStreetMap search made for search-as-you-type) for places on campus. */
async function askPhoton(query: string): Promise<(PlaceResult & { point: LatLng })[]> {
  const [[south, west], [north, east]] = CAMPUS_BOUNDS;
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=8&lang=en`
    + `&bbox=${west},${south},${east},${north}`;
  try {
    const response = await fetch(url);
    if (!response.ok) return [];
    const data = (await response.json()) as { features?: PhotonFeature[] };
    const results: (PlaceResult & { point: LatLng })[] = [];
    (data.features ?? []).forEach((feature) => {
      const [lng, lat] = feature.geometry?.coordinates ?? [];
      const name = feature.properties?.name?.trim();
      if (!name || typeof lat !== 'number' || typeof lng !== 'number') return;
      const point = { lat, lng };
      if (!isOnCampus(point)) return;
      const { street, housenumber } = feature.properties ?? {};
      const detail = street ? [housenumber, street].filter(Boolean).join(' ') : undefined;
      results.push({ name: friendlyPlaceName(name).slice(0, 100), detail, point });
    });
    return results;
  } catch {
    // if the search fails, the form still works: known places and tapping the map
    return [];
  }
}

/** Places on campus from the map search. */
export async function searchMapPlaces(query: string): Promise<PlaceResult[]> {
  const q = query.trim();
  // "zone 13" means parking, so don't mix in random map results
  if (q.length < 2 || isZoneQuery(q)) return [];
  return askPhoton(q);
}

/** Parking rows for what the user typed. Listed instantly; each finds its spot on the map only when picked. */
export function searchParking(query: string): PlaceResult[] {
  return matchParking(query).map((spot) => {
    const known = campusPlaces.find((place) => spot.mapQueries.some((q) => q.toLowerCase() === place.name.toLowerCase()));
    const findPoint = async () => {
      for (const mapQuery of spot.mapQueries) {
        const [first] = await askPhoton(mapQuery);
        if (first) return first.point;
      }
      return null;
    };
    return {
      name: spot.label,
      detail: spot.note ? `Parking · ${spot.note}` : 'Parking',
      point: known?.point,
      findPoint: known ? undefined : findPoint,
    };
  });
}

/** Known places first, then map results, without repeating a name. */
export function mergeResults(known: PlaceResult[], fromMap: PlaceResult[]): PlaceResult[] {
  const seen = new Set(known.map((r) => r.name.toLowerCase()));
  const extra = fromMap.filter((r) => {
    const key = r.name.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return [...known, ...extra].slice(0, 25);
}
