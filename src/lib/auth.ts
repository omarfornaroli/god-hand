
import { getToken } from "next-auth/jwt";
import { NextRequest } from "next/server";
import User from "@/models/User";

export async function isAdmin(req: NextRequest) {
  const token = await getToken({ req });
  if (!token) return false;

  const user = await User.findById(token.sub);
  if (!user || user.status !== 'active') return false; // Asumiendo que los admins tienen status 'active'

  // Aquí necesitarás una lógica real para determinar si el usuario es administrador.
  // Por ahora, asumiré que un admin tiene un email específico.
  return user.email === process.env.ADMIN_EMAIL;
}
