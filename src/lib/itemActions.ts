'use server';

import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { categories } from '@/lib/sampleItems';
import { isOnCampus } from '@/components/map/campus';

export type NewItemInput = {
  type: string;
  title: string;
  category: string;
  location: string;
  description: string;
  /** Spot picked on the campus map (required). */
  latitude?: number | null;
  longitude?: number | null;
  /** Reward in whole dollars for a lost item (optional, 1 to 1000). Paid in person, not through the site. */
  reward?: number | null;
  /** Up to 3 photos as data URLs (e.g. 'data:image/jpeg;base64,...'), already shrunk by the Report page. */
  photos?: string[];
};

const MAX_PHOTOS = 3;
const MAX_PHOTO_BYTES = 1.5 * 1024 * 1024;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Turns 'data:image/jpeg;base64,....' into bytes, or null if it is not an allowed image. */
function decodePhoto(dataUrl: string): { mimeType: string; data: Uint8Array<ArrayBuffer> } | null {
  const match = /^data:(image\/[a-z]+);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match || !PHOTO_TYPES.includes(match[1])) return null;
  const data = new Uint8Array(Buffer.from(match[2], 'base64'));
  if (data.length === 0 || data.length > MAX_PHOTO_BYTES) return null;
  return { mimeType: match[1], data };
}

export type CreateItemResult =
  | { ok: true; id: number }
  | { ok: false; error: string };

// saves a new lost or found item and creates notifications
export async function createItem(
  input: NewItemInput,
): Promise<CreateItemResult> {
  // identify the signed-in user
  const session = await auth();
  const owner = session?.user?.email;

  if (!owner) {
    return {
      ok: false,
      error: 'Please log in to post an item.',
    };
  }

  // validate the submitted information
  const type =
    input.type === 'found'
      ? 'found'
      : input.type === 'lost'
        ? 'lost'
        : null;

  const title = input.title?.trim() ?? '';
  const description = input.description?.trim() ?? '';

  if (!type) {
    return {
      ok: false,
      error: 'Choose whether you lost or found the item.',
    };
  }

  if (!title || title.length > 100) {
    return {
      ok: false,
      error: 'Item title must be 1 to 100 characters.',
    };
  }

  if (!categories.includes(input.category)) {
    return {
      ok: false,
      error: 'Please choose a category.',
    };
  }

  // place name from the map pin, e.g. "Hamilton Library" (falls back to the campus)
  const location = (input.location ?? '').trim().slice(0, 100) || 'UH Manoa campus';

  if (!description || description.length > 1000) {
    return {
      ok: false,
      error: 'Description must be 1 to 1000 characters.',
    };
  }

  const hasLat = input.latitude !== undefined && input.latitude !== null;
  const hasLng = input.longitude !== undefined && input.longitude !== null;
  const point = { lat: Number(input.latitude), lng: Number(input.longitude) };
  if (!hasLat || !hasLng || !Number.isFinite(point.lat) || !Number.isFinite(point.lng)) {
    return { ok: false, error: 'Please tap the map to mark where the item was.' };
  }
  if (!isOnCampus(point)) {
    return { ok: false, error: 'Please drop the map pin somewhere on campus.' };
  }
  const latitude = point.lat;
  const longitude = point.lng;
  let reward: number | null = null;
  if (input.reward !== undefined && input.reward !== null) {
    if (type !== 'lost') return { ok: false, error: 'Only lost items can offer a reward.' };
    if (!Number.isInteger(input.reward) || input.reward < 1 || input.reward > 1000) {
      return { ok: false, error: 'Reward must be a whole dollar amount from $1 to $1000.' };
    }
    reward = input.reward;
  }

  const rawPhotos = input.photos ?? [];
  if (rawPhotos.length > MAX_PHOTOS) {
    return { ok: false, error: `You can add up to ${MAX_PHOTOS} photos.` };
  }
  const photos = rawPhotos.map(decodePhoto);
  if (photos.some((photo) => photo === null)) {
    return { ok: false, error: 'Photos must be JPG or PNG images under 5 MB.' };
  }

  try {
    // save the item and its notifications together
    const item = await prisma.$transaction(async (tx) => {
      const newItem = await tx.item.create({
        data: {
          type,
          title,
          category: input.category,
          location,
          description,
          owner,
          latitude,
          longitude,
          reward,
        },
      });

      // save uploaded photos and link them to the item
      if (photos.length > 0) {
        const photoPaths: string[] = [];
        for (const photo of photos) {
          const saved = await tx.itemPhoto.create({
            data: { itemId: newItem.id, mimeType: photo!.mimeType, data: photo!.data },
          });
          photoPaths.push(`/images/items/uploads/${saved.id}`);
        }
        await tx.item.update({ where: { id: newItem.id }, data: { photos: photoPaths } });
      }

      // notify the user that their report was posted
      await tx.notification.create({
        data: {
          recipient: owner,
          type: 'post_created',
          title: 'Your report is live!',
          message: `Your ${type} item report "${title}" has been posted successfully.`,
          itemId: newItem.id,
        },
      });

      // look for active reports of the opposite type
      const oppositeType =
        type === 'lost' ? 'found' : 'lost';

      const potentialMatches = await tx.item.findMany({
        where: {
          type: oppositeType,
          category: input.category,
          status: 'active',
          owner: {
            not: owner,
          },
        },
        select: {
          id: true,
          title: true,
          owner: true,
        },
        take: 20,
        orderBy: {
          postedAt: 'desc',
        },
      });

      if (potentialMatches.length > 0) {
        // notify the person who just created the report
        await tx.notification.create({
          data: {
            recipient: owner,
            type: 'possible_match',
            title: 'We found a possible match!',
            message:
              `There are ${potentialMatches.length} existing ` +
              `${oppositeType} reports in the same category as "${title}".`,
            itemId: potentialMatches[0].id,
          },
        });

        // send one notification to each matching item's owner
        const notifiedOwners = new Set<string>();

        for (const match of potentialMatches) {
          if (notifiedOwners.has(match.owner)) {
            continue;
          }

          notifiedOwners.add(match.owner);

          await tx.notification.create({
            data: {
              recipient: match.owner,
              type: 'possible_match',
              title: 'A possible match was posted!',
              message:
                `Someone reported "${title}" in the ` +
                `same category as one of your items.`,
              itemId: newItem.id,
            },
          });
        }
      }

      return newItem;
    });

    return {
      ok: true,
      id: item.id,
    };
  } catch (error) {
    console.error('Failed to create item:', error);

    return {
      ok: false,
      error: 'Could not submit your report. Please try again.',
    };
  }
}