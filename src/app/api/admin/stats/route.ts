
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Debt from '@/models/Debt';
import Donation from '@/models/Donation';
import User from '@/models/User';

export async function GET() {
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
