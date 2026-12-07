import { isValidRupees, toPaise } from './money.js';
import { STORAGE_VERSION } from './expenseStorage.js';

const SPLIT_TYPES = ['equal', 'value', 'percentage'];

// Validate the body of "add expense" against the group's member labels, and convert it to
// the stored shape (integer paise, member keys). Returns { error } or { data }.
export function validateExpenseInput(body, members, keyOf = (label) => label) {
  const { description, amount, paidBy, splitType = 'equal', splitDetails, participants, date, tags } = body;

  if (typeof description !== 'string' || !description.trim() || description.length > 200) {
    return { error: 'Description is required (max 200 characters)' };
  }
  if (!isValidRupees(amount) || Number(amount) <= 0) {
    return { error: 'Amount must be a positive number with at most 2 decimal places' };
  }
  const total = toPaise(amount);
  if (typeof paidBy !== 'string' || !members.includes(paidBy)) {
    return { error: 'Payer must be a member of the group' };
  }
  if (!SPLIT_TYPES.includes(splitType)) return { error: 'Invalid split type' };

  const data = {
    description: description.trim(),
    amount: total,
    schemaVersion: STORAGE_VERSION,
    paidBy: keyOf(paidBy),
    splitType,
    splitDetails: new Map(),
    participants: [],
  };

  if (splitType === 'equal') {
    if (participants !== undefined) {
      if (!Array.isArray(participants) || participants.some((p) => !members.includes(p))) {
        return { error: 'Participants must all be members of the group' };
      }
      const unique = [...new Set(participants)];
      if (unique.length === 0) return { error: 'Select at least one person to split between' };
      // Everyone selected is the same as the default, so don't store it.
      data.participants = unique.length === members.length ? [] : unique.map(keyOf);
    }
  } else {
    if (!splitDetails || typeof splitDetails !== 'object' || Array.isArray(splitDetails)) {
      return { error: 'Split details are required for this split type' };
    }
    const entries = Object.entries(splitDetails);
    for (const [name, raw] of entries) {
      if (!members.includes(name)) return { error: `"${name}" is not a member of the group` };
      const n = Number(raw);
      if (raw === '' || raw === null || typeof raw === 'boolean' || !Number.isFinite(n) || n < 0) {
        return { error: 'Split values must be non-negative numbers' };
      }
      data.splitDetails.set(keyOf(name), n);
    }
    const sum = [...data.splitDetails.values()].reduce((s, v) => s + v, 0);
    if (splitType === 'percentage') {
      if (Math.abs(sum - 100) > 0.01) return { error: `Percentages must add up to 100 (got ${sum})` };
    } else {
      const amounts = [...data.splitDetails.values()];
      if (!amounts.every(isValidRupees)) return { error: 'Split values can have at most 2 decimal places' };
      if (amounts.reduce((s, v) => s + toPaise(v), 0) !== total) {
        return { error: `Split values must add up to the expense amount (${total / 100})` };
      }
      for (const [key, v] of data.splitDetails) data.splitDetails.set(key, toPaise(v));
    }
  }

  if (date !== undefined && date !== null && date !== '') {
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return { error: 'Invalid date' };
    data.date = d;
  }
  if (tags !== undefined) {
    if (!Array.isArray(tags) || tags.length > 20 || tags.some((t) => typeof t !== 'string' || t.length > 30)) {
      return { error: 'Tags must be a list of up to 20 short strings' };
    }
    data.tags = tags.map((t) => t.trim()).filter(Boolean);
  }
  return { data };
}
