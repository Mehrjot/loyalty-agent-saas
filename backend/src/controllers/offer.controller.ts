import { Request, Response } from 'express';
import { Offer } from '../models/Offer';
import { Campaign } from '../models/Campaign';
import { generateOfferCopy } from '../services/llm.service';

// POST /api/campaigns/:id/offers/recommend
// Generates a personalized offer per recommended segment using the LLM.
export async function recommendOffers(req: Request, res: Response) {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ error: 'campaign not found' });

    const created = [];
    for (const segment of campaign.recommendedSegments) {
      const { title, description } = await generateOfferCopy(campaign.brand, segment);
      const discount = segment === 'dormant' ? 30 : segment === 'at_risk' ? 25 : 15;
      const offer = await Offer.create({
        campaignId: campaign._id,
        segment,
        title,
        description,
        discountPercent: discount,
        validDays: 14,
      });
      created.push(offer);
    }

    res.status(201).json({ campaignId: campaign._id, offers: created });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
}

// GET /api/campaigns/:id/offers
export async function listOffers(req: Request, res: Response) {
  const offers = await Offer.find({ campaignId: req.params.id });
  res.json(offers);
}
