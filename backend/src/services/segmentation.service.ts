import { getPool } from '../config/mysql';

export interface Customer {
  id: number;
  name: string;
  email: string;
  city: string;
  total_spend: number;
  orders_count: number;
  loyalty_tier: string;
  last_order_days_ago: number;
}

/**
 * Maps a named segment to a SQL WHERE clause and returns matching customers.
 */
const SEGMENT_RULES: Record<string, string> = {
  high_value: 'total_spend >= 1000',
  frequent_buyers: 'orders_count >= 10',
  new_customers: 'orders_count <= 1',
  at_risk: 'last_order_days_ago BETWEEN 60 AND 120',
  dormant: 'last_order_days_ago > 120',
};

export async function getCustomersBySegment(segment: string): Promise<Customer[]> {
  const where = SEGMENT_RULES[segment];
  if (!where) {
    throw new Error(
      `Unknown segment "${segment}". Valid: ${Object.keys(SEGMENT_RULES).join(', ')}`
    );
  }
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM customers WHERE ${where}`);
  return rows as Customer[];
}

export async function getSegmentSizes(): Promise<Record<string, number>> {
  const pool = getPool();
  const result: Record<string, number> = {};
  for (const [segment, where] of Object.entries(SEGMENT_RULES)) {
    const [rows]: any = await pool.query(
      `SELECT COUNT(*) AS c FROM customers WHERE ${where}`
    );
    result[segment] = rows[0].c;
  }
  return result;
}

export function listSegments(): string[] {
  return Object.keys(SEGMENT_RULES);
}

/** Returns every customer (used by the dashboard + audience builder). */
export async function getAllCustomers(): Promise<Customer[]> {
  const pool = getPool();
  const [rows] = await pool.query('SELECT * FROM customers ORDER BY total_spend DESC');
  return rows as Customer[];
}

/** Returns the total number of customers in the database. */
export async function getCustomerCount(): Promise<number> {
  const pool = getPool();
  const [rows]: any = await pool.query('SELECT COUNT(*) AS c FROM customers');
  return rows[0].c as number;
}
