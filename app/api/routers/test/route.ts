import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { createMikrotikAPI } from '@/lib/mikrotik';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { host, username, password } = body;

    if (!host || !username || !password) {
      return NextResponse.json(
        { error: 'Host, username, and password are required' },
        { status: 400 }
      );
    }

    const mikrotikAPI = createMikrotikAPI({
      host,
      username,
      password,
      useHttps: false,
    });

    const isConnected = await mikrotikAPI.testConnection();

    if (isConnected) {
      // Try to get system resources for additional info
      const resources = await mikrotikAPI.getSystemResources();
      return NextResponse.json({
        success: true,
        message: 'Connection successful',
        routerInfo: resources,
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          message: 'Failed to connect to MikroTik router. Please check your credentials and ensure the router is accessible.',
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Router connection test failed:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Connection test failed. Please verify your router settings.',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
