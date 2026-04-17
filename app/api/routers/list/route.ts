import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const routers = await prisma.router.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        host: true,
        username: true,
        isActive: true,
        location: true,
        networkId: true,
        createdAt: true,
        updatedAt: true,
        // Don't send password to client
        password: false,
      },
    });

    return NextResponse.json({ routers });
  } catch (error) {
    console.error('Failed to fetch routers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch routers' },
      { status: 500 }
    );
  }
}
