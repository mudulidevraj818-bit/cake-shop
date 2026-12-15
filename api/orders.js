import { sql } from '@vercel/postgres';

const menu = {
  strawberry: { name: 'Strawberry Daydream', price: 38 },
  chocolate: { name: 'Midnight Chocolate', price: 42 },
  lemon: { name: 'Sunday Lemon', price: 36 },
};
const json = (res, status, data) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(data)); };
const init = () => sql`CREATE TABLE IF NOT EXISTS cake_orders (id BIGSERIAL PRIMARY KEY, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, cake TEXT NOT NULL, size TEXT NOT NULL, date DATE NOT NULL, message TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'new')`;

export default async function handler(req, res) {
  if (req.method === 'POST') {
    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      const item = menu[body.cake];
      const name = String(body.name || '').trim().slice(0, 120);
      const email = String(body.email || '').trim().slice(0, 254);
      const phone = String(body.phone || '').trim().slice(0, 40);
      const size = String(body.size || '').trim();
      const date = String(body.date || '');
      const message = String(body.message || '').trim().slice(0, 1200);
      if (!name || !/^\S+@\S+\.\S+$/.test(email) || !phone || !item || !['6 inch (serves 6–8)','8 inch (serves 10–12)','10 inch (serves 16–20)'].includes(size) || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < new Date(Date.now() + 172800000).toISOString().slice(0,10)) return json(res, 400, { error: 'Please check the required order details. Cakes need at least 48 hours notice.' });
      await init();
      const result = await sql`INSERT INTO cake_orders (name,email,phone,cake,size,date,message) VALUES (${name},${email},${phone},${item.name},${size},${date},${message}) RETURNING id, created_at`;
      return json(res, 201, { ok: true, order: result.rows[0] });
    } catch (error) { console.error('Order submission failed', error); return json(res, 500, { error: 'We could not save your order right now. Please try again or email us.' }); }
  }
  if (req.method === 'GET') {
    const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!process.env.ADMIN_TOKEN || token.length < 24 || token !== process.env.ADMIN_TOKEN) return json(res, 401, { error: 'Owner access required.' });
    try { await init(); const result = await sql`SELECT id,created_at,name,email,phone,cake,size,to_char(date,'YYYY-MM-DD') AS date,message,status FROM cake_orders ORDER BY created_at DESC LIMIT 200`; return json(res, 200, { orders: result.rows }); }
    catch (error) { console.error('Order list failed', error); return json(res, 500, { error: 'Could not load orders.' }); }
  }
  res.setHeader('Allow', 'GET, POST'); return json(res, 405, { error: 'Method not allowed.' });
}
