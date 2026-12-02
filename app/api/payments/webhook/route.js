import { readOrder } from '../../../../lib/orders.mjs';
import { recordCapture, validSignature } from '../../../../lib/razorpay.mjs';

export async function POST(request) {
  const raw = await request.text();
  if (!validSignature(process.env.RAZORPAY_WEBHOOK_SECRET, raw, request.headers.get('x-razorpay-signature'))) {
    return Response.json({ error: 'Invalid webhook signature.' }, { status: 401 });
  }
  const event = JSON.parse(raw);
  if (event.event === 'order.paid') {
    const providerOrder = event.payload?.order?.entity;
    const order = await readOrder(providerOrder?.receipt);
    if (order?.razorpayOrderId && order.razorpayOrderId === providerOrder.id) {
      await recordCapture(order, event.payload?.payment?.entity);
    }
  }
  return Response.json({ received: true });
}
