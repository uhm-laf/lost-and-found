import type { LatLng } from './campus';
import { friendlyPlaceName } from './parking';

/** The campus itself is too vague to be useful as a place name, so skip it. */
const TOO_GENERAL = /university of hawai/i;

/**
 * Asks OpenStreetMap (Nominatim) what's at a map point and returns a short place name,
 * like "Hamilton Library" or "Near Dole Street". Returns null if it can't tell or the lookup fails.
 * Runs in the browser, once per pin drop (Nominatim allows about 1 request per second).
 */
export async function lookupPlaceName({ lat, lng }: LatLng): Promise<string | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&lat=${lat}&lon=${lng}`;
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!response.ok) return null;
    const data = await response.json();
    const address = data.address ?? {};
    const named = [data.name, address.building, address.amenity, address.leisure].find(
      (value) => typeof value === 'string' && value.trim() !== '' && !TOO_GENERAL.test(value),
    );
    if (named) return friendlyPlaceName(named.trim()).slice(0, 100);
    if (typeof address.road === 'string' && address.road.trim() !== '') return `Near ${address.road.trim()}`.slice(0, 100);
    return null;
  } catch {
    return null;
  }
}
