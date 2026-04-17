import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';
import { isValidNetworkId } from '@/lib/network';

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id, name, host, username, password, location, isActive, networkId } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Router ID is required' },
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

    // Check if router exists
    const existingRouter = await prisma.router.findUnique({
      where: { id },
    });

    if (!existingRouter) {
      return NextResponse.json(
        { error: 'Router not found' },
        { status: 404 }
      );
    }

    // If name is being changed, check if new name already exists
    if (name && name !== existingRouter.name) {
      const nameExists = await prisma.router.findUnique({
        where: { name },
      });
      if (nameExists) {
        return NextResponse.json(
          { error: 'Router name already exists' },
          { status: 400 }
        );
      }
    }

    // Build update data
    const updateData: any = {};
    if (name) updateData.name = name;
    if (host) updateData.host = host;
    if (username) updateData.username = username;
    if (password) updateData.password = password;
    if (location !== undefined) updateData.location = location || null;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (networkId !== undefined) updateData.networkId = networkId || null;

    const router = await prisma.router.update({
      where: { id },
      data: updateData,
    });

    // Log the activity
    await prisma.activityLog.create({
      data: {
        action: 'ROUTER_UPDATED',
        description: `Router "${router.name}" updated`,
        performedBy: session.user?.email || 'admin',
        metadata: JSON.stringify({ routerId: router.id, networkId: router.networkId }),
      },
    });

    return NextResponse.json({ router });
  } catch (error) {
    console.error('Failed to update router:', error);
    return NextResponse.json(
      { error: 'Failed to update router' },
      { status: 500 }
    );
  }
}
