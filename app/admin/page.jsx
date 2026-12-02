import { bookingStatuses, listAllBookings } from '../../lib/bookings.mjs';
import { isAdmin, login, logout, markCounterPaid, updateReservationStatus, updateStage } from './actions';
import { listOrders, stages } from '../../lib/orders.mjs';
import { hasAdminKey } from '../../lib/supabase/admin.js';

export const dynamic = 'force-dynamic';

const labels = {
  simulated: 'Demo payment', pending: 'Awaiting payment', paid: 'Razorpay captured',
  due_at_counter: 'Due at counter', paid_at_counter: 'Paid at counter',
};

export const metadata = { title: 'Orders | Washing Machi Admin' };

export default async function Admin({ searchParams }) {
  const { error, status } = await searchParams;
  const allowed = await isAdmin();

  if (!allowed) return (
    <main className="frame admin">
      <a href="/">← Storefront</a>
      <section className="request adminLogin">
        <p className="eyebrow">WASHING MACHI</p><h1>Admin sign-in</h1>
        {process.env.NEXT_PUBLIC_SUPABASE_URL ? (
          <form action={login}>
            <label>Staff email<input name="email" type="email" autoComplete="username" required /></label><label>Admin password<input name="password" type="password" autoComplete="current-password" required /></label>
            {error && <p className="error" role="alert">Sign-in was not accepted. Check your staff credentials.</p>}
            <button className="button dark" type="submit">Sign in</button>
          </form>
        ) : <p>Configure Supabase and provision a staff administrator to enable the dashboard.</p>}
      </section>
    </main>
  );

  if (!hasAdminKey()) return (
    <main className="frame admin">
      <div className="adminTop">
        <a href="/">← Storefront</a>
        <form action={logout}><button className="button dark">Sign out</button></form>
      </div>
      <section className="request adminLogin">
        <p className="eyebrow">SUPABASE SETUP</p>
        <h2>Missing server key</h2>
        <p>Set <code>SUPABASE_SECRET_KEY</code> (or <code>SUPABASE_SERVICE_ROLE_KEY</code>) in <code>.env.local</code> or Vercel Environment Variables to manage all orders and reservations.</p>
      </section>
    </main>
  );

  let orders, bookings;
  try {
    [orders, bookings] = await Promise.all([listOrders(), listAllBookings()]);
  } catch {
    return <main className="frame admin"><a href="/">← Storefront</a><section className="request"><h1>Staff sign-in successful</h1><p role="alert">The database is not available to the staff service. An administrator must apply the database grants in supabase/staff-access.sql, then reload this page.</p><form action={logout}><button className="button dark">Sign out</button></form></section></main>;
  }
  const settled = orders.filter(order => ['paid', 'paid_at_counter'].includes(order.paymentStatus));
  const visible = stages.includes(status) ? orders.filter(order => order.stage === status) : orders;
  const activeBookings = bookings.filter(b => b.status === 'confirmed').length;

  return (
    <main className="frame admin">
      <div className="adminTop">
        <a href="/">← Storefront</a>
        <form action={logout}><button className="button dark">Sign out</button></form>
      </div>
      <p className="eyebrow">WASHING MACHI ADMIN</p>
      <h1>Laundry orders.</h1>
      <div className="adminStats">
        <div><strong>{orders.length}</strong><span>Total orders</span></div>
        <div><strong>{orders.filter(order => order.stage === 'Ready').length}</strong><span>Ready for collection</span></div>
        <div><strong>₹{settled.reduce((sum, order) => sum + order.price, 0)}</strong><span>Recorded payments · {activeBookings} active slots</span></div>
      </div>
      <nav className="filters" aria-label="Filter orders">
        <a href="/admin" aria-current={!stages.includes(status) ? 'page' : undefined}>All</a>
        {stages.map(stage => <a key={stage} href={'/admin?status=' + encodeURIComponent(stage)} aria-current={status === stage ? 'page' : undefined}>{stage}</a>)}
      </nav>
      <div className="orderList">
        {visible.length === 0 && <p>No orders to show.</p>}
        {visible.map(order => (
          <article className="orderCard" key={order.id}>
            <div><strong>{order.name}</strong><a href={'tel:' + order.phone}>{order.phone}</a><small>{order.id}</small></div>
            <div><strong>{order.service === 'wash' ? 'Basic wash' : 'Drying'} · {order.weight} kg</strong><span>₹{order.price} · {labels[order.paymentStatus] ?? order.paymentStatus}</span>
              {order.paymentStatus === 'due_at_counter' && (
                <form action={markCounterPaid}><input type="hidden" name="id" value={order.id} /><button className="button mint">Mark counter paid</button></form>
              )}
            </div>
            <form action={updateStage} className="stageForm">
              <input type="hidden" name="id" value={order.id} />
              <label>Order status<select name="stage" defaultValue={order.stage}>{stages.map(stage => <option key={stage}>{stage}</option>)}</select></label>
              <button className="button dark">Save</button>
            </form>
          </article>
        ))}
      </div>
      <section className="section">
        <h2>Drop-off reservations.</h2>
        <div className="orderList reservationList">
          {bookings.length === 0 && <p>No reservations yet.</p>}
          {bookings.map((booking) => (
            <article className="orderCard" key={booking.id}>
              <div>
                <strong>{booking.location}</strong>
                <small>{booking.email}</small>
              </div>
              <div>
                <strong>{booking.day} · {booking.time} IST</strong>
                <span className={'statusBadge status-' + booking.status}>{booking.status}</span>
              </div>
              <form action={updateReservationStatus} className="stageForm">
                <input type="hidden" name="id" value={booking.id} />
                <label>Slot status
                  <select name="status" defaultValue={booking.status}>
                    {bookingStatuses.map(item => <option key={item} value={item}>{item}</option>)}
                  </select>
                </label>
                <button className="button dark">Save</button>
              </form>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

