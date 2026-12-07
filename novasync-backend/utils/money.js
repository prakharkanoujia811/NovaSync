// All money maths is done in integer paise to avoid floating point drift.

export const toPaise = (rupees) => Math.round(Number(rupees) * 100);
export const fromPaise = (paise) => paise / 100;

// True when the value is a finite number with at most two decimal places.
export const isValidRupees = (value) => {
  const n = Number(value);
  if (value === '' || value === null || typeof value === 'boolean' || !Number.isFinite(n)) return false;
  return Math.abs(n * 100 - Math.round(n * 100)) < 1e-6;
};

// Split `totalPaise` according to non-negative `weights`, so the parts always add up
// to exactly `totalPaise` (largest remainder method). Returns an array of integer paise.
export const allocate = (totalPaise, weights) => {
  const weightSum = weights.reduce((s, w) => s + w, 0);
  if (weights.length === 0 || weightSum <= 0) return weights.map(() => 0);
  const exact = weights.map((w) => (totalPaise * w) / weightSum);
  const parts = exact.map(Math.floor);
  let remaining = totalPaise - parts.reduce((s, p) => s + p, 0);
  const order = exact
    .map((x, i) => ({ i, frac: x - Math.floor(x) }))
    .sort((a, b) => b.frac - a.frac || a.i - b.i);
  for (let k = 0; remaining > 0 && k < order.length; k++, remaining--) {
    parts[order[k].i] += 1;
  }
  return parts;
};
