'use client';

import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { quote, services } from '../lib/pricing.mjs';

export default function Checkout({ service, setService }) {
  const [online, setOnline] = useState(false);
  const [checkoutOrder, setCheckoutOrder] = useState(null);
  useEffect(() => {
    fetch('/api/payments').then(response => response.json())
      .then(config => setOnline(config.razorpay)).catch(() => {});
  }, []);

  async function openPayment(order) {
    if (!window.Razorpay) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = resolve;
        script.onerror = () => { script.remove(); reject(new Error('Could not load Razorpay. Try again.')); };
        document.head.append(script);
      });
    }
    await new Promise((resolve, reject) => {
      const popup = new window.Razorpay({
        key: order.keyId,
        order_id: order.razorpayOrderId,
        amount: order.price * 100,
        currency: 'INR',
        name: 'Washing Machi',
        modal: { ondismiss: resolve },
        handler: async (payment) => {
          try {
            const response = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...payment, id: order.id }),
            });
            const result = await response.json();
            if (!response.ok) {
              setOrder({ ...order, paymentStatus: 'pending' });
            } else {
              setOrder(result);
            }
            resolve();
          } catch {
            setOrder({ ...order, paymentStatus: 'pending' });
            resolve();
          }
        },
      });
      try { popup.open(); } catch (error) { reject(error); }
    });
  }

  const [weight, setWeight] = useState('6');
  const [pending, setPending] = useState(false);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const tier = quote(service, Number(weight));

  async function checkout(event) {
    event.preventDefault();
    if (!tier || pending) return;
    const fields = new FormData(event.currentTarget);
    setPending(true);
    setError('');
    try {
      if (checkoutOrder) {
        await openPayment(checkoutOrder);
        return;
      }
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service, weight: Number(weight), name: fields.get('name'),
          phone: fields.get('phone'), email: fields.get('email'), payment: fields.get('payment'),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      if (result.razorpayOrderId) {
        setCheckoutOrder(result);
        await openPayment(result);
      } else {
        setOrder(result);
      }
    } catch (error) {
      setError(error.message || 'Could not save your order.');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="request" id="request">
      <p className="eyebrow">LAUNDRY CHECKOUT</p>
      <h3>Price your load.</h3>
      {order ? (
        <div className="summary" role="status">
          <strong>Order saved</strong>
          <p className="orderId">Order {order.id}</p>
          <p>₹{order.price} · {order.paymentStatus === 'simulated' ? 'Payment simulated' : order.paymentStatus === 'paid' ? 'Payment confirmed' : order.paymentStatus === 'pending' ? 'Payment confirmation pending' : 'Due at counter'}</p>
          {!['paid', 'paid_at_counter', 'simulated'].includes(order.paymentStatus) && (
            <section aria-label="Temporary checkout QR">
              <h4>Open Washing Machi website</h4>
              <img src="/washing-machi-website-qr.png" width="240" height="240" alt="QR code linking to https://washingmachi.vercel.app" style={{ maxWidth: '100%', height: 'auto' }} />
              <p><a href="https://washingmachi.vercel.app" target="_blank" rel="noreferrer">washingmachi.vercel.app</a></p>
              <p className="formNote">Temporary website QR — scanning does not make a payment. Please pay ₹{order.price} at the counter. Your order remains unpaid until the shop records payment.</p>
            </section>
          )}
          <button className="button dark" type="button" onClick={() => { setOrder(null); setCheckoutOrder(null); }}>Start a new order <ArrowRight size={16} /></button>
        </div>
      ) : (
        <form onSubmit={checkout}>
          <fieldset disabled={pending || Boolean(checkoutOrder)}>
            <label>1. Customer name<input name="name" autoComplete="name" maxLength={80} required /></label>
            <label>2. Mobile number<input type="tel" name="phone" autoComplete="tel" placeholder="10-digit Indian mobile" pattern="(?:\+91[ -]?)?[6-9][0-9]{9}" maxLength={14} required /></label>
            <label>3. Email address<input type="email" name="email" autoComplete="email" maxLength={254} required /></label>
            <div className="fields">
              <label>Service<select value={service} onChange={event => setService(event.target.value)}>
                {Object.entries(services).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
              </select></label>
              <label>Load weight (kg)<input type="number" min="0.1" max={service === 'wash' ? 600 : 4} step="0.1" required value={weight} onChange={event => setWeight(event.target.value)} /></label>
            </div>
            <div className="quote" aria-live="polite">
              {tier ? <><span>{service === 'wash' ? `${tier[2]} ${tier[2] === 1 ? 'wash' : 'washes'} · ${tier[0]} kg billing capacity` : `Up to ${tier[0]} kg`}</span><strong>₹{tier[1]}</strong></> : <span>Enter a valid weight in 0.1 kg increments (maximum {service === 'wash' ? 600 : 4} kg).</span>}
            </div>
                        <label>Payment<select name="payment">{online && <option value="razorpay">Pay online with Razorpay</option>}<option value="counter">Pay at counter</option>{!online && <option value="demo">Simulate online payment</option>}</select></label>
          </fieldset>
          <button className="button dark" type="submit" disabled={pending || (!tier && !checkoutOrder)}>{pending ? 'Processing…' : checkoutOrder ? 'Reopen Razorpay checkout' : 'Continue'} <ArrowRight size={17} /></button>
          {checkoutOrder && !pending && <p className="formNote">Order reference {checkoutOrder.id}</p>}
          {!online && <p className="formNote">Use sample details when trying simulated payment.</p>}
          {error && <p className="error" role="alert">{error}</p>}
        </form>
      )}
    </div>
  );
}

