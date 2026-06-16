
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import bcrypt from 'bcryptjs';
import { encrypt } from '@/lib/session';

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const { email, password, isAdminLogin } = await req.json(); // Se añade flag para diferenciar el login

    if (!email || !password) {
      return NextResponse.json({ message: 'Credenciales incompletas' }, { status: 400 });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user || !user.password) {
      return NextResponse.json({ message: 'Credenciales inválidas' }, { status: 401 });
    }

    // Si es un intento de login de admin, pero el rol no es admin
    if (isAdminLogin && user.role !== 'admin') {
         return NextResponse.json({ message: 'Esta cuenta no tiene permisos de administrador' }, { status: 403 });
    }

    // Si es un intento de login de cliente, pero el rol no es cliente
    if (!isAdminLogin && user.role !== 'client') {
         return NextResponse.json({ message: 'Acceso solo para clientes. Dirígete al login de administrador.' }, { status: 403 });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json({ message: 'Credenciales inválidas' }, { status: 401 });
    }
    
    // Para administradores, se mantiene la lógica de estado de aprobación
    if (user.role === 'admin' && user.status !== 'active') {
      return NextResponse.json({ message: 'Tu cuenta de administrador aún no está activa' }, { status: 403 });
    }

    const userData = { 
      id: user._id.toString(), 
      email: user.email,
      firstName: user.firstName,
      role: user.role
    };

    const sessionToken = await encrypt(userData);

    return NextResponse.json({ 
      success: true, 
      token: sessionToken,
      user: userData
    }, { status: 200 });

  } catch (error: any) {
    return NextResponse.json({ message: 'Error interno del servidor' }, { status: 500 });
  }
}
