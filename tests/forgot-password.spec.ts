import { test, expect } from '@playwright/test';

test.slow();
test('forgot password: email link lets you set a new password', async ({ page }) => {
  const email = `reset-test-${Date.now()}@hawaii.edu`;

  // make an account to reset
  await page.goto('http://localhost:3000/auth/signup');
  await page.waitForLoadState('networkidle');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill('oldpass1');
  await page.locator('input[name="confirmPassword"]').fill('oldpass1');
  await page.getByRole('button', { name: 'Register' }).click();
  await expect(page.locator('#signup-success')).toContainText('Account created');
  await expect(page).toHaveURL(/dashboard/, { timeout: 15000 });
  await page.context().clearCookies();

  // Sign In -> Forgot password?
  await page.goto('http://localhost:3000/auth/signin');
  await page.locator('#forgot-password-link').click();
  await expect(page.getByRole('heading', { name: 'Forgot Password' })).toBeVisible();
  await page.waitForLoadState('networkidle'); // let the page finish loading before using the form

  // only UH emails
  await page.locator('#resetEmail').fill('someone@gmail.com');
  await page.locator('#reset-submit').click();
  await expect(page.locator('#reset-error')).toContainText('@hawaii.edu');

  await page.locator('#resetEmail').fill(email);
  await page.locator('#reset-submit').click();
  await expect(page.locator('#reset-sent')).toBeVisible();

  // in tests there's no real email, so the page shows the link the email would have
  const link = await page.locator('#reset-test-link').getAttribute('href');
  if (!link) throw new Error('No reset link was shown.');
  await page.goto(link);
  await expect(page.getByRole('heading', { name: 'Reset Password' })).toBeVisible();
  await page.waitForLoadState('networkidle');
  await page.locator('#newPassword').fill('newpass1');
  await page.locator('#confirmNewPassword').fill('different');
  await page.locator('#new-password-submit').click();
  await expect(page.locator('#new-password-error')).toContainText("don't match");
  await page.locator('#confirmNewPassword').fill('newpass1');
  await page.locator('#new-password-submit').click();

  // back on Sign In with a "password changed" note; the new password works
  await expect(page.locator('#reset-done')).toBeVisible({ timeout: 10000 });
  await page.waitForLoadState('networkidle');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill('newpass1');
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/dashboard/, { timeout: 15000 });

  // the link only works once
  await page.goto(link);
  await expect(page.locator('#reset-link-invalid')).toBeVisible();
});

test('sign up only accepts @hawaii.edu emails', async ({ page }) => {
  await page.goto('http://localhost:3000/auth/signup');
  await page.waitForLoadState('networkidle');
  // on a slow machine the first click can land before the page is ready, so fill and click again until the message shows
  await expect(async () => {
    await page.locator('input[name="email"]').fill('someone@gmail.com');
    await page.locator('input[name="password"]').fill('password1');
    await page.locator('input[name="confirmPassword"]').fill('password1');
    await page.getByRole('button', { name: 'Register' }).click();
    await expect(page.locator('#signup-email-error')).toHaveText('Please use your @hawaii.edu email', { timeout: 2000 });
  }).toPass({ timeout: 20000 });
  await expect(page).toHaveURL(/signup/);
});

test('sign in says what went wrong', async ({ page }) => {
  await page.goto('http://localhost:3000/auth/signin');
  await page.waitForLoadState('networkidle');
  const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });

  // no account
  await page.locator('input[name="email"]').fill('nobody-here@hawaii.edu');
  await page.locator('input[name="password"]').fill('whatever1');
  await signInButton.click();
  await expect(page.locator('#signin-error')).toHaveText('There is no account with that email.');

  // wrong password
  await page.locator('input[name="email"]').fill('john@foo.com');
  await page.locator('input[name="password"]').fill('not-the-password');
  await signInButton.click();
  await expect(page.locator('#signin-error')).toContainText('Wrong password');

  // right password goes to the dashboard
  await page.locator('input[name="password"]').fill('changeme');
  await signInButton.click();
  await expect(page).toHaveURL(/dashboard/, { timeout: 15000 });
});
