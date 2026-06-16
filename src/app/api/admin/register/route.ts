
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Admin from '@/models/Admin';
import crypto from 'crypto';
// import { sendAdminApprovalEmail } from '@/lib/email'; // Asumimos que esta función existe

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const { email, firstName } = await req.json();

    if (!email) {
      return NextResponse.json({ message: 'El email es requerido' }, { status: 400 });
    }

    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return NextResponse.json({ message: 'Este email ya está en uso por un administrador' }, { status: 409 });
    }

    // 1. Generar token de aprobación
    const approvalToken = crypto.randomBytes(32).toString('hex');

    const newAdmin = new Admin({
      email,
      firstName: firstName || 'Admin',
      status: 'pending_approval',
      approvalToken: approvalToken, // 2. Guardar el token
    });

    await newAdmin.save();

    // 3. Simular envío de email al superadministrador
    const superAdminEmail = process.env.SUPER_ADMIN_EMAIL || 'superadmin@example.com';
    const approvalLink = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/approve?token=${approvalToken}`;
    console.log(`--- EMAIL SIMULADO ---\nPara: ${superAdminEmail}\nAsunto: Nuevo Administrador para Aprobación\nCuerpo: Por favor, aprueba al nuevo administrador haciendo clic aquí: ${approvalLink}\n----------------------`);
    // await sendAdminApprovalEmail(superAdminEmail, approvalLink); // <-- En producción, usarías esto

    return NextResponse.json({ 
      success: true,
      message: 'Solicitud de cuenta de administrador enviada. Espera aprobación.',
    }, { status: 201 });

  } catch (error: any) {
    return NextResponse.json({ message: 'Error interno del servidor', error: error.message }, { status: 500 });
  }
}
