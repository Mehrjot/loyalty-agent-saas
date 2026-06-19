import { Schema, model, Document, Types } from 'mongoose';

export interface IEngagementEvent extends Document {
  campaignId: Types.ObjectId;
  customerId: number; // references MySQL customers.id
  eventType: 'sent' | 'opened' | 'clicked' | 'redeemed';
  channel: string;
  createdAt: Date;
}

const engagementSchema = new Schema<IEngagementEvent>(
  {
    campaignId: { type: Schema.Types.ObjectId, ref: 'Campaign', required: true },
    customerId: { type: Number, required: true },
    eventType: {
      type: String,
      enum: ['sent', 'opened', 'clicked', 'redeemed'],
      required: true,
    },
    channel: { type: String, default: 'email' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const EngagementEvent = model<IEngagementEvent>(
  'EngagementEvent',
  engagementSchema
);
