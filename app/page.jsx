'use client';

import { useState } from 'react';
import Checkout from './checkout';
import { services as pricing } from '../lib/pricing.mjs';
import { ArrowDown, ArrowRight, ArrowUpRight, Clock3, MapPin, Phone, Sparkles, WashingMachine } from 'lucide-react';

const phone = 'tel:+917904350585';
const directions = 'https://www.google.com/maps/search/?api=1&query=Washing+Machi+43+Nerkundram+Road+Vadapalani+Chennai';
const services = [
  { id: 'wash', title: 'Basic Wash', icon: WashingMachine, description: 'Everyday clothes, towels and sheets.' },
  { id: 'dry', title: 'Drying', icon: Sparkles, description: 'A separate drying load for your freshly washed clothes.' },
];

export default function Home() {
  const [service, setService] = useState('wash');

  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <header className="header" id="top">
        <div className="frame nav">
          <a className="brand" href="#top"><span className="logo"><WashingMachine size={23} /></span><span>Washing<span className="brandAccent"> Machi.</span><small>CHENNAI</small></span></a>
          <nav aria-label="Main navigation"><a href="#services">Pricing</a><a href="#visit">Locations</a><a href="/account">Customer login</a></nav>
          <a className="button navButton" href="/account">Book a slot <ArrowUpRight size={16} /></a>
        </div>
      </header>

      <main id="main" className="frame">
        <section className="hero" aria-labelledby="hero-title">
          <div className="heroCopy">
            <p className="eyebrow"><span /> YOUR NEIGHBOURHOOD LAUNDROMAT</p>
            <h1 id="hero-title">Fresh clothes.<br /><em>Easy days.</em></h1>
            <p>Drop off your laundry in Arumbakkam or Vadapalani. Pick a time that fits your day.</p>
            <div className="actions">
              <a className="button mint" href="/account">Book a drop-off <ArrowUpRight size={16} /></a>
              <a className="button glass" href="#services">View pricing <ArrowDown size={16} /></a>
            </div>
          </div>
          <div className="heroLabel"><MapPin size={15} /> ARUMBAKKAM · VADAPALANI</div>
        </section>

        <div className="quick">
          <div><MapPin size={21} /><span><strong>Two booking locations</strong><small>Arumbakkam and Vadapalani</small></span></div>
          <div><Phone size={21} /><span><strong><a href={phone}>079043 50585</a></strong><small>Closed every Tuesday</small></span></div>
          <a href={directions} target="_blank" rel="noreferrer">Find us on Google Maps <ArrowUpRight size={17} /></a>
        </div>

        <section className="section" id="services">
          <div className="sectionHead">
            <div><p className="eyebrow">LAUNDRY SERVICES</p><h2>Care for every load.</h2></div>
            <p>Choose a service and enter your load weight to see the total.</p>
          </div>
          <div className="cards">
            {services.map(({ id, title, icon: Icon, description }, index) => (
              <article className={'card tone' + index} key={title}>
                <div className="cardIcon"><Icon size={26} strokeWidth={1.7} /></div>
                <h3>{title}</h3><p>{description}</p><div className="rates">{id === 'wash' ? <><span>Up to 6.5 kg · 1 wash · ₹140</span><span>6.6–12.4 kg · 2 washes · ₹280</span><span>12.5–18.4 kg · 3 washes · ₹420</span><span>Each additional wash · ₹140</span></> : pricing[id].tiers.map(([kg, price]) => <span key={kg}>Up to {kg} kg · ₹{price}</span>)}</div>
                <a href="#request" onClick={() => setService(id)}>Price this service <ArrowRight size={17} /><span className="sr"> for {title}</span></a>
              </article>
            ))}
          </div>
        </section>

        <section className="visit section" id="visit">
          <div>
            <p className="eyebrow">CHENNAI LOCATIONS</p>
            <h2>Laundry near<br /><em>home.</em></h2>
            <p className="detail"><MapPin size={20} /> <span><strong>Vadapalani</strong><br />43, Nerkundram Rd, Dharan Singh Colony,<br />Vadapalani, Chennai, Tamil Nadu 600026</span></p>
            <p className="detail"><MapPin size={20} /> <span><strong>Arumbakkam</strong><br />Call the shop for the drop-off address.</span></p>
            <p className="detail"><Clock3 size={20} /> <span>Closed on Tuesdays.</span></p>
            <a className="button mint" href={directions} target="_blank" rel="noreferrer">Vadapalani directions <ArrowUpRight size={17} /></a>
          </div>
          <Checkout service={service} setService={setService} /></section>
      </main>
      <footer className="frame footer"><a className="brand" href="#top"><span className="logo"><WashingMachine size={21} /></span>Washing Machi.</a><p>Arumbakkam · Vadapalani</p><a href="/admin">Staff login</a></footer>
    </>
  );
}



