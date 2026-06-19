import { Request, Response } from 'express';
import { Campaign } from '../models/Campaign';
import { Offer } from '../models/Offer';
import { EngagementEvent } from '../models/EngagementEvent';
import { getSegmentSizes, getCustomerCount } from '../services/segmentation.service';

type EventType = 'sent' | 'opened' | 'clicked' | 'redeemed';
type CampaignStatus = 'draft' | 'active' | 'paused' | 'completed';

// GET /api/overview  -> a single aggregate payload for the Executive Dashboard.
// Additive endpoint: composes existing data sources (Mongo + MySQL) so the
// frontend makes one call instead of five. Nothing existing is changed.
export async function getOverview(_req: Request, res: Response) {
  try {
    const [
      customers,
      segmentSizes,
      campaigns,
      offers,
      statusAgg,
      funnelAgg,
      recentCampaigns,
    ] = await Promise.all([
      getCustomerCount(),
      getSegmentSizes(),
      Campaign.countDocuments(),
      Offer.countDocuments(),
      Campaign.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      EngagementEvent.aggregate([
        { $group: { _id: '$eventType', count: { $sum: 1 } } },
      ]),
      Campaign.find().sort({ createdAt: -1 }).limit(5),
    ]);

    const campaignsByStatus: Record<CampaignStatus, number> = {
      draft: 0,
      active: 0,
      paused: 0,
      completed: 0,
    };
    statusAgg.forEach((s: any) => {
      if (s._id in campaignsByStatus) campaignsByStatus[s._id as CampaignStatus] = s.count;
    });

    const funnel: Record<EventType, number> = {
      sent: 0,
      opened: 0,
      clicked: 0,
      redeemed: 0,
    };
    funnelAgg.forEach((f: any) => {
      if (f._id in funnel) funnel[f._id as EventType] = f.count;
    });

    res.json({
      totals: {
        customers,
        campaigns,
        offers,
        activeCampaigns: campaignsByStatus.active,
      },
      segmentSizes,
      campaignsByStatus,
      funnel,
      recentCampaigns,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
}
