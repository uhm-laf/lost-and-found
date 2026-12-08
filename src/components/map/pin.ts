import L from 'leaflet';

/** Green and gold map pin drawn with CSS (avoids Leaflet's default marker images, which break in Next.js). */
export const lafPin = L.divIcon({
  className: 'laf-map-pin',
  html: '<span class="laf-map-pin-dot"></span>',
  iconSize: [30, 42],
  iconAnchor: [15, 36],
});
