import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// retrieve notifications for the signed-in user
export async function GET() {
  try {
    const session = await auth();
    const email = session?.user?.email;

    // only signed-in users can view notifications
    if (!email) {
      return NextResponse.json(
        { error: 'Please sign in to view notifications.' },
        { status: 401 },
      );
    }

    // get notifications belonging to this user
    const notifications = await prisma.notification.findMany({
      where: {
        recipient: email,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 100,
    });

    return NextResponse.json({ notifications });
  } catch (error) {
    console.error('Failed to load notifications:', error);

    return NextResponse.json(
      { error: 'Could not load notifications.' },
      { status: 500 },
    );
  }
}

// mark one or all notifications as read
export async function PATCH(request: Request) {
  try {
    const session = await auth();
    const email = session?.user?.email;

    // only signed-in users can update notifications
    if (!email) {
      return NextResponse.json(
        { error: 'Please sign in to update notifications.' },
        { status: 401 },
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid request body.' },
        { status: 400 },
      );
    }

    if (
      !body ||
      typeof body !== 'object' ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        { error: 'Invalid request body.' },
        { status: 400 },
      );
    }

    const input = body as {
      id?: unknown;
      all?: unknown;
    };

    // mark all notifications belonging to this user as read
    if (input.all === true) {
      await prisma.notification.updateMany({
        where: {
          recipient: email,
          read: false,
        },
        data: {
          read: true,
        },
      });

      return NextResponse.json({
        message: 'All notifications marked as read.',
      });
    }

    // validate the selected notification id
    const id = input.id;

    if (
      typeof id !== 'number' ||
      !Number.isInteger(id) ||
      id <= 0 ||
      id > 2147483647
    ) {
      return NextResponse.json(
        { error: 'Invalid notification ID.' },
        { status: 400 },
      );
    }

    // only update notifications belonging to this user
    const result = await prisma.notification.updateMany({
      where: {
        id,
        recipient: email,
      },
      data: {
        read: true,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { error: 'Notification not found.' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      message: 'Notification marked as read.',
    });
  } catch (error) {
    console.error('Failed to update notifications:', error);

    return NextResponse.json(
      { error: 'Could not update notifications.' },
      { status: 500 },
    );
  }
}