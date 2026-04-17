import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';
import { isValidNetworkId } from '@/lib/network';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, host, username, password, location, isActive, networkId } = body;

    if (!name || !host || !username || !password) {
      return NextResponse.json(
        { error: 'Name, host, username, and password are required' },
        { status: 400 }
      );
    }

    // Validate network ID format if provided
    if (networkId && !isValidNetworkId(networkId)) {
      return NextResponse.json(
        { error: 'Invalid Network ID format. Must be 16 hexadecimal characters.' },
        { status: 400 }
      );
    }

    // Check if router name already exists
    const existingRouter = await prisma.router.findUnique({
      where: { name },
    });

    if (existingRouter) {
      return NextResponse.json(
        { error: 'Router name already exists' },
        { status: 400 }
      );
    }

    const router = await prisma.router.create({
      data: {
        name,
        host,
        username,
        password,
        location: location || null,
        isActive: isActive !== undefined ? isActive : true,
        networkId: networkId || null,
      },
    });

    // Log the activity
    await prisma.activityLog.create({
      data: {
        action: 'ROUTER_CREATED',
        description: `Router "${name}" created${networkId ? ` with network ${networkId}` : ''}`,
        performedBy: session.user?.email || 'admin',
        metadata: JSON.stringify({ routerId: router.id, host, networkId }),
      },
    });

    return NextResponse.json({ router });
  } catch (error) {
    console.error('Failed to create router:', error);
    return NextResponse.json(
      { error: 'Failed to create router' },
      { status: 500 }
    );
  }
}
