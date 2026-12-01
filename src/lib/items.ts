/**
 * Get lost and found items from the database (the Item table in prisma/schema.prisma).
 *
 * These only work in SERVER code: a page.tsx WITHOUT 'use client' at the top.
 * If your page needs 'use client' (useState, onClick, ...), split it in two:
 *
 *   // src/app/browse/page.tsx  (server: loads the data, no 'use client')
 *   import { getAllItems } from '@/lib/items';
 *   import BrowseItems from './BrowseItems';
 *
 *   export const dynamic = 'force-dynamic'; // always show the newest posts
 *
 *   const BrowsePage = async () => {
 *     const items = await getAllItems();
 *     return <BrowseItems items={items} />;
 *   };
 *   export default BrowsePage;
 *
 *   // src/app/browse/BrowseItems.tsx  ('use client': your existing page code)
 *   'use client';
 *   import type { Item } from '@prisma/client';
 *   const BrowseItems = ({ items }: { items: Item[] }) => { ...your current code, using items... };
 *   export default BrowseItems;
 *
 * Note: postedAt from the database is a Date, not a string. timeAgo() and
 * formatDate() in src/lib/sampleItems.ts accept both.
 */
import { prisma } from '@/lib/prisma';

/** Every item, newest first (Browse page). */
export async function getAllItems() {
  return prisma.item.findMany({ orderBy: { postedAt: 'desc' } });
}

/** One item by its id, or null if it does not exist (Item Details page). */
export async function getItemById(id: number) {
  if (!Number.isInteger(id)) return null;
  return prisma.item.findUnique({ where: { id } });
}

/** Items posted by one user, newest first (Dashboard: pass the logged-in user's email). */
export async function getItemsByOwner(owner: string) {
  return prisma.item.findMany({ where: { owner }, orderBy: { postedAt: 'desc' } });
}
