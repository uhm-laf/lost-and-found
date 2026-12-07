
import { getAllItems } from '@/lib/items';
import BrowseItems from './BrowseItems';

// always load the newest items from the database
export const dynamic = 'force-dynamic';

// display active lost and found listings
const BrowsePage = async () => {
  const items = await getAllItems();

  return (
    <BrowseItems
      items={items.filter((item) => item.status === 'active')}
    />
  );
};

export default BrowsePage;
