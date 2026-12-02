import { authenticate, book, cancelBooking, currentCustomer, signOut } from './actions';
import { listCustomerBookings, listOccupiedSlots } from '../../lib/bookings.mjs';
import { listCustomerOrders } from '../../lib/orders.mjs';
import BookingForm from './booking-form';
import { upcomingDays } from '../../lib/slots.mjs';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Book a laundry slot | Washing Machi' };

const messages = {
  invalid: 'Enter a valid email and a password of 8 to 128 characters.',
  credentials: 'Sign-in or registration failed. Check your details or try signing in.',
  confirm: 'Account created. Check your email to confirm your address, then sign in.',
  slot: 'Choose a valid future slot. The laundromat is closed on Tuesdays.',
  taken: 'That slot is already reserved. Choose another date or time.',
  booked: 'Your laundry slot is reserved.',
  cancelled: 'Your reservation has been cancelled and the slot is now open.',
};

const paymentLabels = {
  simulated: 'Demo payment',
  pending: 'Awaiting payment',
  paid: 'Paid online',
  due_at_counter: 'Due at counter',
  paid_at_counter: 'Paid at counter',
};

export default async function Account({ searchParams }) {
  const { message } = await searchParams;
  const customer = await currentCustomer();
  const days = upcomingDays();
  const [bookings, occupied, orders] = customer
    ? await Promise.all([
        listCustomerBookings(),
        listOccupiedSlots(days[0]?.value),
        listCustomerOrders(),
      ])
    : [[], [], []];

  return (
    <main className="frame account">
      <div className="adminTop">
        <a href="/">← Storefront</a>
        {customer && <form action={signOut}><button className="button dark">Sign out</button></form>}
      </div>
      <section className="accountGrid">
        <div className="accountIntro">
          <p className="eyebrow">WASHING MACHI / RESERVATIONS</p>
          <h1>Make time<br />for laundry.</h1>
          <p>Reserve a drop-off in Arumbakkam or Vadapalani. Closed every Tuesday.</p>
          {customer && <p>Signed in as <strong>{customer.email}</strong></p>}
        </div>
        <div className="request accountForm">
          <h2>{customer ? 'Book a slot.' : 'Your laundry account.'}</h2>
          {messages[message] && <p className="notice" role="status">{messages[message]}</p>}
          {customer ? (
            <BookingForm action={book} days={days} occupied={occupied} />
          ) : (
            <form action={authenticate}>
              <label>Email<input type="email" name="email" autoComplete="email" required /></label>
              <label>Password<input type="password" name="password" minLength={8} maxLength={128} required /></label>
              <div className="actions">
                <button className="button dark" name="intent" value="login">Sign in</button>
                <button className="button mint" name="intent" value="register">Create account</button>
              </div>
            </form>
          )}
        </div>
      </section>

      {customer && (
        <>
          <section className="section">
            <h2>Your reservations.</h2>
            <div className="orderList reservationList">
              {bookings.length === 0 && <p>You have no reservations yet.</p>}
              {bookings.map((booking) => (
                <article className="orderCard" key={booking.id}>
                  <div>
                    <strong>{booking.location}</strong>
                    <span className={'statusBadge status-' + booking.status}>{booking.status}</span>
                  </div>
                  <div>
                    <strong>{booking.day}</strong>
                    <span>{booking.time} IST</span>
                  </div>
                  <div>
                    {booking.status === 'confirmed' && (
                      <form action={cancelBooking}>
                        <input type="hidden" name="id" value={booking.id} />
                        <button className="button ghost" type="submit">Cancel slot</button>
                      </form>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="section">
            <h2>Your laundry orders.</h2>
            <div className="orderList reservationList">
              {orders.length === 0 && (
                <p>No orders linked to your account yet. Place an order on the <a href="/#request" style={{ textDecoration: 'underline' }}>storefront</a> while signed in to track it here.</p>
              )}
              {orders.map((order) => (
                <article className="orderCard" key={order.id}>
                  <div>
                    <strong>{order.service === 'wash' ? 'Basic wash' : 'Drying'} · {order.weight} kg</strong>
                    <small>{order.id}</small>
                  </div>
                  <div>
                    <strong>₹{order.price}</strong>
                    <span>{paymentLabels[order.paymentStatus] ?? order.paymentStatus}</span>
                  </div>
                  <div>
                    <span className={'statusBadge status-' + order.stage.toLowerCase().replace(/\s+/g, '-')}>{order.stage}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
