'use server';

import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { categories, locations } from '@/lib/sampleItems';

export type NewItemInput = {
  type: string;
  title: string;
  category: string;
  location: string;
  description: string;
};

export type CreateItemResult = { ok: true; id: number } | { ok: false; error: string };

/**
 * Saves a new lost or found item for the logged-in user (Report page).
 * The owner always comes from the login on the server, never from the form.
 */
export async function createItem(input: NewItemInput): Promise<CreateItemResult> {
  const session = await auth();
  const owner = session?.user?.email;
  if (!owner) return { ok: false, error: 'Please log in to post an item.' };

  const type = input.type === 'found' ? 'found' : input.type === 'lost' ? 'lost' : null;
  const title = input.title?.trim() ?? '';
  const description = input.description?.trim() ?? '';
  if (!type) return { ok: false, error: 'Choose whether you lost or found the item.' };
  if (!title || title.length > 100) return { ok: false, error: 'Item title must be 1 to 100 characters.' };
  if (!categories.includes(input.category)) return { ok: false, error: 'Please choose a category.' };
  if (!locations.includes(input.location)) return { ok: false, error: 'Please choose a location.' };
  if (!description || description.length > 1000) {
    return { ok: false, error: 'Description must be 1 to 1000 characters.' };
  }

  const item = await prisma.item.create({
    data: { type, title, category: input.category, location: input.location, description, owner },
  });
  return { ok: true, id: item.id };
}
