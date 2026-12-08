'use server';

import { createHash, randomBytes } from 'crypto';
import { hash } from 'bcrypt';
import nodemailer from 'nodemailer';
import { prisma } from './prisma';
import { isSchoolEmail } from './schoolEmail';

const LINK_LIFETIME_MS = 60 * 60 * 1000; // reset links work for 1 hour
const RESEND_WAIT_MS = 60 * 1000; // at most one email per minute per account

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

/** The site's own address, for links in emails. Never taken from the request, so links can't be pointed elsewhere. */
function siteUrl() {
  if (process.env.AUTH_URL) return process.env.AUTH_URL.replace(/\/$/, '');
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return 'http://localhost:3000';
}

const emailIsSetUp = () => !!process.env.GMAIL_USER && !!process.env.GMAIL_APP_PASSWORD;

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function sendResetEmail(to: string, link: string) {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
  });
  await transporter.sendMail({
    from: `"UH Manoa Lost & Found" <${process.env.GMAIL_USER}>`,
    to,
    subject: 'Reset your UH Manoa Lost & Found password',
    text: `Someone asked to reset the password for ${to} on UH Manoa Lost & Found.\n\n`
      + `Reset it here (this link works for 1 hour, one time only):\n${link}\n\n`
      + 'If this wasn\'t you, you can ignore this email. Your password won\'t change.',
    html: `<p>Someone asked to reset the password for <b>${escapeHtml(to)}</b> on UH Manoa Lost &amp; Found.</p>`
      + `<p><a href="${link}" style="display:inline-block;padding:10px 18px;background:#1b4939;color:#fff;`
      + 'border-radius:999px;text-decoration:none;font-weight:bold">Reset my password</a></p>'
      + '<p>This link works for 1 hour, one time only.</p>'
      + '<p style="color:#666">If this wasn\'t you, you can ignore this email. Your password won\'t change.</p>',
  });
}

export type ResetRequestResult = { ok: true; message: string; testLink?: string } | { ok: false; error: string };

/**
 * Forgot password, step 1: email a one-time reset link.
 * Gives the same answer whether or not the account exists, so nobody can use it to look up who has an account.
 */
export async function requestPasswordReset(rawEmail: string): Promise<ResetRequestResult> {
  const email = rawEmail.trim().toLowerCase();
  if (!isSchoolEmail(email)) return { ok: false, error: 'Please enter your @hawaii.edu email.' };

  const sent: ResetRequestResult = {
    ok: true,
    message: `If ${email} has an account, we just sent it a link to reset the password. Check your inbox (and spam).`,
  };

  const user = await prisma.user.findFirst({ where: { email: { equals: email, mode: 'insensitive' } } });
  if (!user) return sent;

  const recent = await prisma.passwordResetToken.findFirst({
    where: { email: user.email, createdAt: { gt: new Date(Date.now() - RESEND_WAIT_MS) } },
  });
  if (recent) return sent;

  if (!emailIsSetUp() && process.env.VERCEL) {
    return { ok: false, error: 'Password reset emails aren\'t set up yet. Please contact a site admin.' };
  }

  // a new link replaces any older ones
  await prisma.passwordResetToken.deleteMany({ where: { email: user.email } });
  const token = randomBytes(32).toString('base64url');
  await prisma.passwordResetToken.create({
    data: { email: user.email, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + LINK_LIFETIME_MS) },
  });
  const link = `${siteUrl()}/auth/reset-password?token=${token}`;

  if (emailIsSetUp()) {
    try {
      await sendResetEmail(user.email, link);
    } catch (error) {
      console.error('Could not send the password reset email:', error);
      return { ok: false, error: 'We couldn\'t send the email right now. Please try again in a few minutes.' };
    }
    return sent;
  }

  // No email account set up (local computer or automated tests): print the link instead of emailing it.
  console.log(`[forgot password] Email isn't set up, so here is the reset link for ${user.email}: ${link}`);
  if (process.env.RESET_LINK_ON_PAGE === 'true' && !process.env.VERCEL) return { ...sent, testLink: link };
  return sent;
}

/** Forgot password, step 2: which account a reset link belongs to, or null if it's wrong, used, or expired. */
export async function checkResetToken(token: string): Promise<string | null> {
  if (!token) return null;
  const saved = await prisma.passwordResetToken.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!saved || saved.expiresAt < new Date()) return null;
  return saved.email;
}

/** Forgot password, step 3: set the new password and use up the link. */
export async function resetPassword(token: string, password: string): Promise<{ ok: boolean; error?: string }> {
  if (password.length < 6 || password.length > 40) {
    return { ok: false, error: 'Password must be 6 to 40 characters.' };
  }
  const email = await checkResetToken(token);
  if (!email) return { ok: false, error: 'This reset link has expired or was already used. Please ask for a new one.' };
  await prisma.user.update({ where: { email }, data: { password: await hash(password, 10) } });
  await prisma.passwordResetToken.deleteMany({ where: { email } });
  return { ok: true };
}
