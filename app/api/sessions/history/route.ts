import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse?.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request?.url ?? '');
    const limit = parseInt(searchParams?.get('limit') ?? '50', 10);
    const offset = parseInt(searchParams?.get('offset') ?? '0', 10);

    const [sessions, total] = await Promise.all([
      prisma?.hotspotSession?.findMany({
        orderBy: { startTime: 'desc' },
        take: limit,
        skip: offset,
        include: {
          code: true,
          router: {
            select: {
              id: true,
              name: true,
              location: true,
            },
          },
        },
      }),
      prisma?.hotspotSession?.count(),
    ]);

    // Convert BigInt to string for JSON serialization
    const serializedSessions = sessions?.map((s) => ({
      ...s,
      bytesIn: s?.bytesIn?.toString() ?? '0',
      bytesOut: s?.bytesOut?.toString() ?? '0',
    }));

    return NextResponse?.json({
      sessions: serializedSessions ?? [],
      total: total ?? 0,
      limit,
      offset,
    });
  } catch (error) {
    console.error('Session history error:', error);
    return NextResponse?.json(
      { error: 'Failed to fetch session history' },
      { status: 500 }
    );
  }
}
