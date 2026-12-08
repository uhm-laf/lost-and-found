'use client';

import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { CAMPUS_BOUNDS, CAMPUS_CENTER, LatLng } from './campus';
import { lafPin } from './pin';

type Props = {
  value: LatLng | null;
  onChange: (point: LatLng) => void;
};

/** Listens for taps on the map and moves the pin there. */
const ClickToPin = ({ onChange }: { onChange: (point: LatLng) => void }) => {
  useMapEvents({
    click(event) {
      onChange({ lat: event.latlng.lat, lng: event.latlng.lng });
    },
  });
  return null;
};

/** Button on the map that drops the pin at the middle of the map (works with a keyboard too). */
const PinCenterButton = ({ onChange }: { onChange: (point: LatLng) => void }) => {
  const map = useMap();
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    // keep taps on the button from also counting as taps on the map
    if (ref.current) L.DomEvent.disableClickPropagation(ref.current);
  }, []);
  return (
    <button
      ref={ref}
      type="button"
      id="pin-center"
      className="laf-map-center-button"
      onClick={() => {
        const center = map.getCenter();
        onChange({ lat: center.lat, lng: center.lng });
      }}
    >
      Drop pin here
    </button>
  );
};

/** Campus map for the Report page: tap to drop a pin, drag the pin to adjust it. Load it through DynamicMaps. */
const LocationPicker = ({ value, onChange }: Props) => (
  <MapContainer
    id="location-picker"
    className="laf-map"
    center={value ?? CAMPUS_CENTER}
    zoom={16}
    minZoom={15}
    maxZoom={19}
    maxBounds={CAMPUS_BOUNDS}
    maxBoundsViscosity={1}
    scrollWheelZoom={false}
  >
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      maxZoom={19}
    />
    <ClickToPin onChange={onChange} />
    <PinCenterButton onChange={onChange} />
    <span className="laf-map-crosshair" aria-hidden="true" />
    {value && (
      <Marker
        position={value}
        icon={lafPin}
        draggable
        eventHandlers={{
          dragend(event) {
            const point = event.target.getLatLng();
            onChange({ lat: point.lat, lng: point.lng });
          },
        }}
      />
    )}
  </MapContainer>
);

export default LocationPicker;
