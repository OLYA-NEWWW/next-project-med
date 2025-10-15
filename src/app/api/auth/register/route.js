import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { email, password, name, role, phone, specialty, experience, address } = await req.json();

    if (!email || !password || !role) {
      return NextResponse.json(
        { error: 'Заполните обязательные поля' },
        { status: 400 }
      );
    }

    const existingUser = await db.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json(
        { error: 'Email уже используется' },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userData = {
      email,
      password: hashedPassword,
      name,
      role,
      phone: phone || null,
    };

    if (role === 'DOCTOR') {
      userData.doctor = {
        create: {
          specialty: specialty || "Терапевт",
          experience: parseInt(experience) || 0,
          education: ""
        }
      };
    } 
    else if (role === 'PATIENT') {
      userData.patient = {
        create: { address: address || "" }
      };
    }

    await db.user.create({ data: userData });

    return NextResponse.json(
      { message: 'Регистрация успешна' },
      { status: 201 }
    );

  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Ошибка сервера' },
      { status: 500 }
    );
  }
}