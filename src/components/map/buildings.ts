import type { LatLng } from './campus';

/**
 * Rough map spots for common campus places. Used two ways:
 *  - items posted before the campus map only have a building name, so their page pins it here
 *  - the Report page search box shows these first, before asking the map service
 */
export const campusPlaces: { name: string; point: LatLng }[] = [
  { name: 'Hamilton Library', point: { lat: 21.30056, lng: -157.81611 } },
  { name: 'Sinclair Library', point: { lat: 21.2985, lng: -157.8214 } },
  { name: 'Campus Center', point: { lat: 21.2984, lng: -157.8195 } },
  { name: 'Warrior Recreation Center', point: { lat: 21.2980, lng: -157.8184 } },
  { name: 'Bachman Lawn', point: { lat: 21.2978, lng: -157.8205 } },
  { name: 'POST Building', point: { lat: 21.2978, lng: -157.8163 } },
  { name: 'Holmes Hall', point: { lat: 21.2970, lng: -157.8158 } },
  { name: 'Art Building', point: { lat: 21.2993, lng: -157.8163 } },
];

/** Same spots, looked up by lowercase name. */
export const buildingSpots: Record<string, LatLng> = Object.fromEntries(
  campusPlaces.map((place) => [place.name.toLowerCase(), place.point]),
);

/** The spot to pin for an item: its exact pin if it has one, otherwise its building. */
export function itemSpot(item: {
  location: string;
  latitude?: number | null;
  longitude?: number | null;
}): { point: LatLng; approximate: boolean } | null {
  if (item.latitude != null && item.longitude != null) {
    return { point: { lat: item.latitude, lng: item.longitude }, approximate: false };
  }
  const building = buildingSpots[item.location.trim().toLowerCase()];
  return building ? { point: building, approximate: true } : null;
}
