import { razorpayReady } from '../../../lib/razorpay.mjs';

export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({ razorpay: razorpayReady() });
}
