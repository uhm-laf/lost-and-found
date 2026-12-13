'use client';

import { useEffect, useRef, useState, DragEvent, ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Form, Button, ButtonGroup, Alert, Card, InputGroup } from 'react-bootstrap';
import { categories, ItemType } from '@/lib/sampleItems';
import { createItem } from '@/lib/itemActions';
import { LocationPicker } from '@/components/map/DynamicMaps';
import type { LatLng } from '@/components/map/campus';
import { lookupPlaceName } from '@/components/map/placeName';
import type { MapFocus } from '@/components/map/LocationPicker';
import PlaceSearch from '@/components/map/PlaceSearch';
import type { PlaceResult } from '@/components/map/searchPlaces';

const MAX_PHOTOS = 3;

/** Shrinks a photo to at most 1200px wide/tall and turns it into a JPG data URL for saving. */
async function shrinkPhoto(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not read the photo.');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.82);
}

const MAX_BYTES = 5 * 1024 * 1024;

type Props = {
  /** What happens after a post is saved. The /report page opens the new post; the slide-out panel shows a "Posted!" card. */
  onPosted?: (id: number) => void;
};

/**
 * The Report form (issue #7), saved to the database (issue #35).
 * Used by both the /report page and the slide-out Report panel, so they always match.
 */
const ReportForm = ({ onPosted }: Props) => {
  const [reportType, setReportType] = useState<ItemType>('lost');
  const [validated, setValidated] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { status } = useSession();
  const loggedOut = status === 'unauthenticated';
  // the chosen photos, each with a temporary browser URL so it can be previewed before posting
  const [photos, setPhotos] = useState<{ file: File; url: string }[]>([]);
  // the preview URLs in use, so they can be freed when the form closes
  const previewUrls = useRef<string[]>([]);
  const [pin, setPin] = useState<LatLng | null>(null);
  const [placeName, setPlaceName] = useState<string | null>(null);
  const [lookingUp, setLookingUp] = useState(false);
  const [mapFocus, setMapFocus] = useState<MapFocus>(null);

  const lookupTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lookupId = useRef(0);

  /** Moves the pin (or removes it), then asks the map what's there after a short pause. */
  const placePin = (point: LatLng | null, knownName: string | null = null) => {
    setPin(point);
    setPlaceName(knownName);
    if (lookupTimer.current) clearTimeout(lookupTimer.current);
    lookupId.current += 1;
    const thisLookup = lookupId.current;
    // a place picked from the search box already has its name
    setLookingUp(point !== null && knownName === null);
    if (!point || knownName !== null) return;
    lookupTimer.current = setTimeout(async () => {
      const name = await lookupPlaceName(point);
      // ignore answers for a pin that has moved since
      if (thisLookup === lookupId.current) {
        setPlaceName(name);
        setLookingUp(false);
      }
    }, 600);
  };

  /** A place picked in the search box: fly there and drop the pin on it. */
  const pickPlace = (place: PlaceResult & { point: LatLng }) => {
    placePin(place.point, place.name);
    setMapFocus((old) => ({ point: place.point, n: (old?.n ?? 0) + 1 }));
  };
  const [photoError, setPhotoError] = useState('');
  const [dragging, setDragging] = useState(false);

  // free the preview URLs when the form goes away
  useEffect(() => {
    const urls = previewUrls;
    return () => urls.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const keepPhotos = (next: { file: File; url: string }[]) => {
    previewUrls.current = next.map((p) => p.url);
    setPhotos(next);
  };

  const removePhoto = (index: number) => {
    URL.revokeObjectURL(photos[index].url);
    keepPhotos(photos.filter((_, i) => i !== index));
    setPhotoError('');
  };

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const good: File[] = [];
    let error = '';
    Array.from(files).forEach((f) => {
      if (!['image/png', 'image/jpeg'].includes(f.type)) error = 'Only PNG or JPG files are allowed.';
      else if (f.size > MAX_BYTES) error = `${f.name} is over 5 MB.`;
      else good.push(f);
    });
    const room = MAX_PHOTOS - photos.length;
    if (good.length > room) error = `You can add up to ${MAX_PHOTOS} photos.`;
    const added = good.slice(0, Math.max(room, 0)).map((file) => ({ file, url: URL.createObjectURL(file) }));
    keepPhotos([...photos, ...added]);
    setPhotoError(error);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity() || !pin) {
      setValidated(true);
      return;
    }
    const data = new FormData(form);
    setSaving(true);
    setError('');
    let shrunkPhotos: string[] = [];
    try {
      shrunkPhotos = await Promise.all(photos.map((p) => shrinkPhoto(p.file)));
    } catch {
      setError('One of the photos could not be read. Try a different JPG or PNG.');
      setSaving(false);
      return;
    }
    const result = await createItem({
      type: reportType,
      title: String(data.get('title') ?? ''),
      category: String(data.get('category') ?? ''),
      location: placeName ?? 'UH Manoa campus',
      description: String(data.get('description') ?? ''),
      latitude: pin?.lat ?? null,
      longitude: pin?.lng ?? null,
      reward: reportType === 'lost' && String(data.get('reward') ?? '').trim() !== ''
        ? Number(data.get('reward'))
        : null,
      photos: shrunkPhotos,
    });
    if (result.ok) {
      if (onPosted) onPosted(result.id);
      else router.push(`/items/${result.id}`);
      return;
    }
    setError(result.error);
    setSaving(false);
  };

  return (
    <>
      <div className="text-center mb-4">
        <ButtonGroup>
          <Button
            variant={reportType === 'lost' ? 'success' : 'outline-success'}
            onClick={() => setReportType('lost')}
          >
            I Lost an Item
          </Button>
          <Button
            variant={reportType === 'found' ? 'success' : 'outline-success'}
            onClick={() => setReportType('found')}
          >
            I Found an Item
          </Button>
        </ButtonGroup>
      </div>

      {loggedOut && (
        <Alert variant="warning" id="report-login-notice">
          You need to <Alert.Link href="/auth/signin">log in</Alert.Link> to post an item.
        </Alert>
      )}

      {error && (
        <Alert variant="danger" onClose={() => setError('')} dismissible>
          {error}
        </Alert>
      )}

      <Card className="p-4">
        <Form noValidate validated={validated} onSubmit={onSubmit}>
          <Form.Group className="mb-3" controlId="itemTitle">
            <Form.Label>Item Title</Form.Label>
            <Form.Control required name="title" maxLength={100} type="text" placeholder="e.g. Green Hydro Flask" />
            <Form.Control.Feedback type="invalid">Please enter an item title.</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3" controlId="category">
            <Form.Label>Category</Form.Label>
            <Form.Select required name="category" defaultValue="">
              <option value="" disabled>Select a category</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Form.Select>
            <Form.Control.Feedback type="invalid">Please choose a category.</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>
              {reportType === 'lost' ? 'Last known location' : 'Where you found it'}
            </Form.Label>
            <p className="text-muted small mb-2">
              {pin
                ? 'Pin placed. Drag it to adjust, or tap somewhere else on the map to move it.'
                : `Search for a building or parking zone, or tap roughly where you ${reportType === 'lost' ? 'last had it' : 'found it'}. It doesn't have to be exact.`}
            </p>
            <PlaceSearch onPick={pickPlace} />
            <LocationPicker value={pin} onChange={placePin} focus={mapFocus} />
            {pin && (
              <div className="d-flex align-items-center gap-3 mt-2">
                <span id="pin-place" className="fw-semibold">
                  📍 {lookingUp ? 'Finding the nearest building...' : (placeName ?? 'UH Manoa campus')}
                </span>
                <Button variant="link" size="sm" className="px-0" id="clear-pin" onClick={() => placePin(null)}>
                  Remove pin
                </Button>
              </div>
            )}
            {validated && !pin && (
              <div className="text-danger small mt-2" id="pin-required">
                Please tap the map to mark {reportType === 'lost' ? 'where you last had it' : 'where you found it'}.
              </div>
            )}
          </Form.Group>

          <Form.Group className="mb-3" controlId="description">
            <Form.Label>Description</Form.Label>
            <Form.Control
              required
              name="description"
              maxLength={1000}
              as="textarea"
              rows={4}
              placeholder="Color, brand, stickers, anything that helps identify it"
            />
            <Form.Control.Feedback type="invalid">Please add a description.</Form.Control.Feedback>
          </Form.Group>

          {reportType === 'lost' && (
            <Form.Group className="mb-3" controlId="reward">
              <Form.Label>Offer a reward (optional)</Form.Label>
              <InputGroup>
                <InputGroup.Text>$</InputGroup.Text>
                <Form.Control name="reward" type="number" min={1} max={1000} step={1} placeholder="e.g. 20" />
              </InputGroup>
              <Form.Text muted>
                Paid in person when your item is returned. LaF does not handle payments.
              </Form.Text>
            </Form.Group>
          )}

          <Form.Group className="mb-4">
            <Form.Label>Photos</Form.Label>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={`rounded p-4 text-center ${dragging ? 'bg-light' : ''}`}
              style={{ border: '2px dashed #adb5bd' }}
            >
              <p className="mb-1">Drag and drop photos here</p>
              <p className="text-muted small mb-2">PNG or JPG, up to 5 MB each, up to 3 photos</p>
              <label htmlFor="photoInput" className="btn btn-outline-secondary btn-sm mb-0">
                Browse files
              </label>
              <input
                id="photoInput"
                type="file"
                accept="image/png,image/jpeg"
                multiple
                hidden
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  addFiles(e.target.files);
                  e.target.value = ''; // so picking the same photo again after removing it still works
                }}
              />
            </div>
            {photoError && <div className="text-danger small mt-2">{photoError}</div>}
            {/* previews of the chosen photos, so you can check them before posting */}
            {photos.length > 0 && (
              <div className="laf-photo-previews mt-3" id="photo-previews">
                {photos.map((p, i) => (
                  <figure key={p.url} className="laf-photo-preview">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.url} alt={`Preview of photo ${i + 1}: ${p.file.name}`} />
                    <figcaption>{i === 0 ? 'Cover photo' : `Photo ${i + 1}`}</figcaption>
                    <button
                      type="button"
                      className="laf-photo-remove"
                      onClick={() => removePhoto(i)}
                      aria-label={`Remove photo ${i + 1}`}
                      title="Remove photo"
                    >
                      ×
                    </button>
                  </figure>
                ))}
              </div>
            )}
          </Form.Group>

          <div className="d-grid">
            <Button id="report-submit" type="submit" variant="success" size="lg" disabled={saving || loggedOut}>
              {saving ? 'Posting...' : 'Submit Report'}
            </Button>
          </div>
        </Form>
      </Card>
    </>
  );
};

export default ReportForm;
