
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// get saved items for the signed-in user
export async function GET() {
  try {
    const session = await auth();
    const email = session?.user?.email;

    if (!email) {
      return NextResponse.json(
        { error: 'Please sign in to view saved items.' },
        { status: 401 },
      );
    }

    const savedItems = await prisma.savedItem.findMany({
      where: { userEmail: email },
      include: { item: true },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      items: savedItems.map((saved) => ({
        id: saved.item.id,
        title: saved.item.title,
        type: saved.item.type,
        category: saved.item.category,
        location: saved.item.location,
        postedAt: saved.item.postedAt.toISOString(),
        status: saved.item.status,
        photos: saved.item.photos,
      })),
    });
  } catch (error) {
    console.error('error loading saved items:', error);

    return NextResponse.json(
      { error: 'Could not load saved items.' },
      { status: 500 },
    );
  }
}

// save an item
export async function POST(request: Request) {
  try {
    const session = await auth();
    const email = session?.user?.email;

    if (!email) {
      return NextResponse.json(
        { error: 'Please sign in to save items.' },
        { status: 401 },
      );
    }

    const { itemId } = await request.json();

    if (!Number.isInteger(itemId) || itemId <= 0) {
      return NextResponse.json(
        { error: 'Invalid item ID.' },
        { status: 400 },
      );
    }

    const item = await prisma.item.findUnique({
      where: { id: itemId },
    });

    if (!item) {
      return NextResponse.json(
        { error: 'Item not found.' },
        { status: 404 },
      );
    }

    // prevent duplicate bookmarks
    await prisma.savedItem.upsert({
      where: {
        userEmail_itemId: {
          userEmail: email,
          itemId,
        },
      },
      update: {},
      create: {
        userEmail: email,
        itemId,
      },
    });

    return NextResponse.json({
      success: true,
      saved: true,
    });
  } catch (error) {
    console.error('error saving item:', error);

    return NextResponse.json(
      { error: 'Could not save item.' },
      { status: 500 },
    );
  }
}

// remove a saved item without deleting the original listing
export async function DELETE(request: Request) {
  try {
    const session = await auth();
    const email = session?.user?.email;

    if (!email) {
      return NextResponse.json(
        { error: 'Please sign in to remove saved items.' },
        { status: 401 },
      );
    }

    const { itemId } = await request.json();

    if (!Number.isInteger(itemId) || itemId <= 0) {
      return NextResponse.json(
        { error: 'Invalid item ID.' },
        { status: 400 },
      );
    }

    // delete only the current user's bookmark
    await prisma.savedItem.deleteMany({
      where: {
        userEmail: email,
        itemId,
      },
    });

    return NextResponse.json({
      success: true,
      saved: false,
    });
  } catch (error) {
    console.error('error removing saved item:', error);

    return NextResponse.json(
      { error: 'Could not remove saved item.' },
      { status: 500 },
    );
  }
}
