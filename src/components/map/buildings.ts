import type { LatLng } from './campus';

/**
 * Rough map spots for the building names from the old location dropdown.
 * Items posted before the campus map existed only have a building name,
 * so their details page drops the pin here instead of showing no map.
 */
export const buildingSpots: Record<string, LatLng> = {
  'hamilton library': { lat: 21.30056, lng: -157.81611 },
  'sinclair library': { lat: 21.2985, lng: -157.8214 },
  'campus center': { lat: 21.2984, lng: -157.8195 },
  'warrior recreation center': { lat: 21.2980, lng: -157.8184 },
  'bachman lawn': { lat: 21.2978, lng: -157.8205 },
  'post building': { lat: 21.2978, lng: -157.8163 },
  'holmes hall': { lat: 21.2970, lng: -157.8158 },
  'art building': { lat: 21.2993, lng: -157.8163 },
};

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
