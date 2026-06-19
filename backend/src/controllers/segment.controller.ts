import { Request, Response } from 'express';
import {
  getCustomersBySegment,
  getSegmentSizes,
  listSegments,
} from '../services/segmentation.service';

// GET /api/segments  -> list available segments + their sizes
export async function getSegments(_req: Request, res: Response) {
  try {
    const sizes = await getSegmentSizes();
    res.json({ segments: listSegments(), sizes });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
}

// GET /api/segments/:name/customers  -> customers in a segment (from MySQL)
export async function getSegmentCustomers(req: Request, res: Response) {
  try {
    const customers = await getCustomersBySegment(req.params.name);
    res.json({ segment: req.params.name, count: customers.length, customers });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
}
