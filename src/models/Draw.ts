
import mongoose, { Schema, Document, model, models } from 'mongoose';

export interface IDraw extends Document {
  winner: mongoose.Schema.Types.ObjectId;
  debt: mongoose.Schema.Types.ObjectId;
  drawDate: Date;
}

const DrawSchema: Schema = new Schema({
  winner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  debt: { type: mongoose.Schema.Types.ObjectId, ref: 'Debt', required: true },
  drawDate: { type: Date, default: Date.now },
});

export default models.Draw || model<IDraw>('Draw', DrawSchema);
