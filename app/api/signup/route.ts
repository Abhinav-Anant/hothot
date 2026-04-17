import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  try {
    const body = await request?.json();
    const { email, password, name, role } = body ?? {};

    if (!email || !password) {
      return NextResponse?.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await prisma?.user?.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse?.json(
        { error: 'User already exists' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt?.hash(password, 10);

    // Create user
    const user = await prisma?.user?.create({
      data: {
        email,
        password: hashedPassword,
        name: name ?? email,
        role: role ?? 'admin',
      },
    });

    // Return user without password
    const { password: _, ...userWithoutPassword } = user ?? {};

    return NextResponse?.json(
      { user: userWithoutPassword },
      { status: 201 }
    );
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse?.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
