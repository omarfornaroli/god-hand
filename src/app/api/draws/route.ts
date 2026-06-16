
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Debt from '@/models/Debt';
import User from '@/models/User';
import Draw from '@/models/Draw';
import { getToken } from 'next-auth/jwt';
import { sendEmail } from '@/lib/email';

export async function POST(req: NextRequest) {
  const token = await getToken({ req });

  // Proteger la ruta para que solo los administradores puedan acceder
  if (!token || token.role !== 'admin') {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  await dbConnect();

  try {
    // 1. Encontrar todas las deudas no pagadas
    const unpaidDebts = await Debt.find({ isPaid: false }).populate('user');

    if (unpaidDebts.length === 0) {
      return NextResponse.json({ message: 'No hay deudas para sortear' }, { status: 400 });
    }

    // 2. Seleccionar un ganador al azar
    const winnerDebt = unpaidDebts[Math.floor(Math.random() * unpaidDebts.length)];

    // 3. Marcar la deuda como pagada
    winnerDebt.isPaid = true;
    await winnerDebt.save();

    // 4. Crear un registro del sorteo
    const newDraw = new Draw({
      winner: winnerDebt.user._id,
      debt: winnerDebt._id,
    });
    await newDraw.save();

    // 5. Enviar correo electrónico al ganador
    await sendEmail({
      to: winnerDebt.user.email,
      subject: '¡Ganaste el sorteo!',
      html: `<h1>¡Felicidades, ${winnerDebt.user.name}!</h1><p>Has ganado el sorteo y tu deuda de $${winnerDebt.amount} ha sido condonada.</p>`,
    });

    // 6. Devolver el ganador
    return NextResponse.json({ user: winnerDebt.user });

  } catch (error) {
    console.error('Error during draw:', error);
    return NextResponse.json({ message: 'Error interno del servidor' }, { status: 500 });
  }
}
