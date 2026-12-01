
import Link from 'next/link';
import { Col, Container, Row } from 'react-bootstrap';

/** UH Manoa Lost & Found Landing Page. */
const Home = () => (
  <main>
    {/* Hero Section */}
    <Container
      id="landing-page"
      fluid
      className="text-center text-white d-flex flex-column justify-content-center align-items-center"
      style={{
        minHeight: 'clamp(420px, 65vh, 650px)',
        backgroundImage:
          "linear-gradient(rgba(0, 45, 25, 0.75), rgba(0, 45, 25, 0.75)), url('/uh-manoa.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: '60px 20px',
      }}
    >
      <div style={{ maxWidth: '850px', width: '100%' }}>
        <h1
          className="fw-bold mb-4"
          style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)' }}
        >
          UH Mānoa Lost &amp; Found
        </h1>

        <p
          className="mx-auto mb-4"
          style={{
            maxWidth: '650px',
            fontSize: 'clamp(1rem, 2.5vw, 1.4rem)',
            lineHeight: 1.7,
          }}
        >
          A centralized place to report, find, and recover
          lost items on campus.
        </p>

        <div
          className="d-grid d-sm-flex gap-3 justify-content-sm-center mx-auto"
          style={{ maxWidth: '450px' }}
        >
          <Link
            href="/browse"
            className="btn btn-light btn-lg px-4 py-3 fw-semibold"
          >
            Browse Items
          </Link>

          <Link
            href="/report"
            className="btn btn-success btn-lg px-4 py-3 fw-semibold"
          >
            + Report an Item
          </Link>
        </div>
      </div>
    </Container>

    {/* Features Section */}
    <Container className="py-5 px-3 px-md-4">
      <div className="text-center mb-5">
        <h2 className="fw-bold mb-3">
          How It Works
        </h2>
        <p className="text-muted mx-auto mb-0">
          Reconnecting the UH Mānoa community with their belongings.
        </p>
      </div>

      <Row className="g-4 text-center justify-content-center">
        <Col xs={12} md={4}>
          <Link href="/browse" className="d-block p-4 p-lg-5 bg-light rounded-4 shadow-sm h-100 text-decoration-none text-dark">
            <div className="display-5 mb-3">🔎</div>
            <h3 className="h4 fw-semibold">Find Items</h3>
            <p className="text-muted mb-0">
              Browse lost and found items across the UH Mānoa campus.
            </p>
          <span className="d-block mt-3 text-success fw-semibold">Browse Items →</span>
          </Link>
        </Col>

        <Col xs={12} md={4}>
          <Link href="/report" className="d-block p-4 p-lg-5 bg-light rounded-4 shadow-sm h-100 text-decoration-none text-dark">
            <div className="display-5 mb-3">📋</div>
            <h3 className="h4 fw-semibold">Report Items</h3>
            <p className="text-muted mb-0">
              Quickly report an item you have lost or found.
            </p>
          <span className="d-block mt-3 text-success fw-semibold">Report an Item →</span>
          </Link>
        </Col>

        <Col xs={12} md={4}>
          <Link href="/dashboard" className="d-block p-4 p-lg-5 bg-light rounded-4 shadow-sm h-100 text-decoration-none text-dark">
            <div className="display-5 mb-3">🔔</div>
            <h3 className="h4 fw-semibold">Get Notified</h3>
            <p className="text-muted mb-0">
              Receive updates when potential matches are found.
            </p>
          <span className="d-block mt-3 text-success fw-semibold">View Dashboard →</span>
          </Link>
        </Col>
      </Row>
    </Container>
  </main>
);

export default Home;
