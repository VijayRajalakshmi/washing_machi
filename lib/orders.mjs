import { createAdminClient } from './supabase/admin.js';
import { createClient } from './supabase/server.js';

const validId = (id) => typeof id === 'string' && /^[a-f0-9-]{36}$/.test(id);
export const stages = ['Received', 'In progress', 'Ready', 'Collected'];

function toOrder(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    service: row.service,
    weight: Number(row.weight),
    name: row.customer_name,
    phone: row.customer_phone,
    email: row.customer_email,
    payment: row.payment_method,
    price: row.price_inr,
    currency: row.currency,
    paymentStatus: row.payment_status,
    stage: row.stage ?? stages[0],
    razorpayOrderId: row.razorpay_order_id ?? undefined,
    razorpayPaymentId: row.razorpay_payment_id ?? undefined,
  };
}

export async function createOrder(order, userId = null) {
  if (!validId(order.id)) throw new Error('Invalid order ID');
  const supabase = await createClient();
  const { error } = await supabase.from('wm_orders').insert({
    id: order.id,
    user_id: userId,
    service: order.service,
    weight: order.weight,
    customer_name: order.name,
    customer_phone: order.phone,
    customer_email: order.email,
    payment_method: order.payment,
    price_inr: order.price,
    currency: order.currency || 'INR',
    payment_status: order.paymentStatus,
    stage: stages[0],
    razorpay_order_id: order.razorpayOrderId ?? null,
  });
  if (error) throw error;
}

export async function readOrder(id) {
  if (!validId(id)) return null;
  const admin = createAdminClient();
  const { data, error } = await admin
    .from('wm_orders')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return toOrder(data);
}

export async function updateOrderPayment(id, { paymentStatus, razorpayPaymentId }) {
  if (!validId(id)) throw new Error('Invalid order ID');
  const admin = createAdminClient();
  const patch = { payment_status: paymentStatus };
  if (razorpayPaymentId) patch.razorpay_payment_id = razorpayPaymentId;
  const { error } = await admin.from('wm_orders').update(patch).eq('id', id);
  if (error) throw error;
}

export async function updateOrderStage(id, stage) {
  if (!validId(id) || !stages.includes(stage)) return;
  const admin = createAdminClient();
  const { error } = await admin.from('wm_orders').update({ stage }).eq('id', id);
  if (error) throw error;
}

export async function listOrders() {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from('wm_orders')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(toOrder);
}

export async function listCustomerOrders() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('wm_orders')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(toOrder);
}
