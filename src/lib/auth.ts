
import { getToken } from "next-auth/jwt";
import { NextRequest } from "next/server";
import User from "@/models/User";

export async function isAdmin(req: NextRequest) {
  const token = await getToken({ req });
  if (!token) {
    return false;
  }

  const user = await User.findById(token.sub);
  if (!user) {
    return false;
  }

  // Un administrador es un usuario que ha sido aprobado y su cuenta está activa.
  return user.status === 'active';
}
