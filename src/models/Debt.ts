
import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IDebt extends Document {
  user: Schema.Types.ObjectId;
  description: string;
  amount: number;
  proof: string; // URL to the proof document/image
  isPaid: boolean;
  createdAt: Date;
}

const DebtSchema: Schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  description: { type: String, required: true },
  amount: { type: Number, required: true },
  proof: { type: String, required: true },
  isPaid: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const Debt: Model<IDebt> = mongoose.models.Debt || mongoose.model<IDebt>('Debt', DebtSchema);

export default Debt;
