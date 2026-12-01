import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // get the currently signed-in user
    const session = await auth();
    const email = session?.user?.email;

    if (!email) {
      return NextResponse.json(
        { error: 'Please sign in to view your posts.' },
        { status: 401 },
      );
    }

    // only retrieve posts owned by this user
    const items = await prisma.item.findMany({
      where: {
        owner: email,
      },
      orderBy: {
        postedAt: 'desc',
      },
      select: {
        id: true,
        title: true,
        type: true,
        location: true,
        postedAt: true,
        status: true,
        photos: true,
      },
    });

    return NextResponse.json({ items });
  } catch (error) {
    console.error('Failed to load dashboard posts:', error);

    return NextResponse.json(
      { error: 'Could not load your posts.' },
      { status: 500 },
    );
  }
}