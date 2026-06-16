
import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

// Interfaz para el documento de Usuario (Cliente)
export interface IUser extends Document {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  dni: string;
  phone: string;
  isVerified: boolean;
  hasDebts: boolean;
}

// Esquema de la base de datos para Usuarios (Clientes)
const UserSchema: Schema = new Schema({
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  password: { type: String, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  dni: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  isVerified: { type: Boolean, default: false }, // Para futura verificación de email
  hasDebts: { type: Boolean, default: false },
}, { timestamps: true });

// Hook para encriptar la contraseña antes de guardarla (sintaxis async/await moderna)
UserSchema.pre<IUser>('save', async function () {
  if (!this.isModified('password')) {
    return;
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  } catch (error: any) {
    throw new Error(error); // Lanzamos el error para que lo capture el controlador
  }
});

// Exportar el modelo
export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
