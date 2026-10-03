export function normalizeStatus(action) {
  const value = String(action || 'Active').toLowerCase();
  if (value === 'active') return 'Active';
  if (value === 'delete' || value === 'deleted') return 'Deleted';
  return 'Inactive';
}

export function isActive(action) {
  return normalizeStatus(action) === 'Active';
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatCurrency(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return '—';
  return `₹${amount.toLocaleString('en-IN')}`;
}

// Must match the website's package filter (CommonFilter packageOptions).
export const PACKAGE_TYPES = [
  { id: 1, name: 'Deluxe' },
  { id: 2, name: 'Super Deluxe' },
  { id: 3, name: 'Premium' },
];

export const CAB_TYPES = [
  { value: 'sedan', label: 'Sedan', seats: 4 },
  { value: 'suv', label: 'SUV', seats: 7 },
  { value: 'tempo', label: 'Tempo Traveller', seats: 12 },
];

export const FLIGHT_TIMES = [
  { label: 'Any time', value: '00:00:00' },
  { label: 'Morning', value: '08:00:00' },
  { label: 'Afternoon', value: '14:00:00' },
  { label: 'Evening', value: '19:00:00' },
  { label: 'Night', value: '01:00:00' },
];
