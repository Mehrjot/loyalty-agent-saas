import { Request, Response } from 'express';
import { EngagementEvent } from '../models/EngagementEvent';
import { Campaign } from '../models/Campaign';

// POST /api/campaigns/:id/engagement  -> record an engagement event
export async function recordEngagement(req: Request, res: Response) {
  try {
    const { customerId, eventType, channel } = req.body;
    const allowed = ['sent', 'opened', 'clicked', 'redeemed'];
    if (!allowed.includes(eventType)) {
      return res.status(400).json({ error: `eventType must be one of ${allowed.join(', ')}` });
    }
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ error: 'campaign not found' });

    const event = await EngagementEvent.create({
      campaignId: campaign._id,
      customerId,
      eventType,
      channel: channel || 'email',
    });
    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
}

// GET /api/campaigns/:id/analytics  -> funnel + rates
export async function getAnalytics(req: Request, res: Response) {
  try {
    const campaignId = req.params.id;
    const counts = await EngagementEvent.aggregate([
      { $match: { campaignId: toObjectId(campaignId) } },
      { $group: { _id: '$eventType', count: { $sum: 1 } } },
    ]);

    const funnel: Record<string, number> = {
      sent: 0,
      opened: 0,
      clicked: 0,
      redeemed: 0,
    };
    counts.forEach((c: any) => (funnel[c._id] = c.count));

    const rate = (n: number, d: number) =>
      d === 0 ? 0 : Math.round((n / d) * 1000) / 10;

    res.json({
      campaignId,
      funnel,
      rates: {
        openRate: rate(funnel.opened, funnel.sent),
        clickRate: rate(funnel.clicked, funnel.opened),
        redeemRate: rate(funnel.redeemed, funnel.clicked),
      },
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
}

import mongoose from 'mongoose';
function toObjectId(id: string) {
  return new mongoose.Types.ObjectId(id);
}
