
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// retrieve all lost and found items from postgresql
export async function GET() {
  try {
    const items = await prisma.item.findMany({
      orderBy: {
        postedAt: 'desc',
      },
    });

    return NextResponse.json({
      items: items.map((item) => ({
        id: item.id,
        title: item.title,
        type: item.type,
        category: item.category,
        location: item.location,
        postedAt: item.postedAt.toISOString(),
        description: item.description,
        status: item.status,
        photos: item.photos,
      })),
    });
  } catch (error) {
    console.error('error loading items:', error);

    return NextResponse.json(
      { error: 'Could not load items.' },
      { status: 500 },
    );
  }
}
