'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import { Card } from 'react-bootstrap';
import RewardBadge from '@/components/RewardBadge';
import type { ItemDetails } from '@/lib/itemDetails';
import ItemLink from './ItemLink';

/** What an item card shows. */
export type ItemCardItem = {
  id: number;
  title: string;
  type: 'lost' | 'found';
  location: string;
  /** the date, already formatted (for example "Nov 18, 2026") */
  date: string;
  /** the first photo, or nothing to show `placeholder` instead */
  photo?: string | null;
  reward?: number | null;
};

type Props = {
  item: ItemCardItem;
  /** the item's full details, if the page has them (the pop-up opens instantly) */
  preload?: ItemDetails;
  /** shown instead of a photo when the item has none (an emoji works well) */
  placeholder?: ReactNode;
  /** a small round button in the top-right corner of the photo (save, delete...) */
  corner?: ReactNode;
  /** a small label in the top-left corner of the photo (for example Active / Resolved) */
  tag?: ReactNode;
};

/** placeholder photos from the database count as "no photo" */
const realPhoto = (photo?: string | null) => (photo && !photo.endsWith('/no-image.svg') ? photo : null);

/**
 * The green item card used on Browse and the Dashboard: LOST / FOUND header, white photo panel,
 * title, where and when, and the reward (or "Is this yours?" / "Please return") at the bottom.
 * Clicking the photo or the title opens the item pop-up. The card lifts and tilts on hover.
 */
const ItemCard = ({ item, preload, placeholder = '📦', corner, tag }: Props) => {
  const isFound = item.type === 'found';
  const photo = realPhoto(item.photo);

  return (
    <Card
      className={`h-100 border-0 laf-pop laf-poster laf-poster--${isFound ? 'found' : 'lost'}${
        item.reward ? ' laf-reward-card' : ''}`}
    >
      {/* header: LOST for lost items, FOUND for found ones */}
      <div className="laf-poster-head" aria-hidden="true">
        {isFound ? 'Found' : 'Lost'}
      </div>

      {/* photo, with the corner button and tag on top of it */}
      <div className="d-flex align-items-center justify-content-center overflow-hidden laf-poster-photo laf-card-photo">
        {/* open the item pop-up when the photo is clicked */}
        <ItemLink itemId={item.id} preload={preload} aria-label={`View photo of ${item.title}`} className="laf-card-photo-link">
          {photo ? (
            <Image
              src={photo}
              alt={item.title}
              fill
              sizes="(max-width: 576px) 100vw, (max-width: 992px) 50vw, 25vw"
              style={{ objectFit: 'contain', padding: '14px' }}
            />
          ) : (
            <span className="laf-card-placeholder">{placeholder}</span>
          )}
        </ItemLink>
        {tag && <span className="laf-card-tag">{tag}</span>}
        {corner && <div className="laf-card-corner">{corner}</div>}
      </div>

      {/* title, where and when */}
      <Card.Body className="laf-poster-body">
        <span className="visually-hidden">{isFound ? 'Found' : 'Lost'}</span>

        <ItemLink itemId={item.id} preload={preload} className="text-decoration-none" aria-label={`View ${item.title}`}>
          <Card.Title className="laf-poster-title">{item.title}</Card.Title>
        </ItemLink>

        <Card.Text className="laf-poster-meta mb-1">
          <span className="laf-poster-label">{isFound ? 'Found at' : 'Last seen'}</span> {item.location}
        </Card.Text>

        <Card.Text className="laf-poster-meta mb-0">
          <span className="laf-poster-label">Since</span> {item.date}
        </Card.Text>

        {/* bottom of the card: the reward plate, or a call to action */}
        <div className="laf-poster-foot">
          {item.reward ? (
            // gold reward plate with little sparkles twinkling around it
            <span className="laf-bounty">
              <RewardBadge reward={item.reward} />
              <span className="laf-sparkle laf-sparkle--1" aria-hidden="true" />
              <span className="laf-sparkle laf-sparkle--2" aria-hidden="true" />
              <span className="laf-sparkle laf-sparkle--3" aria-hidden="true" />
              <span className="laf-sparkle laf-sparkle--4" aria-hidden="true" />
            </span>
          ) : (
            <span className="laf-poster-call">{isFound ? 'Is this yours?' : 'Please return'}</span>
          )}
        </div>
      </Card.Body>
    </Card>
  );
};

export default ItemCard;
