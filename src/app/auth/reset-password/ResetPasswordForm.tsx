'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Button, Card, Col, Container, Form, Row } from 'react-bootstrap';
import { resetPassword } from '@/lib/passwordReset';

/** New password form, set up like Sign Up: the email is filled in, you pick a password twice. */
const ResetPasswordForm = ({ token, email }: { token: string; email: string }) => {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password.length < 6 || password.length > 40) {
      setError('Password must be 6 to 40 characters.');
      return;
    }
    if (password !== confirm) {
      setError('The two passwords don\'t match.');
      return;
    }
    setSaving(true);
    setError('');
    const result = await resetPassword(token, password);
    if (result.ok) {
      router.push('/auth/signin?reset=1');
      return;
    }
    setError(result.error ?? 'Something went wrong. Please try again.');
    setSaving(false);
  };

  return (
    <main>
      <Container className="py-4">
        <Row className="justify-content-center">
          <Col xs={12} md={7} lg={5}>
            <h1 className="text-center">Reset Password</h1>
            <Card>
              <Card.Body>
                <Form onSubmit={onSubmit}>
                  {error && <Alert variant="danger" id="new-password-error">{error}</Alert>}
                  <Form.Group className="mb-3" controlId="resetAccount">
                    <Form.Label>Email</Form.Label>
                    <Form.Control type="email" value={email} readOnly plaintext className="fw-semibold" />
                  </Form.Group>
                  <Form.Group className="mb-3" controlId="newPassword">
                    <Form.Label>New Password</Form.Label>
                    <Form.Control
                      type="password"
                      required
                      autoComplete="new-password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                    />
                    <Form.Text>6 to 40 characters.</Form.Text>
                  </Form.Group>
                  <Form.Group className="mb-3" controlId="confirmNewPassword">
                    <Form.Label>Confirm New Password</Form.Label>
                    <Form.Control
                      type="password"
                      required
                      autoComplete="new-password"
                      value={confirm}
                      onChange={(event) => setConfirm(event.target.value)}
                    />
                  </Form.Group>
                  <Button type="submit" id="new-password-submit" disabled={saving}>
                    {saving ? 'Saving...' : 'Save new password'}
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </main>
  );
};

export default ResetPasswordForm;
