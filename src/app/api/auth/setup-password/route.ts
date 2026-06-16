
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Admin from '@/models/Admin';

export async function POST(req: NextRequest) {
  try {
    const { token, password } = await req.json();

    if (!token || !password) {
      return NextResponse.json({ message: 'Token y contraseña son requeridos' }, { status: 400 });
    }

    if (password.length < 6) {
        return NextResponse.json({ message: 'La contraseña debe tener al menos 6 caracteres' }, { status: 400 });
    }

    await dbConnect();

    // 1. Buscar al admin con el token de configuración
    const admin = await Admin.findOne({ 
      setupToken: token, 
      status: 'pending_setup' 
    });

    if (!admin) {
      return NextResponse.json({ message: 'Token inválido o la cuenta no está pendiente de configuración' }, { status: 400 });
    }

    // 2. Establecer la contraseña y activar la cuenta
    admin.password = password; // La encriptación se maneja con el hook pre-save del modelo
    admin.status = 'active';
    admin.setupToken = undefined; // Token de un solo uso

    await admin.save();

    return NextResponse.json({ message: '¡Contraseña configurada exitosamente! Ahora puedes iniciar sesión.' });

  } catch (error: any) {
    return NextResponse.json({ message: 'Error interno del servidor', error: error.message }, { status: 500 });
  }
}
