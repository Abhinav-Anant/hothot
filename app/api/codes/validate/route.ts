import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { createMikrotikAPI } from '@/lib/mikrotik';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request?.json();
    const { code } = body ?? {};

    if (!code) {
      return NextResponse?.json(
        { error: 'Code is required' },
        { status: 400 }
      );
    }

    // Find code in database with router information
    const hotspotCode = await prisma?.hotspotCode?.findUnique({
      where: { code: code?.toUpperCase() },
      include: {
        router: true,
      },
    });

    if (!hotspotCode) {
      return NextResponse?.json(
        { error: 'Invalid code' },
        { status: 404 }
      );
    }

    // Check if router is active
    if (!hotspotCode?.router?.isActive) {
      return NextResponse?.json(
        { error: 'This router is currently inactive. Please contact support.' },
        { status: 400 }
      );
    }

    // Check if code is already used
    if (hotspotCode?.status === 'used') {
      return NextResponse?.json(
        { error: 'This code has already been used' },
        { status: 400 }
      );
    }

    // Check if code is expired
    if (hotspotCode?.status === 'expired') {
      return NextResponse?.json(
        { error: 'This code has expired' },
        { status: 400 }
      );
    }

    // Check if code is revoked
    if (hotspotCode?.status === 'revoked') {
      return NextResponse?.json(
        { error: 'This code has been revoked' },
        { status: 400 }
      );
    }

    try {
      // Create MikroTik API instance with router configuration
      const mikrotik = createMikrotikAPI({
        host: hotspotCode.router.host,
        username: hotspotCode.router.username,
        password: hotspotCode.router.password,
        useHttps: false,
      });
      
      // Calculate expiry time
      const validityMinutes = hotspotCode?.validityPeriod ?? 0;
      const expiryTime = new Date(Date.now() + validityMinutes * 60 * 1000);

      // Create user with speed limits
      const speedLimit = `${hotspotCode?.uploadSpeed === 'unlimited' ? '' : hotspotCode?.uploadSpeed + 'M'}${hotspotCode?.uploadSpeed === 'unlimited' ? 'unlimited' : ''}/${hotspotCode?.downloadSpeed === 'unlimited' ? '' : hotspotCode?.downloadSpeed + 'M'}${hotspotCode?.downloadSpeed === 'unlimited' ? 'unlimited' : ''}`;
      
      await mikrotik?.createHotspotUser({
        name: code?.toUpperCase(),
        password: code?.toUpperCase(),
        'limit-uptime': `${validityMinutes}m`,
        comment: `LeoPrime - ${hotspotCode?.notes ?? ''}`,
      });

      // Update code status to used
      await prisma?.hotspotCode?.update({
        where: { id: hotspotCode?.id },
        data: {
          status: 'used',
          usedAt: new Date(),
          expiresAt: expiryTime,
        },
      });

      // Create session record
      await prisma?.hotspotSession?.create({
        data: {
          codeId: hotspotCode?.id,
          routerId: hotspotCode?.routerId,
          username: code?.toUpperCase(),
          status: 'active',
        },
      });

      return NextResponse?.json({
        success: true,
        message: 'Code validated successfully',
        code: hotspotCode?.code,
        validityPeriod: hotspotCode?.validityPeriod,
        downloadSpeed: hotspotCode?.downloadSpeed,
      });
    } catch (mikrotikError) {
      console.error('MikroTik error:', mikrotikError);
      // If MikroTik fails, still allow the code but log the error
      return NextResponse?.json(
        {
          error: 'Unable to connect to hotspot server. Please try again later.',
        },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('Code validation error:', error);
    return NextResponse?.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
