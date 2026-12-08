'use client';

import { useRef, useState, KeyboardEvent } from 'react';
import { Form } from 'react-bootstrap';
import type { LatLng } from './campus';
import { mergeResults, PlaceResult, searchKnownPlaces, searchMapPlaces, searchParking } from './searchPlaces';

type Props = {
  onPick: (place: PlaceResult & { point: LatLng }) => void;
};

/** Search box above the campus map, like the one in Google or Apple Maps. */
const PlaceSearch = ({ onPick }: Props) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PlaceResult[]>([]);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [note, setNote] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchId = useRef(0);

  const onType = (text: string) => {
    setQuery(text);
    setNote('');
    // buildings we know and parking zones show up right away; map results join after a pause
    const known = mergeResults(searchKnownPlaces(text), searchParking(text));
    setResults(known);
    setOpen(text.trim().length >= 2);
    if (timer.current) clearTimeout(timer.current);
    searchId.current += 1;
    const thisSearch = searchId.current;
    if (text.trim().length < 2) {
      setSearching(false);
      return;
    }
    setSearching(true);
    // wait until typing pauses so the map service isn't asked on every key
    timer.current = setTimeout(async () => {
      const fromMap = await searchMapPlaces(text);
      if (thisSearch === searchId.current) {
        setResults(mergeResults(known, fromMap));
        setSearching(false);
      }
    }, 400);
  };

  const pick = async (place: PlaceResult) => {
    if (timer.current) clearTimeout(timer.current);
    searchId.current += 1;
    const thisPick = searchId.current;
    setQuery(place.name);
    setResults([]);
    setOpen(false);
    setSearching(false);
    if (place.point) {
      onPick({ ...place, point: place.point });
      return;
    }
    // parking lots are looked up on the map only once picked
    setNote(`Finding ${place.name} on the map...`);
    const point = await place.findPoint?.();
    if (thisPick !== searchId.current) return;
    if (point) {
      setNote('');
      onPick({ ...place, point });
    } else {
      setNote(`Couldn't find ${place.name} on the map. Tap the map where it is instead.`);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      // Enter picks the top result instead of submitting the whole form
      event.preventDefault();
      if (results.length > 0) pick(results[0]);
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div className="laf-place-search mb-2">
      <Form.Control
        id="place-search"
        type="search"
        autoComplete="off"
        placeholder="🔍 Search a building or parking zone, e.g. Hamilton Library or Zone 20"
        aria-label="Search for a place on campus"
        value={query}
        onChange={(event) => onType(event.target.value)}
        onKeyDown={onKeyDown}
        onFocus={() => setOpen(query.trim().length >= 2)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
      />
      {note && <div className="small text-muted mt-1" id="place-note">{note}</div>}
      {open && (
        <div className="laf-place-results" id="place-results" role="listbox">
          {results.map((place) => (
            <button
              key={`${place.name}-${place.point?.lat ?? place.detail}-${place.point?.lng ?? ''}`}
              type="button"
              role="option"
              aria-selected={false}
              className="laf-place-result"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => pick(place)}
            >
              <span className="fw-semibold">{place.name}</span>
              {place.detail && <span className="laf-place-detail">{place.detail}</span>}
            </button>
          ))}
          {results.length === 0 && (
            <div className="laf-place-empty">
              {searching ? 'Searching...' : 'No places found. Try another name, or tap the map.'}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PlaceSearch;
