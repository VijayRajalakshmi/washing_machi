export const locations = ['Arumbakkam', 'Vadapalani'];
export const times = ['10:00', '11:30', '13:00', '14:30', '16:00', '17:30', '19:00'];

export function upcomingDays(now = new Date()) {
  const local = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(now);
  const start = Date.parse(local + 'T00:00:00Z');
  return Array.from({ length: 14 }, (_, index) => new Date(start + (index + 1) * 86400000))
    .filter(day => day.getUTCDay() !== 2)
    .map(day => ({
      value: day.toISOString().slice(0, 10),
      label: new Intl.DateTimeFormat('en-IN', {
        weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC',
      }).format(day),
    }));
}
