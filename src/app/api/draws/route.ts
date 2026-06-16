
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { isAdmin } from '@/lib/auth';
import Draw from '@/models/Draw';
import Donation from '@/models/Donation';
import Debt from '@/models/Debt';

// GET para obtener todos los sorteos
export async function GET() {
  await dbConnect();
  try {
    const draws = await Draw.find({}).sort({ createdAt: -1 });
    return NextResponse.json(draws);
  } catch (error) {
    return NextResponse.json({ message: 'Error al obtener los sorteos' }, { status: 500 });
  }
}

// POST para crear un nuevo sorteo
export async function POST(req: NextRequest) {
  if (!(await isAdmin(req))) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();

  try {
    const { amount, drawDate } = await req.json();

    if (!amount || !drawDate) {
      return NextResponse.json({ message: 'El monto y la fecha son requeridos' }, { status: 400 });
    }

    // Calcular el pozo acumulado
    const donationAggregation = await Donation.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const totalDonationAmount = donationAggregation[0]?.total || 0;

    const debtAggregation = await Debt.aggregate([
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);
    const totalDebtAmount = debtAggregation[0]?.total || 0;
    
    const accumulatedPool = totalDonationAmount - totalDebtAmount;

    // Validar que el monto a sortear no supere el pozo
    if (amount > accumulatedPool) {
      return NextResponse.json(
        { message: `El monto a sortear (S/${amount}) no puede ser mayor que el pozo acumulado (S/${accumulatedPool}).` },
        { status: 400 }
      );
    }

    const newDraw = new Draw({ amount, drawDate });
    await newDraw.save();

    return NextResponse.json(newDraw, { status: 201 });

  } catch (error) {
    return NextResponse.json({ message: 'Error al crear el sorteo' }, { status: 500 });
  }
}
