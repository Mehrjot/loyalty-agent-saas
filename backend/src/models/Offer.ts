import { Schema, model, Document, Types } from 'mongoose';

export interface IOffer extends Document {
  campaignId: Types.ObjectId;
  segment: string;
  title: string;
  description: string;
  discountPercent: number;
  validDays: number;
  createdAt: Date;
}

const offerSchema = new Schema<IOffer>(
  {
    campaignId: { type: Schema.Types.ObjectId, ref: 'Campaign', required: true },
    segment: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    discountPercent: { type: Number, default: 0 },
    validDays: { type: Number, default: 14 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Offer = model<IOffer>('Offer', offerSchema);
