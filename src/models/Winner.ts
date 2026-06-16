
import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IWinner extends Document {
  user: Schema.Types.ObjectId;
  debts: Schema.Types.ObjectId[];
  totalPaid: number;
  drawDate: Date;
}

const WinnerSchema: Schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  debts: [{ type: Schema.Types.ObjectId, ref: 'Debt' }],
  totalPaid: { type: Number, required: true },
  drawDate: { type: Date, default: Date.now }
});

const Winner: Model<IWinner> = mongoose.models.Winner || mongoose.model<IWinner>('Winner', WinnerSchema);

export default Winner;
