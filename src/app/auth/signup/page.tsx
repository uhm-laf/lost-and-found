'use client';

import { signIn } from 'next-auth/react'; // v5 compatible
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { Card, Col, Container, Button, Form, Row } from 'react-bootstrap';
import { useState } from 'react';
import { createUser } from '@/lib/dbActions';
import { isSchoolEmail } from '@/lib/schoolEmail';

type SignUpForm = {
  email: string;
  password: string;
  confirmPassword: string;
  // acceptTerms: boolean;
};

/** The sign up page. */
const SignUp = () => {
  const validationSchema = Yup.object().shape({
    email: Yup.string()
      .required('Email is required')
      .email('Email is invalid')
      .test('school-email', 'Please use your @hawaii.edu email', (value) => !!value && isSchoolEmail(value)),
    password: Yup.string()
      .required('Password is required')
      .min(6, 'Password must be at least 6 characters')
      .max(40, 'Password must not exceed 40 characters'),
    confirmPassword: Yup.string()
      .required('Confirm Password is required')
      .oneOf([Yup.ref('password'), ''], 'Confirm Password does not match'),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SignUpForm>({
    resolver: yupResolver(validationSchema),
  });

  const [signUpError, setSignUpError] = useState('');
  const [createdEmail, setCreatedEmail] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (data: SignUpForm) => {
    // console.log(JSON.stringify(data, null, 2));
    setBusy(true);
    setSignUpError('');
    const result = await createUser(data);
    if (result?.error) {
      setSignUpError(result.error);
      setBusy(false);
      return;
    }
    // show the confirmation for a moment, then sign in and go to the dashboard
    setCreatedEmail(data.email.trim());
    await new Promise((resolve) => { setTimeout(resolve, 1500); });
    await signIn('credentials', { callbackUrl: '/dashboard', email: data.email.trim(), password: data.password });
  };

  return (
    <main>
      <Container>
        <Row className="justify-content-center">
          <Col xs={12} md={7} lg={5}>
            <h1 className="text-center">Sign Up</h1>
            <Card>
              <Card.Body>
                <Form method="post" onSubmit={handleSubmit(onSubmit)}>
                  {signUpError && <div className="alert alert-danger" id="signup-error">{signUpError}</div>}
                  {createdEmail && (
                    <div className="alert alert-success" id="signup-success">
                      Account created for
                      {' '}
                      <b>{createdEmail}</b>
                      ! Signing you in...
                    </div>
                  )}
                  <Form.Group className="form-group">
                    <Form.Label>UH Email</Form.Label>
                    <input
                      type="text"
                      placeholder="you@hawaii.edu"
                      {...register('email')}
                      className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                    />
                    {errors.email && (
                      <div className="invalid-feedback d-block" id="signup-email-error">{errors.email.message}</div>
                    )}
                  </Form.Group>

                  <Form.Group className="form-group">
                    <Form.Label>Password</Form.Label>
                    <input
                      type="password"
                      {...register('password')}
                      className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                    />
                    {errors.password && <div className="invalid-feedback d-block">{errors.password.message}</div>}
                  </Form.Group>
                  <Form.Group className="form-group">
                    <Form.Label>Confirm Password</Form.Label>
                    <input
                      type="password"
                      {...register('confirmPassword')}
                      className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                    />
                    {errors.confirmPassword && (
                      <div className="invalid-feedback d-block">{errors.confirmPassword.message}</div>
                    )}
                  </Form.Group>
                  <Form.Group className="form-group py-3">
                    <Row>
                      <Col>
                        <Button type="submit" className="btn btn-primary" disabled={busy}>
                          {busy ? 'Creating account...' : 'Register'}
                        </Button>
                      </Col>
                      <Col>
                        <Button type="button" onClick={() => reset()} className="btn btn-warning float-right">
                          Reset
                        </Button>
                      </Col>
                    </Row>
                  </Form.Group>
                </Form>
              </Card.Body>
              <Card.Footer>
                Already have an account?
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

export default SignUp;
