import { Router } from 'express';
import {
  createCampaign,
  listCampaigns,
  getCampaign,
  updateCampaignStatus,
} from '../controllers/campaign.controller';
import {
  getSegments,
  getSegmentCustomers,
} from '../controllers/segment.controller';
import { recommendOffers, listOffers } from '../controllers/offer.controller';
import {
  recordEngagement,
  getAnalytics,
} from '../controllers/engagement.controller';
import { listCustomers } from '../controllers/customer.controller';
import { getOverview } from '../controllers/overview.controller';
import { importCustomers } from '../controllers/import.controller';

const router = Router();

// Dashboard aggregate + customers (additive)
router.get('/overview', getOverview);
router.get('/customers', listCustomers);
router.post('/customers/import', importCustomers);

// Campaigns
router.post('/campaigns', createCampaign);
router.get('/campaigns', listCampaigns);
router.get('/campaigns/:id', getCampaign);
router.patch('/campaigns/:id/status', updateCampaignStatus);

// Segmentation
router.get('/segments', getSegments);
router.get('/segments/:name/customers', getSegmentCustomers);

// Offers
router.post('/campaigns/:id/offers/recommend', recommendOffers);
router.get('/campaigns/:id/offers', listOffers);

// Engagement & analytics
router.post('/campaigns/:id/engagement', recordEngagement);
router.get('/campaigns/:id/analytics', getAnalytics);

export default router;
