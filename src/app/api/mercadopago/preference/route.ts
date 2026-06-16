
import { MercadoPagoConfig, Preference } from 'mercadopago';
import { NextRequest, NextResponse } from 'next/server';
import { decrypt } from '@/lib/session';
import dbConnect from '@/lib/db';
import Raffle from '@/models/Raffle';
import User from '@/models/User'; // <-- Modelo de Cliente
import Admin from '@/models/Admin'; // <-- Modelo de Administrador

const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN || '' });

export async function POST(req: NextRequest) {
  try {
    // 1. Autenticación y obtención de sesión de usuario
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ message: 'No autorizado: Token no proporcionado' }, { status: 401 });
    }
    const token = authHeader.substring(7);
    
    const session = await decrypt(token);
    if (!session || !session.id || !session.type) { // Validar que la sesión y el tipo existan
      return NextResponse.json({ message: 'No autorizado: Sesión inválida' }, { status: 401 });
    }

    // 2. Obtención de datos de la solicitud
    const { raffleId, quantity, sellerCode } = await req.json();

    if (!raffleId || !quantity) {
      return NextResponse.json({ message: 'Datos incompletos' }, { status: 400 });
    }
    if (!process.env.MP_ACCESS_TOKEN || !process.env.NEXT_PUBLIC_APP_URL) {
      return NextResponse.json({ message: 'Configuración de servidor incompleta para pagos' }, { status: 500 });
    }

    await dbConnect();

    // 3. Búsqueda del comprador (Admin o Cliente)
    let buyer;
    if (session.type === 'admin') {
      buyer = await Admin.findById(session.id);
    } else {
      buyer = await User.findById(session.id);
    }

    if (!buyer) {
      return NextResponse.json({ message: 'Comprador no encontrado' }, { status: 404 });
    }

    const raffle = await Raffle.findById(raffleId);
    if (!raffle) {
      return NextResponse.json({ message: 'Sorteo no encontrado' }, { status: 404 });
    }

    // 4. Creación de la preferencia de pago
    const totalPrice = raffle.ticketPrice * quantity;
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL;
    
    const preference = new Preference(client);
    const result = await preference.create({
      body: {
        items: [
          {
            id: raffleId,
            title: `${raffle.name} - ${quantity} chance(s)`,
            quantity: 1,
            unit_price: Number(totalPrice),
            currency_id: 'ARS',
          },
        ],
        payer: {
          name: buyer.firstName,
          surname: buyer.lastName || '', // Admins pueden no tener apellido
          email: buyer.email,
          // Los siguientes campos son más importantes para clientes
          phone: { area_code: '', number: (buyer as any).phone || '' },
          identification: { type: 'DNI', number: (buyer as any).dni || '' },
        },
        back_urls: {
          success: `${baseUrl}/raffles/${raffleId}?status=success`,
          failure: `${baseUrl}/raffles/${raffleId}?status=failure`,
          pending: `${baseUrl}/raffles/${raffleId}?status=pending`,
        },
        auto_return: 'approved',
        notification_url: `${baseUrl}/api/mercadopago/webhook`,
        metadata: {
          // Guardamos el tipo de comprador para el webhook
          buyer_id: buyer._id.toString(),
          buyer_type: session.type, 
          raffle_id: raffleId,
          quantity: quantity,
          seller_code: sellerCode || null,
        }
      },
    });

    if (!result.init_point) {
      throw new Error('No se pudo obtener el init_point de Mercado Pago');
    }

    return NextResponse.json({ init_point: result.init_point });
  } catch (error: any) {
    console.error('Error al crear la preferencia de MP:', error);
    return NextResponse.json({ 
      message: 'Error al crear la preferencia de pago', 
      error: error.message || 'Error desconocido',
    }, { status: 500 });
  }
}
