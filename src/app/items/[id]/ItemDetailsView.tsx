'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Container, Row, Col } from 'react-bootstrap';
import { LocationMap } from '@/components/map/DynamicMaps';
import { itemSpot } from '@/components/map/buildings';
import RewardBadge from '@/components/RewardBadge';
import styles from './ItemDetails.module.css';

export type ItemDetails = {
  id: number;
  type: 'lost' | 'found';
  title: string;
  location: string;
  postedAt: string;
  description: string;
  owner: string;
  photos: string[];
  latitude?: number | null;
  longitude?: number | null;
  reward?: number | null;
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
  const [showContact, setShowContact] = useState(false);
  const { photos } = item;
  const isLost = item.type === 'lost';
  const spot = itemSpot(item);
  const mailto = `mailto:${item.owner}?subject=${encodeURIComponent(`About your ${item.title} on UH Manoa Lost & Found`)}`;

  return (
    <div className={styles.page}>
      <Container>
        <Link href="/browse" className={styles.backLink}>
          &larr; Back to Browse
        </Link>

        <Row className="g-4">
          <Col md={6}>
            <div className={styles.card}>
              {photos.length > 0 ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photos[photoIndex]} alt={item.title} className={styles.photo} />
              ) : (
                <div className={styles.photoPlaceholder}>No photo yet</div>
              )}
              {photos.length > 1 && (
                <div className={styles.dots}>
                  {photos.map((src, i) => (
                    <button
                      key={src}
                      type="button"
                      aria-label={`Show photo ${i + 1}`}
                      onClick={() => setPhotoIndex(i)}
                      className={`${styles.dot} ${i === photoIndex ? styles.dotActive : ''}`}
                    />
                  ))}
                </div>
              )}
            </div>
          </Col>

          <Col md={6}>
            <div className={styles.card}>
              <span className={`${styles.badge} ${isLost ? styles.badgeLost : styles.badgeFound}`}>
                {isLost ? 'Lost' : 'Found'}
              </span>
              <RewardBadge reward={item.reward} className="ms-2 align-middle" />
              <h1 className={styles.title}>{item.title}</h1>
              {item.reward ? (
                <p className="laf-reward-note">
                  The owner is offering a ${item.reward} reward, paid in person when the item is returned.
                </p>
              ) : null}
              <p className={styles.meta}>
                <span className={styles.metaLabel}>Location:</span> {item.location}
              </p>
              <p className={styles.meta}>
                <span className={styles.metaLabel}>Posted:</span> {timeAgo(item.postedAt)}
              </p>
              <h2 className={styles.sectionHeading}>Description</h2>
              <p className={styles.description}>{item.description}</p>

              {spot && (
                <div className="mb-4">
                  <h2 className={styles.sectionHeading}>{isLost ? 'Last known location' : 'Where it was found'}</h2>
                  <LocationMap point={spot.point} />
                  {spot.approximate && (
                    <p id="approximate-spot" className="small text-muted mt-2 mb-0">
                      Approximate spot, based on the building name.
                    </p>
                  )}
                </div>
              )}

              {showContact ? (
                <div className={styles.contactBox}>
                  <div>{isLost ? 'Contact the owner:' : 'Contact the finder:'}</div>
                  <a href={mailto} className={styles.contactEmail}>
                    {item.owner}
                  </a>
                </div>
              ) : (
                <button type="button" className={styles.button} onClick={() => setShowContact(true)}>
                  {isLost ? 'Contact Owner' : 'Contact Finder'}
                </button>
              )}
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default ItemDetailsView;