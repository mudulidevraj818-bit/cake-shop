import { sql } from '@vercel/postgres';
import { CAKES, SIZES, OCCASIONS, DESIGNS } from '../menu.js';

const menu = new Map(CAKES.map((cake) => [cake.id, cake]));
const json = (res, status, data) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
};

async function init() {
  await sql`CREATE TABLE IF NOT EXISTS cake_orders (
    id BIGSERIAL PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    cake TEXT NOT NULL,
    size TEXT NOT NULL,
    date DATE NOT NULL,
    message TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'new'
  )`;
  // Safe, additive migrations: existing orders remain in place.
  await sql`ALTER TABLE cake_orders ADD COLUMN IF NOT EXISTS items JSONB NOT NULL DEFAULT '[]'::jsonb`;
  await sql`ALTER TABLE cake_orders ADD COLUMN IF NOT EXISTS customization JSONB NOT NULL DEFAULT '{}'::jsonb`;
}

function parseBasket(body) {
  let requested = body.items;
  // Accept submissions from an older open page as well as the new basket.
  if (!Array.isArray(requested) && body.cake && body.size) {
    requested = [{ cakeId: body.cake, size: body.size, quantity: 1 }];
  }
  if (!Array.isArray(requested) || requested.length < 1 || requested.length > 12) return null;

  const items = [];
  let totalQuantity = 0;
  for (const entry of requested) {
    const cake = menu.get(String(entry?.cakeId || ''));
    const size = String(entry?.size || '');
    const quantity = Number(entry?.quantity);
    if (!cake || !SIZES.includes(size) || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) return null;
    totalQuantity += quantity;
    if (totalQuantity > 20) return null;
    items.push({ cakeId: cake.id, cakeName: cake.name, size, quantity });
  }
  return items;
}

function cleanCustomization(value, totalQuantity) {
  const input = value && typeof value === 'object' ? value : {};
  const occasion = String(input.occasion || '').trim();
  const design = String(input.design || '').trim();
  const inscription = String(input.inscription || '').trim().slice(0, 50);
  const allergyInfo = String(input.allergyInfo || '').trim().slice(0, 600);
  const offerRequested = input.offerRequested === true;
  if (occasion && !OCCASIONS.includes(occasion)) return null;
  if (design && !DESIGNS.includes(design)) return null;
  if (offerRequested && totalQuantity < 2) return null;
  return { occasion, design, inscription, allergyInfo, offerRequested };
}

export default async function handler(req, res) {
  if (req.method === 'POST') {
    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      const name = String(body.name || '').trim().slice(0, 120);
      const email = String(body.email || '').trim().slice(0, 254);
      const phone = String(body.phone || '').trim().slice(0, 40);
      const date = String(body.date || '');
      const message = String(body.message || '').trim().slice(0, 1200);
      const items = parseBasket(body);
      const totalQuantity = items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
      const customization = cleanCustomization(body.customization, totalQuantity);
      const pickupDate = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00.000Z`) : null;
      const validDate = pickupDate && !Number.isNaN(pickupDate.getTime()) && pickupDate.toISOString().slice(0, 10) === date;
      const minimumDate = new Date(Date.now() + 172800000).toISOString().slice(0, 10);

      if (!name || !/^\S+@\S+\.\S+$/.test(email) || !/^[+()\d][\d\s().-]{5,38}$/.test(phone) || !items || !customization || !validDate || date < minimumDate) {
        return json(res, 400, { error: 'Please check the required order details. Add at least one cake. Cakes need at least 48 hours notice.' });
      }

      await init();
      const cakeSummary = items.map((item) => `${item.cakeName} × ${item.quantity}`).join(', ').slice(0, 1000);
      const sizeSummary = items.map((item) => `${item.quantity} × ${item.size}`).join('; ').slice(0, 1000);
      const result = await sql`INSERT INTO cake_orders (name,email,phone,cake,size,date,message,items,customization)
        VALUES (${name},${email},${phone},${cakeSummary},${sizeSummary},${date},${message},${JSON.stringify(items)}::jsonb,${JSON.stringify(customization)}::jsonb)
        RETURNING id, created_at`;
      return json(res, 201, { ok: true, order: result.rows[0] });
    } catch (error) {
      console.error('Order submission failed', error);
      return json(res, 500, { error: 'We could not save your order right now. Please try again or contact the bakery.' });
    }
  }

  if (req.method === 'GET') {
    const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!process.env.ADMIN_TOKEN || token.length < 24 || token !== process.env.ADMIN_TOKEN) return json(res, 401, { error: 'Owner access required.' });
    try {
      await init();
      const result = await sql`SELECT id,created_at,name,email,phone,cake,size,to_char(date,'YYYY-MM-DD') AS date,message,status,items,customization
        FROM cake_orders ORDER BY created_at DESC LIMIT 200`;
      return json(res, 200, { orders: result.rows });
    } catch (error) {
      console.error('Order list failed', error);
      return json(res, 500, { error: 'Could not load orders.' });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return json(res, 405, { error: 'Method not allowed.' });
}
