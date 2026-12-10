import Link from 'next/link';

/**
 * Welcome (splash) page: the full-screen campus photo with the site name.
 * Reached from the Welcome link in the navbar. "Enter the site" goes to the Home page.
 */
const WelcomePage = () => (
  <main
    id="welcome-page"
    className="laf-splash text-center text-white d-flex flex-column justify-content-center align-items-center"
  >
    <div className="laf-splash-inner">
      <h1 className="laf-splash-title">UH Mānoa Lost &amp; Found</h1>

      <p className="laf-splash-tagline mx-auto">
        A centralized place to report, find, and recover lost items on campus.
      </p>

      <div className="d-grid d-sm-flex gap-3 justify-content-sm-center laf-splash-buttons">
        <Link href="/" id="splash-enter" className="btn btn-light btn-lg px-4 py-3 fw-semibold">
          Enter the site
        </Link>
        <Link href="/browse" className="btn btn-outline-light btn-lg px-4 py-3 fw-semibold">
          Browse Items
        </Link>
      </div>
    </div>
  </main>
);

export default WelcomePage;
