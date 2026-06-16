
import mongoose, { Schema, Document, model, models } from 'mongoose';

export interface IWinner extends Document {
  user: mongoose.Schema.Types.ObjectId;
  raffle: mongoose.Schema.Types.ObjectId;
  winDate: Date;
}

const WinnerSchema: Schema = new Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  raffle: { type: mongoose.Schema.Types.ObjectId, ref: 'Raffle', required: true },
  winDate: { type: Date, default: Date.now },
});

export default models.Winner || model<IWinner>('Winner', WinnerSchema);
