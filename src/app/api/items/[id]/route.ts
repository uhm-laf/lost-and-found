import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { toItemDetails } from '@/lib/itemDetails';

// one item, for the item pop-up (same details the /items/[id] page shows)
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const itemId = Number(id);
  if (!Number.isInteger(itemId) || itemId <= 0 || itemId >= 2147483647) {
    return NextResponse.json({ error: 'Item not found.' }, { status: 404 });
  }

  try {
    const item = await prisma.item.findUnique({ where: { id: itemId } });
    if (!item) {
      return NextResponse.json({ error: 'Item not found.' }, { status: 404 });
    }
    return NextResponse.json({ item: toItemDetails(item) });
  } catch (error) {
    console.error('error loading item:', error);
    return NextResponse.json({ error: 'Could not load this item.' }, { status: 500 });
  }
}
