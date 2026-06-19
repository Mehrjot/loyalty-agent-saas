import { connectMysql, getPool } from '../config/mysql';

const sampleCustomers = [
  ['Aarav Sharma', 'aarav@example.com', 'Indore', 1500.0, 12, 'gold', 10],
  ['Diya Patel', 'diya@example.com', 'Mumbai', 250.0, 1, 'bronze', 5],
  ['Vivaan Mehta', 'vivaan@example.com', 'Delhi', 3200.0, 25, 'platinum', 3],
  ['Ananya Reddy', 'ananya@example.com', 'Hyderabad', 80.0, 0, 'bronze', 2],
  ['Kabir Singh', 'kabir@example.com', 'Pune', 600.0, 4, 'silver', 90],
  ['Ishaan Gupta', 'ishaan@example.com', 'Indore', 1200.0, 15, 'gold', 150],
  ['Saanvi Joshi', 'saanvi@example.com', 'Jaipur', 45.0, 1, 'bronze', 1],
  ['Arjun Nair', 'arjun@example.com', 'Kochi', 2100.0, 18, 'platinum', 70],
  ['Myra Verma', 'myra@example.com', 'Bhopal', 900.0, 8, 'silver', 200],
  ['Reyansh Rao', 'reyansh@example.com', 'Chennai', 1800.0, 11, 'gold', 110],
];

async function seed() {
  await connectMysql();
  const pool = getPool();

  await pool.query('DELETE FROM customers');
  for (const c of sampleCustomers) {
    await pool.query(
      `INSERT INTO customers
        (name, email, city, total_spend, orders_count, loyalty_tier, last_order_days_ago)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      c
    );
  }

  const [rows]: any = await pool.query('SELECT COUNT(*) AS c FROM customers');
  console.log(`[seed] inserted ${rows[0].c} customers`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('[seed] failed:', err.message);
  process.exit(1);
});
