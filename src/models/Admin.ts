
import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

// Interfaz para el documento de Administrador
export interface IAdmin extends Document {
  email: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  status: 'pending_approval' | 'pending_setup' | 'active';
  approvalToken?: string;
  setupToken?: string;
  isVerified: boolean;
}

// Esquema de la base de datos para Administradores
const AdminSchema: Schema = new Schema({
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  password: { type: String },
  firstName: { type: String }, // Opcional para admins
  lastName: { type: String }, // Opcional para admins
  status: {
    type: String,
    enum: ['pending_approval', 'pending_setup', 'active'],
    default: 'pending_approval'
  },
  approvalToken: { type: String },
  setupToken: { type: String },
  isVerified: { type: Boolean, default: false }
}, { timestamps: true });

// Hook para encriptar la contraseña antes de guardarla
AdminSchema.pre('save', async function (next) {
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

// Exportar el modelo
export default mongoose.models.Admin || mongoose.model<IAdmin>('Admin', AdminSchema);
