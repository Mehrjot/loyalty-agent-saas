import { Request, Response } from 'express';
import { getPool } from '../config/mysql';

const NUMERIC = new Set(['total_spend', 'orders_count', 'last_order_days_ago']);

/**
 * POST /api/customers/import
 * Accepts CSV text in the JSON body: { csv: "name,email,city,...\n..." }
 * Parses, validates, and bulk-inserts into MySQL. Returns a per-row report.
 * Additive endpoint — does not change any existing behavior.
 */
export async function importCustomers(req: Request, res: Response) {
  try {
    const { csv } = req.body;
    if (!csv || typeof csv !== 'string') {
      return res.status(400).json({ error: 'csv field is required and must be a string' });
    }

    const lines = csv
      .trim()
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length < 2) {
      return res
        .status(400)
        .json({ error: 'csv must have a header row plus at least one data row' });
    }

    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const required = ['name', 'email', 'city'];
    const missing = required.filter((h) => !headers.includes(h));
    if (missing.length) {
      return res
        .status(400)
        .json({ error: `csv header is missing required column(s): ${missing.join(', ')}` });
    }

    // Build typed row objects from the CSV.
    const rows: Record<string, string | number>[] = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map((v) => v.trim());
      const row: Record<string, string | number> = {};
      headers.forEach((header, idx) => {
        const raw = values[idx] ?? '';
        row[header] = NUMERIC.has(header) ? (raw ? parseFloat(raw) || 0 : 0) : raw;
      });
      rows.push(row);
    }

    const pool = getPool();
    let inserted = 0;
    const errors: { row: number; error: string }[] = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      try {
        const name = String(row.name ?? '').trim();
        const email = String(row.email ?? '').trim();
        const city = String(row.city ?? '').trim();
        if (!name || !email || !city) {
          throw new Error('missing required fields (name, email, city)');
        }

        await pool.query(
          `INSERT INTO customers
            (name, email, city, total_spend, orders_count, loyalty_tier, last_order_days_ago)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            name,
            email,
            city,
            Number(row.total_spend ?? 0),
            Number(row.orders_count ?? 0),
            String(row.loyalty_tier ?? 'bronze') || 'bronze',
            Number(row.last_order_days_ago ?? 0),
          ]
        );
        inserted++;
      } catch (err) {
        errors.push({ row: i + 2, error: (err as Error).message }); // +2: header + 1-index
      }
    }

    res.status(201).json({
      message: `Imported ${inserted} of ${rows.length} customers`,
      inserted,
      total: rows.length,
      errors: errors.length ? errors : undefined,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
}
