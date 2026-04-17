import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { createMikrotikAPI } from '@/lib/mikrotik';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse?.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request?.json();
    const { sessionId, username, routerId } = body ?? {};

    if (!sessionId && !username) {
      return NextResponse?.json(
        { error: 'Session ID or username is required' },
        { status: 400 }
      );
    }

    try {
      // Find the router to disconnect from
      let router = null;
      if (routerId) {
        router = await prisma?.router?.findUnique({ where: { id: routerId } });
      } else if (username) {
        // Find the session's router from the database
        const dbSession = await prisma?.hotspotSession?.findFirst({
          where: { username, status: 'active' },
          include: { router: true },
        });
        router = dbSession?.router;
      }

      if (router) {
        const mikrotik = createMikrotikAPI({
          host: router.host,
          username: router.username,
          password: router.password,
        });
        await mikrotik.disconnectSession(sessionId);
      }

      // Update database
      await prisma?.hotspotSession?.updateMany({
        where: {
          OR: [
            { mikrotikId: sessionId },
            { username: username ?? '' },
          ],
          status: 'active',
        },
        data: {
          status: 'disconnected',
          endTime: new Date(),
          disconnectReason: 'Manual disconnect by admin',
        },
      });

      // Log activity
      await prisma?.activityLog?.create({
        data: {
          action: 'SESSION_DISCONNECTED',
          description: `Disconnected session ${username ?? sessionId}`,
          performedBy: session?.user?.email ?? '',
        },
      });

      return NextResponse?.json({ success: true });
    } catch (mikrotikError) {
      console.error('MikroTik disconnect error:', mikrotikError);
      return NextResponse?.json(
        { error: 'Unable to disconnect session' },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('Disconnect session error:', error);
    return NextResponse?.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
