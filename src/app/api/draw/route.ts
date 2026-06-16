
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Debt from '@/models/Debt';
import User from '@/models/User';
import Winner from '@/models/Winner';
import Settings from '@/models/Settings';
import { isAdmin } from '@/lib/auth';

export async function POST(req: NextRequest) {
  if (!await isAdmin(req)) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  await dbConnect();

  try {
    const [totalDonations, siteSettings] = await Promise.all([
        Debt.aggregate([
            { $group: { _id: null, total: { $sum: "$amount" } } }
        ]),
        Settings.findOne({})
    ]);

    const accumulatedFund = totalDonations.length > 0 ? totalDonations[0].total : 0;

    const qualifiedUsers = await User.find({
      hasDebts: true,
      'debts.amount': { $lte: accumulatedFund }
    }).populate('debts');

    if (qualifiedUsers.length === 0) {
        return NextResponse.json({ message: 'No hay participantes calificados para este sorteo' }, { status: 400 });
    }

    const winner = qualifiedUsers[Math.floor(Math.random() * qualifiedUsers.length)];

    const totalDebt = winner.debts.reduce((acc: any, debt: any) => acc + debt.amount, 0);

    const newWinner = new Winner({
        user: winner._id,
        debts: winner.debts.map((d: any) => d._id),
        totalPaid: totalDebt
    });

    await newWinner.save();

    // Marcar deudas como pagadas
    await Debt.updateMany({ _id: { $in: winner.debts.map((d: any) => d._id) } }, { isPaid: true });

    // Resetear el campo hasDebts para el ganador
    await User.findByIdAndUpdate(winner._id, { hasDebts: false });
    
    // Actualizar la fecha del proximo sorteo
    if (siteSettings) {
        // Lógica para la proxima fecha
        siteSettings.nextDrawDate = new Date(new Date().setDate(new Date().getDate() + 30)); // Ejemplo: proximo sorteo en 30 dias
        await siteSettings.save();
    }

    return NextResponse.json(newWinner, { status: 201 });
  } catch (error) {
    console.error('Error running draw:', error);
    return NextResponse.json({ message: 'Error interno del servidor' }, { status: 500 });
  }
}
