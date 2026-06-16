
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Debt from '@/models/Debt';
import User from '@/models/User';
import Winner from '@/models/Winner';
import Raffle from '@/models/Draw';
import { isAdmin } from '@/lib/auth';
import { sendEmail } from '@/lib/email';

export async function POST(req: NextRequest) {
  const adminCheck = await isAdmin(req);
  if (!adminCheck) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  await dbConnect();

  try {
    const { raffleId } = await req.json();

    if (!raffleId) {
      return NextResponse.json({ message: 'El ID del sorteo es requerido' }, { status: 400 });
    }

    const raffle = await Raffle.findById(raffleId);

    if (!raffle) {
      return NextResponse.json({ message: 'Sorteo no encontrado' }, { status: 404 });
    }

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

    // 4. Crear un registro del ganador
    const newWinner = new Winner({
      user: winnerDebt.user._id,
      raffle: raffleId,
    });
    await newWinner.save();

    // 5. Enviar correo electrónico al ganador
    await sendEmail({
      to: winnerDebt.user.email,
      subject: '¡Ganaste el sorteo!',
      html: `<h1>¡Felicidades, ${winnerDebt.user.name}!</h1><p>Has ganado el ${raffle.title} y tu deuda de $${winnerDebt.amount} ha sido condonada.</p>`,
    });

    // 6. Devolver el ganador
    return NextResponse.json({ user: winnerDebt.user });

  } catch (error) {
    console.error('Error during winner selection:', error);
    return NextResponse.json({ message: 'Error interno del servidor' }, { status: 500 });
  }
}
