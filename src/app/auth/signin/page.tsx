'use client';

import { FormEvent, Suspense, useState } from 'react';
import { signIn } from 'next-auth/react'; // v5 compatible
import { Alert, Button, Card, Col, Container, Form, Row } from 'react-bootstrap';
import { accountExists } from '@/lib/accountCheck';
import ResetNotice from './ResetNotice';

/** The sign in page. Says what went wrong instead of silently doing nothing. */
const SignIn = () => {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');
    if (!email || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setBusy(true);
    setError('');
    if (!(await accountExists(email))) {
      setError('There is no account with that email.');
      setBusy(false);
      return;
    }
    const result = await signIn('credentials', { email, password, redirect: false });
    if (!result || result.error) {
      setError('Wrong password. Try again, or use "Forgot password?" below.');
      setBusy(false);
      return;
    }
    // full page load so the navbar picks up the new sign-in
    window.location.assign('/dashboard');
  };

  return (
    <main>
      <Container>
        <Row className="justify-content-center">
          <Col xs={12} md={7} lg={5}>
            <h1 className="text-center">Sign In</h1>
            <Suspense fallback={null}>
              <ResetNotice />
            </Suspense>
            <Card>
              <Card.Body>
                <Form method="post" onSubmit={handleSubmit} noValidate>
                  {error && <Alert variant="danger" id="signin-error">{error}</Alert>}
                  <Form.Group controlId="formBasicEmail">
                    <Form.Label>Email</Form.Label>
                    <input name="email" type="text" className="form-control" autoComplete="username" />
                  </Form.Group>
                  <Form.Group>
                    <Form.Label>Password</Form.Label>
                    <input name="password" type="password" className="form-control" autoComplete="current-password" />
                  </Form.Group>
                  <div className="text-end small mt-1">
                    <a href="/auth/forgot-password" id="forgot-password-link">Forgot password?</a>
                  </div>
                  <Button type="submit" className="mt-3" disabled={busy}>
                    {busy ? 'Signing in...' : 'Sign in'}
                  </Button>
                </Form>
              </Card.Body>
              <Card.Footer>
                Don&apos;t have an account?
                {' '}
                <a href="/auth/signup">Sign up</a>
              </Card.Footer>
            </Card>
          </Col>
        </Row>
      </Container>
    </main>
  );
};

export default SignIn;
