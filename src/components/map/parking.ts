/*
 * UH Manoa parking, from Commuter Services' visitor parking page.
 * The map (OpenStreetMap) doesn't know zone numbers, so this file translates
 * between what people type ("zone 20") and what the map calls the place.
 */

/** The map calls the Lower Campus structure "UH Parking Structure"; show its real name instead. */
const MAP_NAMES: [RegExp, string][] = [
  [/^uh parking structure$/i, 'Lower Campus Parking Structure (Zone 20)'],
];

/** Swaps a vague map name for the name people actually use. */
export function friendlyPlaceName(name: string): string {
  const match = MAP_NAMES.find(([pattern]) => pattern.test(name.trim()));
  return match ? match[1] : name;
}

export type ParkingSpot = {
  /** zone number, as people type it */
  zone: string;
  /** lot name from the Commuter Services list (also searchable, e.g. "kennedy" finds Zone 13) */
  lot: string;
  /** name shown in the search list and saved as the location */
  label: string;
  /** small note under the name in the search list */
  note?: string;
  /** what to ask the map for to find where it is, tried in order */
  mapQueries: string[];
  /** extra words that should also find it */
  alsoMatches?: RegExp;
};

const lot = (zone: string, name: string, mapQueries: string[], note?: string): ParkingSpot => ({
  zone, lot: name, label: `${name} lot (Zone ${zone})`, note, mapQueries,
});

/** Visitor parking from https://manoa.hawaii.edu/commuter/visitors/ (moped stalls are spread out, so they're left off). */
export const parkingSpots: ParkingSpot[] = [
  {
    zone: '20',
    lot: 'Lower Campus Parking Structure',
    label: 'Lower Campus Parking Structure (Zone 20)',
    mapQueries: ['UH Parking Structure', 'Lower Campus Parking Structure'],
    alsoMatches: /lower campus|parking (structure|garage)|garage/i,
  },
  {
    zone: '22',
    lot: 'Dole St Structure',
    label: 'Dole Street Parking Structure (Zone 22)',
    mapQueries: ['Dole Street Parking Structure', 'Dole Street Parking'],
    alsoMatches: /dole (st|street)\.? (parking|structure)|parking (structure|garage)|garage/i,
  },
  lot('1', 'College of Education', ['College of Education', 'Wist Hall', 'Everly Hall']),
  lot('2', 'Architecture', ['School of Architecture', 'Architecture']),
  lot('3', 'Varney Circle', ['Varney Circle', 'Hawaii Hall']),
  lot('4', 'Korean Studies', ['Center for Korean Studies', 'Korean Studies']),
  lot('5', 'Biomed', ['Biomedical Sciences Building', 'Biomedical Sciences']),
  lot('7', 'Hawaiian Studies', ['Kamakakuokalani', 'Hawaiian Studies'], 'Visitors after 4pm'),
  lot('8', 'Hale Noelani', ['Hale Noelani'], 'Yellow visitor stalls only'),
  lot('9', 'Hale Haukani', ['Hale Haukani']),
  lot('12', 'Bachman', ['Bachman Hall']),
  lot('13', 'Campus Center', ['Campus Center']),
  lot('13', 'Kuykendall', ['Kuykendall Hall']),
  lot('13', 'Kennedy Theatre', ['Kennedy Theatre']),
  lot('17', 'Music', ['Music Building', 'Music Complex', 'Orvis Auditorium']),
  lot('17', 'Law School', ['William S. Richardson School of Law', 'School of Law']),
  lot('18', 'ROTC / Pool', ['Duke Kahanamoku Aquatic Complex', 'Kahanamoku Pool']),
  lot('25', 'Institute for Astronomy', ['Institute for Astronomy']),
];

/** Every lot, sorted by zone number (1, 2, 3 ... 25). */
const byZone = [...parkingSpots].sort((x, y) => Number(x.zone) - Number(y.zone));

/** True when the user is typing the word "zone" or a zone number, so only parking should be listed. */
export const isZoneQuery = (query: string) => /^(zo|zon|zone|zones|z)\s*\d{0,2}\s*$/i.test(query.trim());

/**
 * Parking that matches what the user typed:
 *  - "zone" (or "parking") lists every zone
 *  - "zone 1" puts Zone 1 first, then the zones that start with 1 (12, 13, 17, 18) until the number is finished
 *  - part of a lot name ("kennedy", "law") or words like "parking structure"
 */
export function matchParking(query: string): ParkingSpot[] {
  const q = query.trim().toLowerCase();
  const zone = q.match(/^(?:zo|zon|zone|zones|z)\s*0*(\d{1,2})$/);
  if (zone) {
    const typed = zone[1];
    const exact = byZone.filter((spot) => spot.zone === typed);
    const startsWith = byZone.filter((spot) => spot.zone !== typed && spot.zone.startsWith(typed));
    return [...exact, ...startsWith];
  }
  if (isZoneQuery(q) || /^(parking|parking lots?|lots?)$/.test(q)) return byZone;
  if (q.length < 3) return [];
  return parkingSpots.filter((spot) => spot.lot.toLowerCase().includes(q) || spot.alsoMatches?.test(q));
}
