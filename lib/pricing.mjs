export const services = {
  wash: { label: 'Basic wash', tiers: [[7, 140], [12, 240]] },
  dry: { label: 'Drying', tiers: [[4, 170]] },
};

export function quote(service, weight) {
  if (!Object.hasOwn(services, service) || typeof weight !== 'number' ||
      !Number.isFinite(weight) || weight <= 0) return null;
  return services[service].tiers.find(([limit]) => weight <= limit) ?? null;
}
