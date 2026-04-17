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
    const status = searchParams?.get('status');
    const search = searchParams?.get('search');
    const limit = parseInt(searchParams?.get('limit') ?? '100', 10);
    const offset = parseInt(searchParams?.get('offset') ?? '0', 10);

    const where: any = {};

    if (status && status !== 'all') {
      where.status = status;
    }

    if (search) {
      where.code = {
        contains: search?.toUpperCase(),
      };
    }

    const [codes, total] = await Promise.all([
      prisma?.hotspotCode?.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
        include: {
          router: {
            select: {
              id: true,
              name: true,
              location: true,
            },
          },
        },
      }),
      prisma?.hotspotCode?.count({ where }),
    ]);

    return NextResponse?.json({
      codes: codes ?? [],
      total: total ?? 0,
      limit,
      offset,
    });
  } catch (error) {
    console.error('List codes error:', error);
    return NextResponse?.json(
      { error: 'Failed to fetch codes' },
      { status: 500 }
    );
  }
}
