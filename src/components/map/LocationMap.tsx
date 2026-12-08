'use client';

import 'leaflet/dist/leaflet.css';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import { LatLng } from './campus';
import { lafPin } from './pin';

/** Read-only campus map with one pin (Item Details page). Load it through DynamicMaps. */
const LocationMap = ({ point }: { point: LatLng }) => (
  <MapContainer id="location-map" className="laf-map" center={point} zoom={17} scrollWheelZoom={false}>
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      maxZoom={19}
    />
    <Marker position={point} icon={lafPin} />
  </MapContainer>
);

export default LocationMap;
