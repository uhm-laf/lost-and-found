'use client';

import { FormEvent, useState } from 'react';
import { Alert, Button, Card, Col, Container, Form, Row } from 'react-bootstrap';
import { requestPasswordReset } from '@/lib/passwordReset';

/** Forgot password: enter your @hawaii.edu email to get a reset link. */
const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [testLink, setTestLink] = useState('');

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSending(true);
    setError('');
    const result = await requestPasswordReset(email);
    setSending(false);
    if (result.ok) {
      setMessage(result.message);
      setTestLink(result.testLink ?? '');
    } else {
      setError(result.error);
    }
  };

  return (
    <main>
      <Container className="py-4">
        <Row className="justify-content-center">
          <Col xs={12} md={7} lg={5}>
            <h1 className="text-center">Forgot Password</h1>
            <Card>
              <Card.Body>
                {message ? (
                  <>
                    <Alert variant="success" id="reset-sent">{message}</Alert>
                    {testLink && (
                      <p className="small">
                        Test mode (email isn&apos;t set up):
                        {' '}
                        <a href={testLink} id="reset-test-link">open the reset link</a>
                      </p>
                    )}
                  </>
                ) : (
                  <Form onSubmit={onSubmit}>
                    <p className="text-muted">
                      Enter your UH email and we&apos;ll send you a link to make a new password.
                    </p>
                    {error && <Alert variant="danger" id="reset-error">{error}</Alert>}
                    <Form.Group controlId="resetEmail">
                      <Form.Label>UH Email</Form.Label>
                      <Form.Control
                        type="email"
                        required
                        placeholder="you@hawaii.edu"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                      />
                    </Form.Group>
                    <Button type="submit" className="mt-3" id="reset-submit" disabled={sending}>
                      {sending ? 'Sending...' : 'Send reset link'}
                    </Button>
                  </Form>
                )}
              </Card.Body>
              <Card.Footer>
                Remembered it?
                {' '}
                <a href="/auth/signin">Sign in</a>
              </Card.Footer>
            </Card>
          </Col>
        </Row>
      </Container>
    </main>
  );
};

export default ForgotPassword;
