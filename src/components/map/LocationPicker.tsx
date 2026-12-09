'use client';

import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { CAMPUS_BOUNDS, CAMPUS_CENTER, LatLng } from './campus';
import { lafPin } from './pin';

/** A place to fly the map to (from the search box). `n` changes each time, so picking the same place again still flies. */
export type MapFocus = { point: LatLng; n: number } | null;

type Props = {
  value: LatLng | null;
  onChange: (point: LatLng) => void;
  focus?: MapFocus;
};

/** Re-measures the map once it has finished appearing (it may start inside a panel that's still sliding in). */
const FitToBox = () => {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => map.invalidateSize(), 400);
    return () => clearTimeout(timer);
  }, [map]);
  return null;
};

/** Flies the map to a place picked in the search box. */
const FlyToFocus = ({ focus }: { focus: MapFocus }) => {
  const map = useMap();
  useEffect(() => {
    if (focus) map.flyTo(focus.point, 18, { duration: 0.8 });
  }, [focus, map]);
  return null;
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
const LocationPicker = ({ value, onChange, focus = null }: Props) => (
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
    <FlyToFocus focus={focus} />
    <FitToBox />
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
