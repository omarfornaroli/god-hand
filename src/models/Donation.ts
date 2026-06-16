
import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IDonation extends Document {
  amount: number;
  donorName?: string;
  donorEmail?: string;
  mercadoPagoId: string;
  createdAt: Date;
}

const DonationSchema: Schema = new Schema({
  amount: { type: Number, required: true },
  donorName: { type: String },
  donorEmail: { type: String },
  mercadoPagoId: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Donation: Model<IDonation> = mongoose.models.Donation || mongoose.model<IDonation>('Donation', DonationSchema);

export default Donation;
