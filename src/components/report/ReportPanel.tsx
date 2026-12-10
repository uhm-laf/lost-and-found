'use client';

import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { CloseButton, Offcanvas } from 'react-bootstrap';
import ReportForm from './ReportForm';
import ItemLink from '@/components/item/ItemLink';

type ReportPanelControls = {
  /** Slides the Report panel out over the current page (the URL doesn't change). */
  openReport: () => void;
};

const ReportPanelContext = createContext<ReportPanelControls>({ openReport: () => {} });

/** Lets any component (like the navbar) open the Report panel. */
export const useReportPanel = () => useContext(ReportPanelContext);

/**
 * The slide-out Report panel, opened by the floating Report button in the corner of every page.
 * After posting, the panel flies off across the screen and a "Posted!" card links to the new post.
 */
export const ReportPanelProvider = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const pathName = usePathname();
  const [show, setShow] = useState(false);
  const [opening, setOpening] = useState(false);
  const [sending, setSending] = useState(false);
  const [postedId, setPostedId] = useState<number | null>(null);

  const openReport = useCallback(() => {
    setPostedId(null);
    setSending(false);
    setOpening(true);
    setShow(true);
  }, []);

  const onPosted = (id: number) => {
    setSending(true); // panel flies off to the left (see .laf-report-panel--sent)
    setTimeout(() => {
      setShow(false);
      setPostedId(id);
      router.refresh(); // so Browse or the Dashboard pick up the new post
      // the Posted card tucks itself away after a while (unless a newer post replaced it)
      setTimeout(() => setPostedId((current) => (current === id ? null : current)), 9000);
    }, 450);
  };

  const controls = useMemo(() => ({ openReport }), [openReport]);

  // the floating button shows on every page except the full Report page and the sign in / sign up pages
  const showButton = !show && pathName !== '/report' && !pathName.startsWith('/auth');

  return (
    <ReportPanelContext.Provider value={controls}>
      {children}

      {showButton && (
        // floating Report button: stays in the corner while you scroll
        <button type="button" className="laf-report-fab" id="report-fab" onClick={openReport}>
          <span className="laf-report-fab-plus" aria-hidden="true">+</span>
          Report
        </button>
      )}

      {opening && (
        // the green and black slash that sweeps across the screen as the panel opens
        <div className="laf-slash" aria-hidden="true" onAnimationEnd={() => setOpening(false)}>
          <span className="laf-slash-black" />
          <span className="laf-slash-green" />
        </div>
      )}

      <Offcanvas
        show={show}
        onHide={() => setShow(false)}
        onExited={() => setSending(false)}
        placement="end"
        id="report-panel"
        aria-labelledby="report-panel-title"
        className={`laf-report-panel${sending ? ' laf-report-panel--sent' : ''}`}
        backdropClassName="laf-report-backdrop"
      >
        <Offcanvas.Header className="laf-report-panel-header">
          <Offcanvas.Title as="h2" id="report-panel-title" aria-label="Report a Lost or Found Item" className="mb-0">
            <span className="laf-report-panel-title">Report</span>
            <span className="laf-report-panel-sub" aria-hidden="true">a lost or found item</span>
          </Offcanvas.Title>
          <CloseButton
            variant="white"
            id="report-panel-close"
            className="laf-report-panel-close"
            aria-label="Close the report panel"
            onClick={() => setShow(false)}
          />
        </Offcanvas.Header>
        <Offcanvas.Body className="laf-report-panel-body">
          <ReportForm onPosted={onPosted} />
        </Offcanvas.Body>
      </Offcanvas>

      {postedId !== null && (
        <div className="laf-posted" id="report-posted" role="status">
          <div className="laf-posted-title">Posted!</div>
          <p className="mb-2">Your item is live. Thanks for helping out!</p>
          <div className="d-flex gap-3 align-items-center">
            <ItemLink
              itemId={postedId}
              id="report-posted-link"
              className="laf-posted-link"
              onClick={() => setPostedId(null)}
            >
              View it →
            </ItemLink>
            <button type="button" className="laf-posted-dismiss" onClick={() => setPostedId(null)}>
              Dismiss
            </button>
          </div>
        </div>
      )}
    </ReportPanelContext.Provider>
  );
};
