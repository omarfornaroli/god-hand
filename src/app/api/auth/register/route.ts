
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User'; // <-- Modelo exclusivo de Cliente

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const { email, password, firstName, lastName, dni, phone } = await req.json();

    if (!email || !password || !firstName || !lastName || !dni || !phone) {
      return NextResponse.json({ message: 'Todos los campos son requeridos' }, { status: 400 });
    }

    // Verificar si ya existe un cliente con ese email o DNI
    const existingUser = await User.findOne({ $or: [{ email }, { dni }] });
    if (existingUser) {
      return NextResponse.json({ message: 'El email o DNI ya está registrado' }, { status: 409 });
    }

    // Crear el nuevo cliente
    const newUser = new User({
      email,
      password,
      firstName,
      lastName,
      dni,
      phone
    });

    await newUser.save();

    return NextResponse.json({ 
      success: true,
      message: '¡Cuenta de cliente creada exitosamente!',
      userId: newUser._id
    }, { status: 201 });

  } catch (error: any) {
    console.log(error); // <-- AÑADIDO PARA DEBUGGING
    // Manejo de errores de duplicidad de Mongoose
    if (error.code === 11000) {
      return NextResponse.json({ message: 'El email o DNI ya está registrado' }, { status: 409 });
    }
    return NextResponse.json({ message: 'Error interno del servidor', error: error.message }, { status: 500 });
  }
}
