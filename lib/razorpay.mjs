import { createHmac, timingSafeEqual } from 'node:crypto';
import { updateOrderPayment } from './orders.mjs';

export function razorpayReady() {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

export async function razorpay(endpoint, data) {
  const auth = Buffer.from(process.env.RAZORPAY_KEY_ID + ':' + process.env.RAZORPAY_KEY_SECRET).toString('base64');
  const response = await fetch('https://api.razorpay.com/v1/' + endpoint, {
    method: data ? 'POST' : 'GET',
    headers: { Authorization: 'Basic ' + auth, 'Content-Type': 'application/json' },
    body: data ? JSON.stringify(data) : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error('Razorpay returned HTTP ' + response.status);
  return response.json();
}

export function validSignature(secret, content, signature) {
  if (!secret || typeof signature !== 'string' || !/^[a-f0-9]{64}$/i.test(signature)) return false;
  const digest = createHmac('sha256', secret).update(content).digest();
  return timingSafeEqual(digest, Buffer.from(signature, 'hex'));
}

export async function recordCapture(order, payment) {
  if (!order?.razorpayOrderId || payment?.order_id !== order.razorpayOrderId ||
      payment.amount !== order.price * 100 || payment.currency !== 'INR' ||
      payment.status !== 'captured' || !/^pay_[a-zA-Z0-9]+$/.test(payment.id)) return false;

  await updateOrderPayment(order.id, {
    paymentStatus: 'paid',
    razorpayPaymentId: payment.id,
  });
  return true;
}
