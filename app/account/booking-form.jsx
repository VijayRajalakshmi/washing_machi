'use client';

import { useState } from 'react';
import { locations, times } from '../../lib/slots.mjs';

export default function BookingForm({ action, days, occupied }) {
  const [location, setLocation] = useState(locations[0]);
  const [day, setDay] = useState(days[0].value);
  const available = times.filter(time => !occupied.includes([location, day, time].join('|')));

  return (
    <form action={action}>
      <label>Location<select name="location" value={location} onChange={event => setLocation(event.target.value)}>{locations.map(item => <option key={item}>{item}</option>)}</select></label>
      <label>Date<select name="day" value={day} onChange={event => setDay(event.target.value)}>{days.map(item => <option value={item.value} key={item.value}>{item.label}</option>)}</select></label>
      <label>Time (IST)<select name="time" key={location + day} disabled={!available.length}>
        {available.length ? available.map(time => <option key={time}>{time}</option>) : <option>No times available</option>}
      </select></label>
      <button className="button dark" disabled={!available.length}>Reserve drop-off</button>
    </form>
  );
}
