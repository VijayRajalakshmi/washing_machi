'use server';

import { createClient } from '../../lib/supabase/server.js';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { bookingStatuses, updateBookingStatus } from '../../lib/bookings.mjs';
import { readOrder, stages, updateOrderPayment, updateOrderStage } from '../../lib/orders.mjs';

export async function isAdmin() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  return Boolean(!error && user && user.app_metadata?.role === 'staff_admin');
}

export async function login(form) {
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const password = String(form.get('password') ?? '');
  if (!email || email.length > 254 || !password || password.length > 128) redirect('/admin?error=1');
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || data.user?.app_metadata?.role !== 'staff_admin') {
    if (data.session) await supabase.auth.signOut();
    redirect('/admin?error=1');
  }
  redirect('/admin');
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/admin');
}
export async function updateStage(form) {
  if (!(await isAdmin())) redirect('/admin');
  const id = form.get('id');
  const stage = form.get('stage');
  if (stages.includes(stage) && await readOrder(id)) {
    await updateOrderStage(id, stage);
  }
  revalidatePath('/admin');
  revalidatePath('/account');
}

export async function markCounterPaid(form) {
  if (!(await isAdmin())) redirect('/admin');
  const id = form.get('id');
  const order = await readOrder(id);
  if (order?.payment === 'counter') {
    await updateOrderPayment(id, { paymentStatus: 'paid_at_counter' });
  }
  revalidatePath('/admin');
  revalidatePath('/account');
}

export async function updateReservationStatus(form) {
  if (!(await isAdmin())) redirect('/admin');
  const id = form.get('id');
  const status = form.get('status');
  if (bookingStatuses.includes(status)) {
    await updateBookingStatus(id, status);
  }
  revalidatePath('/admin');
  revalidatePath('/account');
}

