import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { toItemDetails } from '@/lib/itemDetails';
import ItemDetailsContent from '@/components/item/ItemDetailsContent';
import styles from '@/components/item/ItemDetails.module.css';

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
      <div className={styles.page}>
        <div className={`container ${styles.notFound}`}>
          <div className={styles.card}>
            <h1 className={styles.title}>Item Not Found</h1>
            <p>We couldn&apos;t find an item with that ID. It may have been removed.</p>
            <Link href="/browse" className={styles.button}>
              Back to Browse
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className="container">
        <Link href="/browse" className={styles.backLink}>
          &larr; Back to Browse
        </Link>
        <ItemDetailsContent
          item={toItemDetails(item)}
        />
      </div>
    </div>
  );
};

export default ItemDetailsPage;