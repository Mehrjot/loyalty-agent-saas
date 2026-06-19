import { Request, Response } from 'express';
import { Campaign } from '../models/Campaign';
import { generateCampaignPlan } from '../services/llm.service';

// POST /api/campaigns  -> turns a brand goal into a full campaign plan via LLM
export async function createCampaign(req: Request, res: Response) {
  try {
    const { brand, goal, channels } = req.body;
    if (!brand || !goal) {
      return res.status(400).json({ error: 'brand and goal are required' });
    }

    const plan = await generateCampaignPlan(brand, goal);
    const campaign = await Campaign.create({
      brand,
      goal,
      copy: plan.copy,
      recommendedSegments: plan.recommendedSegments,
      channels: channels && channels.length ? channels : plan.channels,
      status: 'draft',
    });

    res.status(201).json(campaign);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
}

// GET /api/campaigns
export async function listCampaigns(_req: Request, res: Response) {
  const campaigns = await Campaign.find().sort({ createdAt: -1 });
  res.json(campaigns);
}

// GET /api/campaigns/:id
export async function getCampaign(req: Request, res: Response) {
  const campaign = await Campaign.findById(req.params.id);
  if (!campaign) return res.status(404).json({ error: 'campaign not found' });
  res.json(campaign);
}

// PATCH /api/campaigns/:id/status  -> track campaign status
export async function updateCampaignStatus(req: Request, res: Response) {
  const { status } = req.body;
  const allowed = ['draft', 'active', 'paused', 'completed'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: `status must be one of ${allowed.join(', ')}` });
  }
  const campaign = await Campaign.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  );
  if (!campaign) return res.status(404).json({ error: 'campaign not found' });
  res.json(campaign);
}
