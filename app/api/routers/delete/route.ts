import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Router ID is required' },
        { status: 400 }
      );
    }

    // Check if router has any associated codes or sessions
    const codesCount = await prisma.hotspotCode.count({
      where: { routerId: id },
    });

    if (codesCount > 0) {
      return NextResponse.json(
        { error: `Cannot delete router with ${codesCount} associated codes. Please delete or reassign the codes first.` },
        { status: 400 }
      );
    }

    // Get router before deleting
    const routerToDelete = await prisma.router.findUnique({
      where: { id },
    });

    if (!routerToDelete) {
      return NextResponse.json(
        { error: 'Router not found' },
        { status: 404 }
      );
    }

    const router = await prisma.router.delete({
      where: { id },
    });

    // Log the activity
    await prisma.activityLog.create({
      data: {
        action: 'ROUTER_DELETED',
        description: `Router "${router.name}" deleted`,
        performedBy: session.user?.email || 'admin',
        metadata: JSON.stringify({ routerId: router.id, networkId: routerToDelete.networkId }),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete router:', error);
    return NextResponse.json(
      { error: 'Failed to delete router' },
      { status: 500 }
    );
  }
}
