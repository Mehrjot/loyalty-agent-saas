import { Schema, model, Document } from 'mongoose';

export interface ICampaign extends Document {
  brand: string;
  goal: string;
  copy: string;
  recommendedSegments: string[];
  channels: string[];
  status: 'draft' | 'active' | 'paused' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}

const campaignSchema = new Schema<ICampaign>(
  {
    brand: { type: String, required: true },
    goal: { type: String, required: true },
    copy: { type: String, default: '' },
    recommendedSegments: { type: [String], default: [] },
    channels: { type: [String], default: ['email'] },
    status: {
      type: String,
      enum: ['draft', 'active', 'paused', 'completed'],
      default: 'draft',
    },
  },
  { timestamps: true }
);

export const Campaign = model<ICampaign>('Campaign', campaignSchema);
