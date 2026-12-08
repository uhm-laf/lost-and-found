'use server';

import { hash } from 'bcrypt';
import { prisma } from './prisma';
import { isSchoolEmail } from './schoolEmail';

/**
 * Creates a new user in the database.
 * @param credentials, an object with the following properties: email, password.
 */
export async function createUser(credentials: { email: string; password: string }): Promise<{ error?: string }> {
  // console.log(`createUser data: ${JSON.stringify(credentials, null, 2)}`);
  // new accounts must use a UH school email (older test accounts like john@foo.com still sign in)
  if (!isSchoolEmail(credentials.email)) return { error: 'Please use your @hawaii.edu email.' };
  const existing = await prisma.user.findFirst({
    where: { email: { equals: credentials.email.trim(), mode: 'insensitive' } },
  });
  if (existing) return { error: 'An account with that email already exists. Try signing in or resetting your password.' };
  const password = await hash(credentials.password, 10);
  await prisma.user.create({
    data: {
      email: credentials.email.trim(),
      password,
    },
  });
  return {};
}

/**
 * Changes the password of an existing user in the database.
 * @param credentials, an object with the following properties: email, password.
 */
export async function changePassword(credentials: { email: string; password: string }) {
  // console.log(`changePassword data: ${JSON.stringify(credentials, null, 2)}`);
  const password = await hash(credentials.password, 10);
  await prisma.user.update({
    where: { email: credentials.email },
    data: {
      password,
    },
  });
}
