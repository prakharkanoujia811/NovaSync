import { toPaise } from './money.js';

// Expenses are stored in integer paise (schemaVersion 2). Documents written before that
// have no schemaVersion and hold rupee amounts; every read goes through these helpers so
// both shapes work, and scripts/migrate-expenses-to-paise.js can convert old ones.
export const STORAGE_VERSION = 2;

const isCurrent = (exp) => exp.schemaVersion >= STORAGE_VERSION;

export const amountPaise = (exp) => (isCurrent(exp) ? Math.round(exp.amount) : toPaise(exp.amount) || 0);

// Per-member value in an exact-amount split (percentages are not money, so unaffected).
export const valuePaise = (exp, v) => (isCurrent(exp) ? Math.round(Number(v) || 0) : toPaise(v || 0) || 0);

const plainDetails = (details) => (!details ? {} : details instanceof Map ? Object.fromEntries(details) : { ...details });

/**
 * Pure helper for the migration script: returns the fields to $set to bring a legacy
 * expense to the current format, or null if it is already current.
 */
export const migrationUpdate = (exp) => {
  if (isCurrent(exp)) return null;
  const update = { amount: toPaise(exp.amount) || 0, schemaVersion: STORAGE_VERSION };
  if (exp.splitType === 'value') {
    for (const [k, v] of Object.entries(plainDetails(exp.splitDetails))) {
      update[`splitDetails.${k}`] = toPaise(v || 0) || 0;
    }
  }
  return update;
};
