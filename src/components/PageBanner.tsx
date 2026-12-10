import type { ReactNode } from 'react';

/**
 * The page title used across the site: a green parallelogram with a soft shadow and the same font
 * as the LOST / FOUND card headers (styles in globals.css, .laf-banner-*). Renders an <h1>.
 */
const PageBanner = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <h1 className={`laf-banner-heading ${className}`.trim()}>
    <span className="laf-banner">
      <span className="laf-banner-front">
        <span className="laf-banner-text">{children}</span>
      </span>
    </span>
  </h1>
);

export default PageBanner;
