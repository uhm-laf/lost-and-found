/** Shared settings for the UH Manoa campus maps (no Leaflet imports here, so the server can use it too). */

export type LatLng = { lat: number; lng: number };

/** Middle of UH Manoa campus. */
export const CAMPUS_CENTER: LatLng = { lat: 21.2969, lng: -157.8171 };

/** The map can't be dragged far outside this box (south-west corner, north-east corner). */
export const CAMPUS_BOUNDS: [[number, number], [number, number]] = [
  [21.285, -157.83],
  [21.31, -157.805],
];

/** True if a point is inside the campus box. Used to check pins on the server. */
export const isOnCampus = ({ lat, lng }: LatLng) =>
  lat >= CAMPUS_BOUNDS[0][0] && lat <= CAMPUS_BOUNDS[1][0] && lng >= CAMPUS_BOUNDS[0][1] && lng <= CAMPUS_BOUNDS[1][1];
