
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Admin from '@/models/Admin';
import crypto from 'crypto';
// import { sendSetupPasswordEmail } from '@/lib/email'; // Asumimos que esta función existe

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get('token');

  if (!token) {
    return NextResponse.json({ message: 'Token no proporcionado' }, { status: 400 });
  }

  try {
    await dbConnect();

    // 1. Buscar al admin con el token de aprobación
    const admin = await Admin.findOne({ 
      approvalToken: token,
      status: 'pending_approval'
    });

    if (!admin) {
      return NextResponse.json({ message: 'Token inválido o la cuenta ya ha sido aprobada' }, { status: 400 });
    }

    // 2. Actualizar estado y generar token para configurar contraseña
    const setupToken = crypto.randomBytes(32).toString('hex');
    admin.status = 'pending_setup';
    admin.setupToken = setupToken;
    admin.approvalToken = undefined; // El token de aprobación ya no es necesario

    await admin.save();

    // 3. Simular envío de email al nuevo admin
    const setupLink = `${process.env.NEXT_PUBLIC_APP_URL}/admin/setup-password?token=${setupToken}`;
    console.log(`--- EMAIL SIMULADO ---\nPara: ${admin.email}\nAsunto: Complete la configuración de su cuenta de Administrador\nCuerpo: Por favor, configure su contraseña haciendo clic aquí: ${setupLink}\n----------------------`);
    // await sendSetupPasswordEmail(admin.email, setupLink); // <-- En producción, usarías esto

    return NextResponse.json({ message: 'Administrador aprobado exitosamente. Se ha enviado un correo para configurar la contraseña.' });

  } catch (error: any) {
    return NextResponse.json({ message: 'Error interno del servidor', error: error.message }, { status: 500 });
  }
}
