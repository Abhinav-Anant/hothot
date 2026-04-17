import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';
import { createMikrotikAPI } from '@/lib/mikrotik';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse?.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get code statistics
    const [totalCodes, usedCodes, unusedCodes, expiredCodes, revokedCodes] =
      await Promise.all([
        prisma?.hotspotCode?.count(),
        prisma?.hotspotCode?.count({ where: { status: 'used' } }),
        prisma?.hotspotCode?.count({ where: { status: 'unused' } }),
        prisma?.hotspotCode?.count({ where: { status: 'expired' } }),
        prisma?.hotspotCode?.count({ where: { status: 'revoked' } }),
      ]);

    // Get session statistics
    const [totalSessions, activeSessions, disconnectedSessions] =
      await Promise.all([
        prisma?.hotspotSession?.count(),
        prisma?.hotspotSession?.count({ where: { status: 'active' } }),
        prisma?.hotspotSession?.count({ where: { status: 'disconnected' } }),
      ]);

    // Get recent activity
    const recentActivity = await prisma?.activityLog?.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    // Get router count and status from database
    const totalRouters = await prisma?.router?.count();
    const activeRouters = await prisma?.router?.count({ where: { isActive: true } });

    // Quick connectivity check on all active routers (with short timeout)
    const dbRouters = await prisma?.router?.findMany({ where: { isActive: true } });
    const routerStatuses: { name: string; status: string }[] = [];

    for (const router of dbRouters ?? []) {
      try {
        const api = createMikrotikAPI({
          host: router.host,
          username: router.username,
          password: router.password,
        });
        // Use Promise.race with a 10-second timeout for status check
        const connected = await Promise.race([
          api.testConnection().then(result => {
            console.log(`[Dashboard] Router "${router.name}" (${router.host}) testConnection result:`, result);
            return result;
          }).catch(err => {
            console.error(`[Dashboard] Router "${router.name}" (${router.host}) testConnection error:`, err?.message || err);
            return false;
          }),
          new Promise<boolean>((resolve) => setTimeout(() => {
            console.warn(`[Dashboard] Router "${router.name}" (${router.host}) connection timed out after 10s`);
            resolve(false);
          }, 10000)),
        ]);
        routerStatuses.push({ name: router.name, status: connected ? 'online' : 'offline' });
      } catch (routerError: any) {
        console.error(`[Dashboard] Router "${router.name}" (${router.host}) outer error:`, routerError?.message || routerError);
        routerStatuses.push({ name: router.name, status: 'error' });
      }
    }

    const onlineRouters = routerStatuses.filter(r => r.status === 'online').length;

    // Get codes by status for chart
    const codesByStatus = [
      { name: 'Unused', value: unusedCodes ?? 0 },
      { name: 'Used', value: usedCodes ?? 0 },
      { name: 'Expired', value: expiredCodes ?? 0 },
      { name: 'Revoked', value: revokedCodes ?? 0 },
    ];

    return NextResponse?.json({
      codes: {
        total: totalCodes ?? 0,
        used: usedCodes ?? 0,
        unused: unusedCodes ?? 0,
        expired: expiredCodes ?? 0,
        revoked: revokedCodes ?? 0,
        byStatus: codesByStatus,
      },
      sessions: {
        total: totalSessions ?? 0,
        active: activeSessions ?? 0,
        disconnected: disconnectedSessions ?? 0,
      },
      router: {
        status: onlineRouters > 0 ? 'online' : (totalRouters > 0 ? 'offline' : 'no_routers'),
        total: totalRouters ?? 0,
        active: activeRouters ?? 0,
        online: onlineRouters,
        statuses: routerStatuses,
        resources: null,
      },
      recentActivity: recentActivity ?? [],
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return NextResponse?.json(
      { error: 'Failed to fetch dashboard statistics' },
      { status: 500 }
    );
  }
}
