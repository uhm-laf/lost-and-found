'use client';

import dynamic from 'next/dynamic';

/*
 * Leaflet needs the browser's `window`, which doesn't exist while Next.js builds pages on the server.
 * So the map components are only loaded in the browser (ssr: false). Import the maps from this file:
 *   import { LocationPicker, LocationMap } from '@/components/map/DynamicMaps';
 */

const MapLoading = () => <div className="laf-map laf-map-loading">Loading campus map...</div>;

export const LocationPicker = dynamic(() => import('./LocationPicker'), { ssr: false, loading: MapLoading });

export const LocationMap = dynamic(() => import('./LocationMap'), { ssr: false, loading: MapLoading });
