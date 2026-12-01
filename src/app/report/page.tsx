'use client';

import { useState, DragEvent, ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Container, Form, Button, ButtonGroup, Alert, Card } from 'react-bootstrap';
import { categories, locations, ItemType } from '@/lib/sampleItems';
import { createItem } from '@/lib/itemActions';

const MAX_BYTES = 5 * 1024 * 1024;

/** Report Item page (issue #7). Submitting saves the item to the database (issue #35). */
const ReportPage = () => {
  const [reportType, setReportType] = useState<ItemType>('lost');
  const [validated, setValidated] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { status } = useSession();
  const loggedOut = status === 'unauthenticated';
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoError, setPhotoError] = useState('');
  const [dragging, setDragging] = useState(false);

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const good: File[] = [];
    let error = '';
    Array.from(files).forEach((f) => {
      if (!['image/png', 'image/jpeg'].includes(f.type)) error = 'Only PNG or JPG files are allowed.';
      else if (f.size > MAX_BYTES) error = `${f.name} is over 5 MB.`;
      else good.push(f);
    });
    setPhotoError(error);
    setPhotos((prev) => [...prev, ...good]);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      setValidated(true);
      return;
    }
    const data = new FormData(form);
    setSaving(true);
    setError('');
    const result = await createItem({
      type: reportType,
      title: String(data.get('title') ?? ''),
      category: String(data.get('category') ?? ''),
      location: String(data.get('location') ?? ''),
      description: String(data.get('description') ?? ''),
    });
    if (result.ok) {
      router.push(`/items/${result.id}`);
      return;
    }
    setError(result.error);
    setSaving(false);
  };

  return (
    <Container className="py-4" style={{ maxWidth: 720 }}>
      <h1 className="text-center mb-4">Report a Lost or Found Item</h1>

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

          <Form.Group className="mb-3" controlId="location">
            <Form.Label>Last Seen Location</Form.Label>
            <Form.Select required name="location" defaultValue="">
              <option value="" disabled>Select a location</option>
              {locations.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </Form.Select>
            <Form.Control.Feedback type="invalid">Please choose a location.</Form.Control.Feedback>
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
              <p className="text-muted small mb-2">PNG or JPG, up to 5 MB (photos aren&apos;t saved yet)</p>
              <label htmlFor="photoInput" className="btn btn-outline-secondary btn-sm mb-0">
                Browse files
              </label>
              <input
                id="photoInput"
                type="file"
                accept="image/png,image/jpeg"
                multiple
                hidden
                onChange={(e: ChangeEvent<HTMLInputElement>) => addFiles(e.target.files)}
              />
            </div>
            {photoError && <div className="text-danger small mt-2">{photoError}</div>}
            {photos.length > 0 && (
              <ul className="small mt-2 mb-0">
                {photos.map((p) => (
                  <li key={p.name + p.size}>{p.name}</li>
                ))}
              </ul>
            )}
          </Form.Group>

          <div className="d-grid">
            <Button id="report-submit" type="submit" variant="success" size="lg" disabled={saving || loggedOut}>
              {saving ? 'Posting...' : 'Submit Report'}
            </Button>
          </div>
        </Form>
      </Card>
    </Container>
  );
};

export default ReportPage;
