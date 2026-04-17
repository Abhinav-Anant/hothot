import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';
import { generateUniqueCodes } from '@/lib/code-generator';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse?.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request?.json();
    const { count, downloadSpeed, uploadSpeed, validityPeriod, notes, routerId } = body ?? {};

    if (!count || !downloadSpeed || !validityPeriod || !routerId) {
      return NextResponse?.json(
        { error: 'Missing required fields (count, downloadSpeed, validityPeriod, routerId)' },
        { status: 400 }
      );
    }

    // Verify router exists
    const router = await prisma?.router?.findUnique({
      where: { id: routerId },
    });

    if (!router) {
      return NextResponse?.json(
        { error: 'Router not found' },
        { status: 404 }
      );
    }

    // Get existing codes to ensure uniqueness
    const existingCodes = await prisma?.hotspotCode?.findMany({
      select: { code: true },
    });

    const existingCodeStrings = existingCodes?.map((c) => c?.code) ?? [];

    // Generate unique codes
    const newCodes = await generateUniqueCodes(
      parseInt(count?.toString() ?? '1', 10),
      existingCodeStrings
    );

    // Create codes in database
    const createdCodes = await Promise.all(
      newCodes?.map((code) =>
        prisma?.hotspotCode?.create({
          data: {
            code,
            routerId,
            downloadSpeed: downloadSpeed?.toString() ?? '',
            uploadSpeed: uploadSpeed?.toString() ?? 'unlimited',
            validityPeriod: parseInt(validityPeriod?.toString() ?? '0', 10),
            generatedBy: session?.user?.email ?? '',
            notes: notes ?? '',
            status: 'unused',
          },
        })
      ) ?? []
    );

    // Log activity
    await prisma?.activityLog?.create({
      data: {
        action: 'CODES_GENERATED',
        description: `Generated ${count} codes for ${router.name}`,
        performedBy: session?.user?.email ?? '',
        metadata: JSON.stringify({
          count,
          downloadSpeed,
          uploadSpeed,
          validityPeriod,
          routerId,
          routerName: router.name,
        }),
      },
    });

    return NextResponse?.json({
      success: true,
      codes: createdCodes,
      count: createdCodes?.length,
    });
  } catch (error) {
    console.error('Code generation error:', error);
    return NextResponse?.json(
      { error: 'Failed to generate codes' },
      { status: 500 }
    );
  }
}
