
import Image from 'next/image';
import Link from 'next/link';
import { Col, Container, Row } from 'react-bootstrap';

/**
 * The How It Works steps. Cards with an href are links.
 * The icons are PNGs (transparent background) made from Google's Noto Emoji, Apache License 2.0.
 */
const steps = [
  {
    icon: '/images/home/find.png',
    title: 'Find Items',
    text: 'Browse lost and found items across the UH Mānoa campus.',
    action: 'Browse Items →',
    href: '/browse',
  },
  {
    icon: '/images/home/report.png',
    title: 'Report Items',
    text: 'Quickly report an item you have lost or found.',
    action: 'Use the Report button ↘',
    href: null,
  },
  {
    icon: '/images/home/notify.png',
    title: 'Get Notified',
    text: 'Receive updates when potential matches are found.',
    action: 'View Dashboard →',
    href: '/dashboard',
  },
];

/**
 * Home page: what you can do on the site. The logo and the Home link always come here.
 * The big welcome screen with the campus photo is its own page now, at /welcome.
 */
const Home = () => (
  <main id="home-page">
    {/* Features Section */}
    <Container className="py-5 px-3 px-md-4">
      {/* page title: the same green parallelogram banner as Browse */}
      <h1 className="laf-banner-heading text-center">
        <span className="laf-banner">
          <span className="laf-banner-back" aria-hidden="true" />
          <span className="laf-banner-front">
            <span className="laf-banner-text">How It Works</span>
          </span>
        </span>
      </h1>
      <div className="text-center mb-5">
        <p className="text-muted mx-auto mb-0">
          Reconnecting the UH Mānoa community with their belongings.
        </p>
      </div>

      {/* the three steps, styled like the item cards on Browse (no hover pop) */}
      <Row className="g-4 text-center justify-content-center">
        {steps.map((step, i) => {
          const inside = (
            <>
              <div className="laf-poster-head laf-step-head">Step {i + 1}</div>
              <div className="laf-step-icon">
                <Image src={step.icon} alt="" width={96} height={96} />
              </div>
              <div className="laf-poster-body">
                <h3 className="laf-poster-title">{step.title}</h3>
                <p className="laf-poster-meta mb-0">{step.text}</p>
                <div className="laf-poster-foot">
                  <span className="laf-poster-call">{step.action}</span>
                </div>
              </div>
            </>
          );
          return (
            <Col xs={12} md={4} key={step.title}>
              {step.href ? (
                <Link href={step.href} className="card laf-poster laf-step h-100 text-decoration-none">
                  {inside}
                </Link>
              ) : (
                <div className="card laf-poster laf-step h-100">{inside}</div>
              )}
            </Col>
          );
        })}
      </Row>
    </Container>
  </main>
);

export default Home;
