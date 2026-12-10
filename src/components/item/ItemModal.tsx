'use client';

import { createContext, ReactNode, useCallback, useContext, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { CloseButton, Modal, Spinner } from 'react-bootstrap';
import type { ItemDetails } from '@/lib/itemDetails';
import ItemDetailsContent from './ItemDetailsContent';

type ItemModalControls = {
  /**
   * Opens the item pop-up over the current page (the URL doesn't change).
   * Pass `preload` when the page already has the item's details, so it opens instantly.
   * Pass `origin` (the clicked card) and the pop-up grows out of it.
   */
  openItem: (id: number, preload?: ItemDetails, origin?: HTMLElement) => void;
};

const ItemModalContext = createContext<ItemModalControls>({ openItem: () => {} });

/** Lets any component open the item pop-up. Most links should just use <ItemLink>. */
export const useItemModal = () => useContext(ItemModalContext);

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The box a post card sits in on screen (its real size, plus its hover tilt if it's popped out). */
const boxOf = (element: HTMLElement) => {
  const rect = element.getBoundingClientRect();
  const tilt = element.matches(':hover') ? getComputedStyle(element).getPropertyValue('--pop-tilt').trim() || '0deg' : '0deg';
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
    width: element.offsetWidth || rect.width,
    height: element.offsetHeight || rect.height,
    tilt,
  };
};

/** The transform that makes the pop-up sit exactly on top of the card. */
const transformOnto = (card: HTMLElement, popup: HTMLElement) => {
  const from = boxOf(card);
  const to = popup.getBoundingClientRect();
  const dx = from.x - (to.left + to.width / 2);
  const dy = from.y - (to.top + to.height / 2);
  return `translate(${dx}px, ${dy}px) rotate(${from.tilt}) scale(${from.width / to.width}, ${from.height / to.height})`;
};

const SNAP = 'cubic-bezier(0.16, 1, 0.3, 1)';

/**
 * The item pop-up. Clicking a post (on Browse, the Dashboard, the Admin page...) opens the item's
 * photo, details, map and contact button here instead of going to a separate page.
 * The full page at /items/[id] still works for shared links and the "Open full page" link.
 */
export const ItemModalProvider = ({ children }: { children: ReactNode }) => {
  const [show, setShow] = useState(false);
  const [itemId, setItemId] = useState<number | null>(null);
  const [item, setItem] = useState<ItemDetails | null>(null);
  const [error, setError] = useState('');
  // the item we're waiting for, so a slow answer for an older click can't replace a newer one
  const wanted = useRef<number | null>(null);
  // the post card that was clicked, so the pop-up can grow out of it and shrink back into it
  const origin = useRef<HTMLElement | null>(null);

  const openItem = useCallback((id: number, preload?: ItemDetails, from?: HTMLElement) => {
    wanted.current = id;
    origin.current = from ?? null;
    setItemId(id);
    setError('');
    setItem(preload ?? null);
    setShow(true);
    if (preload) return;

    fetch(`/api/items/${id}`, { cache: 'no-store' })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.item) throw new Error(data.error || 'Could not load this item.');
        if (wanted.current === id) setItem(data.item as ItemDetails);
      })
      .catch((err: unknown) => {
        if (wanted.current === id) setError(err instanceof Error ? err.message : 'Could not load this item.');
      });
  }, []);

  const controls = useMemo(() => ({ openItem }), [openItem]);

  /**
   * Opening: the green box starts exactly on top of the clicked card (same size and tilt) and
   * expands to fill the pop-up. The details fade in once it has grown.
   */
  const expandFromCard = (modal: HTMLElement) => {
    const popup = modal.querySelector<HTMLElement>('.modal-content');
    if (!popup || prefersReducedMotion()) return;
    const card = origin.current;
    const parts = popup.querySelectorAll<HTMLElement>('.laf-item-modal-head > *, .laf-item-modal-body');

    if (!card || !card.isConnected) {
      // nothing to grow out of (for example a link in a table): a quick pop instead
      popup.animate([{ transform: 'scale(0.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], {
        duration: 320,
        easing: SNAP,
      });
      return;
    }

    const start = transformOnto(card, popup);
    card.classList.add('laf-item-origin'); // the poster "lifts off" the page while its pop-up is open
    popup.animate([{ transform: start, borderRadius: '14px' }, { transform: 'none' }], {
      duration: 520,
      easing: SNAP,
    });
    parts.forEach((part) => part.animate([{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1 }], {
      duration: 640,
      easing: 'ease-out',
    }));
  };

  /** Closing: the details fade and the box shrinks back into the card it came from. */
  const shrinkIntoCard = (modal: HTMLElement) => {
    const popup = modal.querySelector<HTMLElement>('.modal-content');
    const card = origin.current;
    if (!popup || !card || !card.isConnected || prefersReducedMotion()) return;
    const parts = popup.querySelectorAll<HTMLElement>('.laf-item-modal-head > *, .laf-item-modal-body');
    parts.forEach((part) => part.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' }));
    popup.animate([{ transform: 'none' }, { transform: transformOnto(card, popup), borderRadius: '14px', opacity: 0.85 }], {
      duration: 300,
      easing: 'cubic-bezier(0.7, 0, 0.84, 0)',
      fill: 'forwards',
    });
  };
  const isLost = item?.type === 'lost';

  return (
    <ItemModalContext.Provider value={controls}>
      {children}

      <Modal
        show={show}
        onHide={() => setShow(false)}
        onEntering={expandFromCard}
        onExit={shrinkIntoCard}
        onExited={() => {
          origin.current?.classList.remove('laf-item-origin');
          wanted.current = null;
          origin.current = null;
          setItem(null);
          setItemId(null);
        }}
        size="xl"
        centered
        id="item-modal"
        className="laf-item-modal-root"
        dialogClassName="laf-item-modal"
        aria-labelledby="item-modal-label"
      >
        <div className={`laf-item-modal-head ${item ? `laf-item-modal-head--${isLost ? 'lost' : 'found'}` : ''}`}>
          <span id="item-modal-label" className="laf-item-modal-label">
            {item ? (isLost ? 'Lost' : 'Found') : 'Item'}
          </span>
          <CloseButton
            variant={item && !isLost ? undefined : 'white'}
            aria-label="Close"
            id="item-modal-close"
            onClick={() => setShow(false)}
          />
        </div>

        <Modal.Body className="laf-item-modal-body">
          {item && <ItemDetailsContent key={item.id} item={item} compact />}

          {!item && !error && (
            <div className="d-flex justify-content-center align-items-center py-5">
              <Spinner animation="border" role="status" className="text-success">
                <span className="visually-hidden">Loading item...</span>
              </Spinner>
            </div>
          )}

          {error && <p className="text-center text-danger py-5 mb-0">{error}</p>}

          {itemId !== null && (
            <div className="text-end mt-3">
              <Link href={`/items/${itemId}`} className="laf-item-modal-full" onClick={() => setShow(false)}>
                Open full page →
              </Link>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </ItemModalContext.Provider>
  );
};
