import { getAllItems } from '@/lib/items';
import BrowseItems from './BrowseItems';

// Always load the newest posts instead of a saved copy of the page
export const dynamic = 'force-dynamic';

/** Browse page: loads active items from the database, then BrowseItems handles search and filters. */
const BrowsePage = async () => {
  const items = await getAllItems();
  return <BrowseItems items={items.filter((item) => item.status === 'active')} />;
};

export default BrowsePage;
