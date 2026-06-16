
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Admin from '@/models/Admin'; // <-- Modelo de Administrador
import bcrypt from 'bcryptjs';
import { encrypt } from '@/lib/session';

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ message: 'Credenciales incompletas' }, { status: 400 });
    }

    // 1. Buscar al usuario en la colección de Administradores (Admin)
    const admin = await Admin.findOne({ email: email.toLowerCase().trim() });

    if (!admin || !admin.password) {
      return NextResponse.json({ message: 'Credenciales inválidas o no eres un administrador' }, { status: 401 });
    }

    // 2. Verificar que la cuenta de admin esté activa
    if (admin.status !== 'active') {
      return NextResponse.json({ message: 'Tu cuenta de administrador no está activa. Contacta al soporte.' }, { status: 403 });
    }

    // 3. Comparar la contraseña
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return NextResponse.json({ message: 'Credenciales inválidas' }, { status: 401 });
    }
    
    // 4. Crear el token de sesión para el administrador
    const adminData = { 
      id: admin._id.toString(), 
      email: admin.email,
      firstName: admin.firstName || 'Admin',
      // Se añade 'type' para diferenciar sesiones en el frontend/middleware
      type: 'admin' 
    };

    const sessionToken = await encrypt(adminData);

    // 5. Devolver respuesta exitosa
    return NextResponse.json({ 
      success: true, 
      token: sessionToken,
      user: adminData
    }, { status: 200 });

  } catch (error: any) {
    return NextResponse.json({ message: 'Error interno del servidor' }, { status: 500 });
  }
}
