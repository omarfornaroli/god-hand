
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Debt from '@/models/Debt';
import User from '@/models/User';
import { getToken } from 'next-auth/jwt';

export async function POST(req: NextRequest) {
  const token = await getToken({ req });
  if (!token) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  await dbConnect();

  try {
    const { description, amount, proof } = await req.json();

    if (!description || !amount || !proof) {
      return NextResponse.json({ message: 'Faltan campos requeridos' }, { status: 400 });
    }

    const newDebt = new Debt({
      user: token.sub,
      description,
      amount,
      proof
    });

    await newDebt.save();

    // Marcar que el usuario tiene deudas
    await User.findByIdAndUpdate(token.sub, { hasDebts: true });

    return NextResponse.json(newDebt, { status: 201 });
  } catch (error) {
    console.error('Error creating debt:', error);
    return NextResponse.json({ message: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const token = await getToken({ req });
  if (!token) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  await dbConnect();

  try {
    const debts = await Debt.find({ user: token.sub }).sort({ createdAt: -1 });
    return NextResponse.json(debts);
  } catch (error) {
    console.error('Error fetching debts:', error);
    return NextResponse.json({ message: 'Error interno del servidor' }, { status: 500 });
  }
}
