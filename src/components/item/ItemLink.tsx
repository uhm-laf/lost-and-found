'use client';

import type { ComponentProps, MouseEvent } from 'react';
import Link from 'next/link';
import type { ItemDetails } from '@/lib/itemDetails';
import { useItemModal } from './ItemModal';

type Props = Omit<ComponentProps<typeof Link>, 'href'> & {
  itemId: number;
  /** The item's details, if the page already has them (opens the pop-up instantly). */
  preload?: ItemDetails;
};

/**
 * A link to an item that opens it in the pop-up instead of a new page.
 * It's still a real link to /items/[id], so Ctrl+click or "Open in new tab" opens the full page.
 */
const ItemLink = ({ itemId, preload, onClick, children, ...rest }: Props) => {
  const { openItem } = useItemModal();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    // let the browser handle new-tab clicks (Ctrl, Cmd, Shift, middle click)
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    // grow the pop-up out of the card the link sits on (a poster, a dashboard card), or the link itself
    const link = event.currentTarget;
    const card = link.closest<HTMLElement>('.laf-poster, article, .laf-posted') ?? link;
    openItem(itemId, preload, card);
  };

  return (
    <Link href={`/items/${itemId}`} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
};

export default ItemLink;
