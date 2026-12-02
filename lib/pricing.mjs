export const services = {
  wash: { label: 'Basic wash', tiers: [[6.5, 140], [12.4, 280]] },
  dry: { label: 'Drying', tiers: [[4, 170]] },
};

export function quote(service, weight) {
  if (!Object.hasOwn(services, service) || typeof weight !== 'number' ||
      !Number.isFinite(weight) || weight <= 0 || weight > 600) return null;
  // Accept scale readings in 0.1 kg increments; calculate using integer decigrams.
  const units = Math.round(weight * 10);
  if (Math.abs(weight * 10 - units) > 1e-8) return null;
  if (service === 'wash') {
    // 6.5 kg stays one wash. 12.5, 18.5, ... start the next wash.
    const washes = units <= 65 ? 1 : Math.floor((units - 5) / 60) + 1;
    return [washes * 6, washes * 140, washes];
  }
  return services[service].tiers.find(([limit]) => weight <= limit) ?? null;
}
