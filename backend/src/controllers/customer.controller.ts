import { Request, Response } from 'express';
import { getAllCustomers } from '../services/segmentation.service';

// GET /api/customers  -> all customers + total count.
// Additive endpoint: powers the dashboard "total customers" KPI and the
// client-side audience builder. Does not modify any existing behavior.
export async function listCustomers(_req: Request, res: Response) {
  try {
    const customers = await getAllCustomers();
    res.json({ count: customers.length, customers });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
}
