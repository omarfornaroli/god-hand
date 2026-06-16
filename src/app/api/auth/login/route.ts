
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User'; // Modelo de Cliente
import bcrypt from 'bcryptjs';
import { encrypt } from '@/lib/session';

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ message: 'Credenciales incompletas' }, { status: 400 });
    }

    // 1. Buscar al usuario únicamente en la colección de Clientes (User)
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      return NextResponse.json({ message: 'Credenciales inválidas o cuenta no es de tipo cliente' }, { status: 401 });
    }

    // 2. Comparar la contraseña
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json({ message: 'Credenciales inválidas' }, { status: 401 });
    }
    
    // 3. Crear el token de sesión para el cliente
    const userData = { 
      id: user._id.toString(), 
      email: user.email,
      firstName: user.firstName,
      // Se añade 'type' para diferenciar sesiones de admin/cliente en el middleware o frontend
      type: 'client' 
    };

    const sessionToken = await encrypt(userData);

    // 4. Devolver respuesta exitosa
    return NextResponse.json({ 
      success: true, 
      token: sessionToken,
      user: userData
    }, { status: 200 });

  } catch (error: any) {
    return NextResponse.json({ message: 'Error interno del servidor' }, { status: 500 });
  }
}
