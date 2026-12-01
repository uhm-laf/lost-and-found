'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Container, Row, Col, Badge, Button } from 'react-bootstrap';

export type ItemDetails = {
  id: number;
  type: 'lost' | 'found';
  title: string;
  location: string;
  postedAt: string;
  description: string;
  owner: string;
  photos: string[];
};

/** "2 hours ago", "1 day ago", then the date after a week. */
const timeAgo = (iso: string) => {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'Pacific/Honolulu',
  });
};

/** Shows one item. Data comes from the database via page.tsx. */
const ItemDetailsView = ({ item }: { item: ItemDetails }) => {
  const [photoIndex, setPhotoIndex] = useState(0);
  const { photos } = item;
  const mailto = `mailto:${item.owner}?subject=${encodeURIComponent(`About your ${item.title} on UH Manoa Lost & Found`)}`;

  return (
    <Container className="py-4">
      <Link href="/browse" className="d-inline-block mb-3">
        &larr; Back to Browse
      </Link>

      <Row className="g-4">
        <Col md={6}>
          {photos.length > 0 ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photos[photoIndex]}
              alt={item.title}
              className="img-fluid rounded w-100"
              style={{ objectFit: 'cover', maxHeight: 450 }}
            />
          ) : (
            <div
              className="bg-light border rounded d-flex align-items-center justify-content-center"
              style={{ height: 350 }}
            >
              <span className="text-muted">No photo yet</span>
            </div>
          )}
          {photos.length > 1 && (
            <div className="d-flex justify-content-center gap-2 mt-3">
              {photos.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  aria-label={`Show photo ${i + 1}`}
                  onClick={() => setPhotoIndex(i)}
                  className={`rounded-circle border-0 p-0 ${i === photoIndex ? 'bg-success' : 'bg-secondary opacity-50'}`}
                  style={{ width: 12, height: 12 }}
                />
              ))}
            </div>
          )}
        </Col>

        <Col md={6}>
          <Badge bg={item.type === 'lost' ? 'danger' : 'success'} className="mb-2">
            {item.type === 'lost' ? 'Lost' : 'Found'}
          </Badge>
          <h1 className="mb-3">{item.title}</h1>
          <p className="mb-1">
            <strong>Location:</strong> {item.location}
          </p>
          <p className="mb-3 text-muted">
            <strong>Posted:</strong> {timeAgo(item.postedAt)}
          </p>
          <h5>Description</h5>
          <p>{item.description}</p>
          <Button variant="success" size="lg" href={mailto}>
            Contact Finder
          </Button>
        </Col>
      </Row>
    </Container>
  );
};

export default ItemDetailsView;