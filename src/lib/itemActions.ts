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

  if (!locations.includes(input.location)) {
    return {
      ok: false,
      error: 'Please choose a location.',
    };
  }

  if (!description || description.length > 1000) {
    return {
      ok: false,
      error: 'Description must be 1 to 1000 characters.',
    };
  }

  try {
    // save the item and its notifications together
    const item = await prisma.$transaction(async (tx) => {
      const newItem = await tx.item.create({
        data: {
          type,
          title,
          category: input.category,
          location: input.location,
          description,
          owner,
        },
      });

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