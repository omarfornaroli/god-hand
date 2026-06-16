
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const { firstName, lastName, dni, phone, email, password } = await req.json();

    // 1. Validación de campos
    if (!firstName || !lastName || !dni || !phone || !email || !password) {
      return NextResponse.json({ message: 'Todos los campos son obligatorios' }, { status: 400 });
    }

    // 2. Verificar si el usuario ya existe (por email o DNI)
    const existingUser = await User.findOne({ $or: [{ email: email.toLowerCase() }, { dni }] });
    if (existingUser) {
      return NextResponse.json({ message: 'El email o DNI ya se encuentra registrado' }, { status: 409 });
    }

    // 3. Crear el nuevo usuario (la contraseña se encriptará gracias al hook del modelo)
    const newUser = new User({
      firstName,
      lastName,
      dni,
      phone,
      email: email.toLowerCase(),
      password,
      role: 'client', // Rol definido explícitamente
      status: 'active'   // Estado activo por defecto para clientes
    });

    await newUser.save();

    // 4. Devolver respuesta exitosa
    return NextResponse.json({ 
      success: true,
      message: '¡Cuenta creada con éxito! Ahora puedes iniciar sesión.' 
    }, { status: 201 });

  } catch (error: any) {
    // Manejo de errores de validación de Mongoose u otros
    if (error.name === 'ValidationError') {
      return NextResponse.json({ message: 'Error de validación', details: error.errors }, { status: 400 });
    }
    console.error('Error en el registro:', error);
    return NextResponse.json({ message: 'Error interno del servidor' }, { status: 500 });
  }
}
