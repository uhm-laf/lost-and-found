import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import ItemDetailsView from './ItemDetailsView';

// Always read fresh data so newly reported items show up.
export const dynamic = 'force-dynamic';

/** Item Details page (M2). Loads the item from the database by the id in the URL. */
const ItemDetailsPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const itemId = Number(id);
  const validId = Number.isInteger(itemId) && itemId > 0 && itemId < 2147483647;
  const item = validId ? await prisma.item.findUnique({ where: { id: itemId } }) : null;

  if (!item) {
    return (
      <div className="container py-5 text-center">
        <h1>Item Not Found</h1>
        <p className="text-muted">We couldn&apos;t find an item with that ID. It may have been removed.</p>
        <Link href="/browse" className="btn btn-success">
          Back to Browse
        </Link>
      </div>
    );
  }

  return (
    <ItemDetailsView
      item={{
        id: item.id,
        type: item.type,
        title: item.title,
        location: item.location,
        postedAt: item.postedAt.toISOString(),
        description: item.description,
        owner: item.owner,
        photos: item.photos,
      }}
    />
  );
};

export default ItemDetailsPage;