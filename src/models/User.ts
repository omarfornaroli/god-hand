
import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  dni: string;
  phone: string;
  role: 'admin' | 'client';
  status: 'pending_approval' | 'active';
  isVerified: boolean;
  hasDebts: boolean;
  // Campos legados que se mantendrán por si hay administradores existentes
  approvalToken?: string;
  setupToken?: string;
}

const UserSchema: Schema = new Schema({
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  password: { type: String, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  dni: { type: String, required: true },
  phone: { type: String, required: true },
  role: {
    type: String,
    enum: ['admin', 'client'],
    default: 'client'
  },
  status: {
    type: String,
    enum: ['pending_approval', 'active'],
    default: 'active' // Los nuevos usuarios (clientes) estarán activos por defecto
  },
  isVerified: { type: Boolean, default: false }, // Puede usarse para verificación de email en el futuro
  hasDebts: { type: Boolean, default: false },

  // Campos legados para administradores
  approvalToken: { type: String },
  setupToken: { type: String },
}, { timestamps: true });

// Hook para encriptar la contraseña antes de guardarla
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err: any) {
    next(err);
  }
});

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
