'use server';

import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cancelCustomerBooking, reserveSlot } from '../../lib/bookings.mjs';
import { locations, times, upcomingDays } from '../../lib/slots.mjs';
import { createClient } from '../../lib/supabase/server.js';

export async function currentCustomer() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  return { id: user.id, email: user.email };
}

export async function authenticate(form) {
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const password = String(form.get('password') ?? '');
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 128) {
    redirect('/account?message=invalid');
  }

  const supabase = await createClient();
  const register = form.get('intent') === 'register';

  if (register) {
    const reqHeaders = await headers();
    const host = reqHeaders.get('x-forwarded-host') || reqHeaders.get('host');
    const proto = reqHeaders.get('x-forwarded-proto') || (process.env.NODE_ENV === 'production' ? 'https' : 'http');
    const emailRedirectTo = host ? `${proto}://${host}/auth/callback` : undefined;

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: emailRedirectTo ? { emailRedirectTo } : undefined,
    });
    if (error) redirect('/account?message=credentials');
    if (!data.session) redirect('/account?message=confirm');
    revalidatePath('/account');
    redirect('/account');
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect('/account?message=credentials');
  revalidatePath('/account');
  redirect('/account');
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath('/account');
  redirect('/account');
}

export async function book(form) {
  const customer = await currentCustomer();
  if (!customer) redirect('/account');

  const location = form.get('location');
  const day = form.get('day');
  const time = form.get('time');
  if (!locations.includes(location) || !times.includes(time) || !upcomingDays().some(slot => slot.value === day)) {
    redirect('/account?message=slot');
  }

  const saved = await reserveSlot({
    userId: customer.id,
    email: customer.email,
    location,
    day,
    time,
  });
  revalidatePath('/account');
  revalidatePath('/admin');
  redirect('/account?message=' + (saved ? 'booked' : 'taken'));
}

export async function cancelBooking(form) {
  const customer = await currentCustomer();
  if (!customer) redirect('/account');
  const id = String(form.get('id') ?? '');
  await cancelCustomerBooking(id);
  revalidatePath('/account');
  revalidatePath('/admin');
  redirect('/account?message=cancelled');
}
