import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { createMikrotikAPI } from '@/lib/mikrotik';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse?.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get all active routers from database
    const routers = await prisma?.router?.findMany({ where: { isActive: true } });
    const allSessions: any[] = [];

    for (const router of routers ?? []) {
      try {
        const mikrotik = createMikrotikAPI({
          host: router.host,
          username: router.username,
          password: router.password,
        });

        const activeSessions = await Promise.race([
          mikrotik.getActiveSessions(),
          new Promise<any[]>((resolve) => setTimeout(() => resolve([]), 5000)),
        ]);

        for (const activeSession of activeSessions ?? []) {
          const username = activeSession?.user;

          await prisma?.hotspotSession?.updateMany({
            where: {
              username,
              routerId: router.id,
              status: 'active',
            },
            data: {
              mikrotikId: activeSession?.['.id'],
              ipAddress: activeSession?.address,
              macAddress: activeSession?.['mac-address'],
              bytesIn: BigInt(parseInt(activeSession?.['bytes-in'] ?? '0', 10)),
              bytesOut: BigInt(parseInt(activeSession?.['bytes-out'] ?? '0', 10)),
              sessionTime: parseInt(activeSession?.uptime ?? '0', 10),
              updatedAt: new Date(),
            },
          });

          allSessions.push({
            ...activeSession,
            bytesIn: activeSession?.['bytes-in'] ?? '0',
            bytesOut: activeSession?.['bytes-out'] ?? '0',
            router: {
              id: router.id,
              name: router.name,
              location: router.location,
            },
          });
        }
      } catch (routerError) {
        console.error(`MikroTik error for router ${router.name}:`, routerError);
        // Continue to next router even if one fails
      }
    }

    return NextResponse?.json({
      sessions: allSessions,
    });
  } catch (error) {
    console.error('Active sessions error:', error);
    return NextResponse?.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
