import { fromPaise, allocate } from './money.js';
import { amountPaise, valuePaise } from './expenseStorage.js';

const toPlainObject = (details) => {
  if (!details) return {};
  return details instanceof Map ? Object.fromEntries(details) : { ...details };
};

/**
 * Net balance per member, in rupees (positive = is owed, negative = owes).
 * Works in integer paise internally so shares always add up to the expense amount.
 *
 * @param expenses  expense documents/objects (current or legacy storage format)
 * @param members   array of member keys (user id strings, or names for legacy groups)
 * @param canon     maps whatever an expense stored (key, name, legacy id) to a member key
 */
export const computeBalances = (expenses, members, canon = (s) => s) => {
  const paise = {};
  members.forEach((m) => { paise[m] = 0; });

  for (const exp of expenses) {
    const total = amountPaise(exp);
    const payer = canon(exp.paidBy);
    paise[payer] = (paise[payer] || 0) + total;

    const details = {};
    for (const [k, v] of Object.entries(toPlainObject(exp.splitDetails))) details[canon(k)] = v;

    let shares;
    if (exp.splitType === 'percentage') {
      shares = allocate(total, members.map((m) => Number(details[m]) || 0));
    } else if (exp.splitType === 'value') {
      shares = members.map((m) => valuePaise(exp, details[m]));
    } else {
      // equal: only the listed participants (default: everyone)
      const listed = (exp.participants || []).map(canon).filter((p) => members.includes(p));
      const included = listed.length ? listed : members;
      shares = allocate(total, members.map((m) => (included.includes(m) ? 1 : 0)));
    }
    members.forEach((m, i) => { paise[m] -= shares[i]; });
  }

  const result = {};
  for (const [name, value] of Object.entries(paise)) result[name] = fromPaise(value);
  return result;
};
