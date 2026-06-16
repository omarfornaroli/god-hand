
import mongoose, { Schema, Document } from 'mongoose';

export interface IDraw extends Document {
  amount: number;
  drawDate: Date;
  isActive: boolean;
}

const DrawSchema: Schema = new Schema({
  amount: { type: Number, required: true },
  drawDate: { type: Date, required: true },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.models.Draw || mongoose.model<IDraw>('Draw', DrawSchema);
