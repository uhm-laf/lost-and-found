import type { Item } from '@prisma/client';

/** What the Item Details page and pop-up need to show one item. */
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

/** Turns a database item into ItemDetails (dates become text so they can be sent to the browser). */
export const toItemDetails = (item: Item): ItemDetails => ({
  id: item.id,
  type: item.type,
  title: item.title,
  location: item.location,
  postedAt: new Date(item.postedAt).toISOString(),
  description: item.description,
  owner: item.owner,
  photos: item.photos,
  latitude: item.latitude,
  longitude: item.longitude,
  reward: item.reward,
});
