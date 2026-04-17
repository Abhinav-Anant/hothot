import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';
import { createMikrotikAPI } from '@/lib/mikrotik';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse?.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request?.json();
    const { codeId } = body ?? {};

    if (!codeId) {
      return NextResponse?.json(
        { error: 'Code ID is required' },
        { status: 400 }
      );
    }

    // Find code with router info
    const code = await prisma?.hotspotCode?.findUnique({
      where: { id: codeId },
      include: { router: true },
    });

    if (!code) {
      return NextResponse?.json(
        { error: 'Code not found' },
        { status: 404 }
      );
    }

    // Update code status
    await prisma?.hotspotCode?.update({
      where: { id: codeId },
      data: { status: 'revoked' },
    });

    // Try to remove from the specific router
    try {
      if (code.router) {
        const mikrotik = createMikrotikAPI({
          host: code.router.host,
          username: code.router.username,
          password: code.router.password,
        });
        const users = await mikrotik?.getHotspotUsers();
        const user = users?.find((u: any) => u?.name === code?.code);
        
        if (user?.['.id']) {
          await mikrotik?.removeHotspotUser(user?.['.id']);
        }
      }
    } catch (mikrotikError) {
      console.error('MikroTik removal error:', mikrotikError);
      // Continue even if MikroTik removal fails
    }

    // Log activity
    await prisma?.activityLog?.create({
      data: {
        action: 'CODE_REVOKED',
        description: `Revoked code ${code?.code}`,
        performedBy: session?.user?.email ?? '',
      },
    });

    return NextResponse?.json({ success: true });
  } catch (error) {
    console.error('Revoke code error:', error);
    return NextResponse?.json(
      { error: 'Failed to revoke code' },
      { status: 500 }
    );
  }
}
