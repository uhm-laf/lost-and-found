'use client';

import { Container } from 'react-bootstrap';
import ReportForm from '@/components/report/ReportForm';

/** Report Item page. The same form also slides out from the navbar's Report link on any page. */
const ReportPage = () => (
  <Container className="py-4" style={{ maxWidth: 720 }}>
    <h1 className="text-center mb-4">Report a Lost or Found Item</h1>
    <ReportForm />
  </Container>
);

export default ReportPage;
