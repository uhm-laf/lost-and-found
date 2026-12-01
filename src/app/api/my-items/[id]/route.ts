import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function DELETE(
  _request: Request,
  context: RouteContext,
) {
  try {
    // make sure the user is signed in
    const session = await auth();
    const email = session?.user?.email;

    if (!email) {
      return NextResponse.json(
        { error: 'Please sign in to remove a post.' },
        { status: 401 },
      );
    }

    // check that the item id is valid
    const { id } = await context.params;
    const itemId = Number(id);

    if (
      !Number.isInteger(itemId) ||
      itemId <= 0 ||
      itemId > 2147483647
    ) {
      return NextResponse.json(
        { error: 'Invalid item ID.' },
        { status: 400 },
      );
    }

    // delete only if this user owns the post
    const result = await prisma.item.deleteMany({
      where: {
        id: itemId,
        owner: email,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { error: 'Post not found or you do not own it.' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      message: 'Post removed successfully.',
    });
  } catch (error) {
    console.error('Failed to remove dashboard post:', error);

    return NextResponse.json(
      { error: 'Could not remove the post.' },
      { status: 500 },
    );
  }
}