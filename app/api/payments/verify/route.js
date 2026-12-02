import { readOrder } from '../../../../lib/orders.mjs';
import { razorpay, recordCapture, validSignature } from '../../../../lib/razorpay.mjs';

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const { id, razorpay_payment_id: paymentId, razorpay_signature: signature } = body ?? {};
  const order = await readOrder(id);
  if (!order?.razorpayOrderId || typeof paymentId !== 'string' || !/^pay_[a-zA-Z0-9]+$/.test(paymentId) ||
      !validSignature(process.env.RAZORPAY_KEY_SECRET, order.razorpayOrderId + '|' + paymentId, signature)) {
    return Response.json({ error: 'Payment verification failed.' }, { status: 400 });
  }
  try {
    const payment = await razorpay('payments/' + paymentId);
    const paid = await recordCapture(order, payment);
    return Response.json({ id, price: order.price, paymentStatus: paid ? 'paid' : 'pending' });
  } catch {
    return Response.json({ error: 'Payment confirmation is temporarily unavailable.' }, { status: 502 });
  }
}
