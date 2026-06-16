
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Donation from '@/models/Donation';

export async function POST(req: NextRequest) {
  await dbConnect();

  try {
    const { amount, donorName, donorEmail, mercadoPagoId } = await req.json();

    if (!amount || !mercadoPagoId) {
      return NextResponse.json({ message: 'Faltan campos requeridos' }, { status: 400 });
    }

    const newDonation = new Donation({
      amount,
      donorName,
      donorEmail,
      mercadoPagoId
    });

    await newDonation.save();

    return NextResponse.json(newDonation, { status: 201 });
  } catch (error) {
    console.error('Error creating donation:', error);
    return NextResponse.json({ message: 'Error interno del servidor' }, { status: 500 });
  }
}
