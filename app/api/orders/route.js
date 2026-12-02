import { randomUUID } from 'node:crypto';
import { createOrder } from '../../../lib/orders.mjs';
import { razorpay, razorpayReady } from '../../../lib/razorpay.mjs';
import { quote } from '../../../lib/pricing.mjs';
import { createClient } from '../../../lib/supabase/server.js';

export const runtime = 'nodejs';

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const { service, weight, payment } = body ?? {};
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const phone = typeof body?.phone === 'string' ? body.phone.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const tier = quote(service, weight);
  if (!tier || !name || name.length > 80 || !/^(?:\+91[ -]?)?[6-9]\d{9}$/.test(phone) ||
      email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !['demo', 'counter', 'razorpay'].includes(payment)) {
    return Response.json({ error: 'Check the load weight, name, Indian mobile number and email address.' }, { status: 400 });
  }

  const order = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    service, weight, name, phone, email, payment,
    price: tier[1],
    currency: 'INR',
    paymentStatus: ({ demo: 'simulated', counter: 'due_at_counter', razorpay: 'pending' })[payment],
  };

  try {
    let userId = null;
    try {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      userId = user?.id ?? null;
    } catch {
      userId = null;
    }

    if (payment === 'razorpay') {
      if (!razorpayReady()) return Response.json({ error: 'Online payment is unavailable.' }, { status: 503 });
      const provider = await razorpay('orders', {
        amount: order.price * 100, currency: 'INR', receipt: order.id,
      });
      order.razorpayOrderId = provider.id;
    }
    await createOrder(order, userId);
  } catch (error) {
    console.error('Could not save laundry order:', error);
    return Response.json({ error: 'Could not save your order. Please try again.' }, { status: 500 });
  }

  return Response.json({
    id: order.id,
    price: order.price,
    paymentStatus: order.paymentStatus,
    ...(order.razorpayOrderId && { razorpayOrderId: order.razorpayOrderId, keyId: process.env.RAZORPAY_KEY_ID }),
  }, { status: 201 });
}
