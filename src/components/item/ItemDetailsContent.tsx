'use client';

import { useState } from 'react';
import { Row, Col } from 'react-bootstrap';
import { ChevronLeft, ChevronRight } from 'react-bootstrap-icons';
import { LocationMap } from '@/components/map/DynamicMaps';
import { itemSpot } from '@/components/map/buildings';
import RewardBadge from '@/components/RewardBadge';
import type { ItemDetails } from '@/lib/itemDetails';
import styles from './ItemDetails.module.css';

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

/**
 * The photo, details, map and contact button for one item.
 * Used by the full Item Details page and by the pop-up (ItemModal).
 * `compact` makes the photo shorter so everything fits in the pop-up.
 */
const ItemDetailsContent = ({ item, compact = false }: { item: ItemDetails; compact?: boolean }) => {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [showContact, setShowContact] = useState(false);
  const { photos } = item;
  // the arrows wrap around: "next" on the last photo goes back to the first
  const showPrevious = () => setPhotoIndex((i) => (i - 1 + photos.length) % photos.length);
  const showNext = () => setPhotoIndex((i) => (i + 1) % photos.length);
  const isLost = item.type === 'lost';
  const spot = itemSpot(item);
  const mailto = `mailto:${item.owner}?subject=${encodeURIComponent(`About your ${item.title} on UH Manoa Lost & Found`)}`;

  return (
    <Row className={`g-4 ${compact ? styles.compact : ''}`}>
      <Col md={6}>
        <div className={styles.card}>
          {photos.length > 0 ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={photoIndex}
              src={photos[photoIndex]}
              alt={photos.length > 1 ? `${item.title}, photo ${photoIndex + 1} of ${photos.length}` : item.title}
              className={styles.photo}
            />
          ) : (
            <div className={styles.photoPlaceholder}>No photo yet</div>
          )}
          {photos.length > 1 && (
            // arrows on both sides of the dots, so flipping through photos doesn't need tiny taps
            <div className={styles.photoNav}>
              <button type="button" className={styles.arrow} aria-label="Previous photo" onClick={showPrevious}>
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <div className={styles.dots}>
                {photos.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    aria-label={`Show photo ${i + 1}`}
                    aria-current={i === photoIndex}
                    onClick={() => setPhotoIndex(i)}
                    className={`${styles.dot} ${i === photoIndex ? styles.dotActive : ''}`}
                  />
                ))}
              </div>
              <span className={styles.photoCount} aria-live="polite">
                {photoIndex + 1} / {photos.length}
              </span>
              <button type="button" className={styles.arrow} aria-label="Next photo" onClick={showNext}>
                <ChevronRight size={20} aria-hidden="true" />
              </button>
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
  );
};

export default ItemDetailsContent;