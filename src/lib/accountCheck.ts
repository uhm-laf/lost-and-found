'use server';

import { prisma } from './prisma';

/** True if an account uses this email. Used by Sign In to say "there is no account with that email". */
export async function accountExists(email: string): Promise<boolean> {
  const user = await prisma.user.findUnique({ where: { email: email.trim() }, select: { id: true } });
  return user !== null;
}
