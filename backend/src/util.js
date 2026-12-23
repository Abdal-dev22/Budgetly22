export const bad = (message, status = 400) => Object.assign(new Error(message), { status });

// REQ: amount must be positive with at most two decimals. Stored as integer cents (exact).
export function toCents(v) {
  const s = String(v ?? '').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(s)) throw bad('Amount must be a positive number with at most 2 decimal places');
  const cents = Math.round(parseFloat(s) * 100);
  if (cents <= 0) throw bad('Amount must be greater than zero');
  return cents;
}
export const fromCents = (c) => Math.round(c) / 100;
export const isMonth = (m) => /^\d{4}-(0[1-9]|1[0-2])$/.test(m || '');
export const monthRange = (m) => {
  const [y, mo] = m.split('-').map(Number);
  return { start: new Date(Date.UTC(y, mo - 1, 1)), end: new Date(Date.UTC(y, mo, 1)) };
};
export const currentMonth = () => new Date().toISOString().slice(0, 7);
