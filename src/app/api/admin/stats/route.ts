
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Debt from '@/models/Debt';
import Donation from '@/models/Donation';
import User from '@/models/User';
import { getToken } from 'next-auth/jwt';

export async function GET(req: NextRequest) {
  const token = await getToken({ req });

  // Proteger la ruta para que solo los administradores puedan acceder
  if (!token || token.role !== 'admin') {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  await dbConnect();

  try {
    const totalDebts = await Debt.countDocuments();
    const debtAggregation = await Debt.aggregate([
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const totalDebtAmount = debtAggregation[0]?.total || 0;

    const totalDonations = await Donation.countDocuments({ status: 'approved' });
    const donationAggregation = await Donation.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const totalDonationAmount = donationAggregation[0]?.total || 0;

    const usersWithDebts = await User.countDocuments({ hasDebts: true });

    return NextResponse.json({
      totalDebts,
      totalDebtAmount,
      totalDonations,
      totalDonationAmount,
      usersWithDebts,
    });

  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json({ message: 'Error interno del servidor' }, { status: 500 });
  }
}
