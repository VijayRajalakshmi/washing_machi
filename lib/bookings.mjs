import { createAdminClient } from './supabase/admin.js';
import { createClient } from './supabase/server.js';

export const bookingStatuses = ['confirmed', 'completed', 'cancelled'];
const validId = (id) => typeof id === 'string' && /^[a-f0-9-]{36}$/.test(id);

function toBooking(row) {
  return {
    id: row.id,
    userId: row.user_id,
    email: row.customer_email,
    location: row.location,
    day: row.slot_date,
    time: row.slot_time,
    status: row.status,
    createdAt: row.created_at,
  };
}

export async function listOccupiedSlots(fromDate) {
  const supabase = await createClient();
  let query = supabase
    .from('wm_occupied_slots')
    .select('location, slot_date, slot_time');
  if (fromDate) query = query.gte('slot_date', fromDate);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map((row) => [row.location, row.slot_date, row.slot_time].join('|'));
}

export async function reserveSlot({ userId, email, location, day, time }) {
  const supabase = await createClient();
  const { error } = await supabase.from('wm_bookings').insert({
    user_id: userId,
    customer_email: email,
    location,
    slot_date: day,
    slot_time: time,
    status: 'confirmed',
  });
  if (error) {
    if (error.code === '23505') return false;
    throw error;
  }
  return true;
}

export async function cancelCustomerBooking(id) {
  if (!validId(id)) return false;
  const supabase = await createClient();
  const { error } = await supabase
    .from('wm_bookings')
    .update({ status: 'cancelled' })
    .eq('id', id);
  if (error) throw error;
  return true;
}

export async function listCustomerBookings() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('wm_bookings')
    .select('*')
    .order('slot_date', { ascending: true })
    .order('slot_time', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(toBooking);
}

export async function listAllBookings() {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from('wm_bookings')
    .select('*')
    .order('slot_date', { ascending: true })
    .order('slot_time', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(toBooking);
}

export async function updateBookingStatus(id, status) {
  if (!validId(id) || !bookingStatuses.includes(status)) return;
  const admin = createAdminClient();
  const { error } = await admin
    .from('wm_bookings')
    .update({ status })
    .eq('id', id);
  if (error) throw error;
}
