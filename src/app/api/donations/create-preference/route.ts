
import { NextRequest, NextResponse } from 'next/server';
import mercadopago from 'mercadopago';

mercadopago.configure({
  access_token: process.env.MP_ACCESS_TOKEN!,
});

export async function POST(req: NextRequest) {
  try {
    const { amount } = await req.json();

    if (!amount) {
      return NextResponse.json({ message: 'Falta el monto' }, { status: 400 });
    }

    const preference = {
      items: [
        {
          title: 'Donación a la plataforma',
          quantity: 1,
          currency_id: 'ARS',
          unit_price: amount,
        },
      ],
      back_urls: {
        success: `${process.env.NEXT_PUBLIC_URL}/donation/success`,
        failure: `${process.env.NEXT_PUBLIC_URL}/donation/failure`,
        pending: `${process.env.NEXT_PUBLIC_URL}/donation/pending`,
      },
      auto_return: 'approved',
      notification_url: `${process.env.NEXT_PUBLIC_URL}/api/donations`,
    };

    const response = await mercadopago.preferences.create(preference);

    return NextResponse.json({ preferenceId: response.body.id });

  } catch (error) {
    console.error('Error creating preference:', error);
    return NextResponse.json({ message: 'Error interno del servidor' }, { status: 500 });
  }
}
