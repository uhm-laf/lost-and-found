import { prisma } from '@/lib/prisma';

type RouteContext = {
  params: Promise<{ id: string }>;
};

/** Sends one uploaded item photo from the database, at /images/items/uploads/<id>. */
export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const photoId = Number(id);
  if (!Number.isInteger(photoId) || photoId <= 0 || photoId > 2147483647) {
    return new Response('Not found', { status: 404 });
  }

  const photo = await prisma.itemPhoto.findUnique({ where: { id: photoId } });
  if (!photo) return new Response('Not found', { status: 404 });

  return new Response(Buffer.from(photo.data), {
    headers: {
      'Content-Type': photo.mimeType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
