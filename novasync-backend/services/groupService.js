import mongoose from 'mongoose';
import Expense from '../models/Expense.js';
import User from '../models/User.js';
import { computeBalances } from '../utils/balances.js';
import { amountPaise, valuePaise } from '../utils/expenseStorage.js';
import { fromPaise } from '../utils/money.js';

const ID_PATTERN = /^[0-9a-fA-F]{24}$/;

export const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const isValidId = (id) => mongoose.isValidObjectId(id);

async function namesById(ids) {
  const unique = [...new Set(ids.filter((s) => typeof s === 'string' && ID_PATTERN.test(s)))];
  if (unique.length === 0) return {};
  const users = await User.find({ _id: { $in: unique } }).select('name');
  const map = {};
  users.forEach((u) => { map[u._id.toString()] = u.name; });
  return map;
}

// Give each member a unique display label: a second "Alice" becomes "Alice (2)".
export const uniqueLabels = (names) => {
  const seen = new Map();
  return names.map((n) => {
    const base = n.trim() || 'Member';
    const count = (seen.get(base.toLowerCase()) || 0) + 1;
    seen.set(base.toLowerCase(), count);
    return count === 1 ? base : `${base} (${count})`;
  });
};

/**
 * Work out who is in a group.
 *  - Groups with memberIds are keyed by user id; the labels shown in the UI are made unique,
 *    so two users named "Alice" no longer collide.
 *  - Older groups (names only) are keyed by name, as before.
 * `canon` maps anything an expense might hold (key, label, legacy id) to a member key.
 */
export async function getGroupMembers(group) {
  const hasIds = group.memberIds && group.memberIds.length > 0;
  let keys;
  let labels;

  if (hasIds) {
    keys = group.memberIds.map((id) => id.toString());
    const names = await namesById(keys);
    labels = uniqueLabels(keys.map((k, i) => names[k] || group.members?.[i] || 'Unknown'));
  } else {
    const raw = group.members || [];
    const names = await namesById(raw);
    labels = raw.map((m) => names[m] || m);
    keys = labels;
  }

  const labelOf = Object.fromEntries(keys.map((k, i) => [k, labels[i]]));
  const keyOfLabel = Object.fromEntries(keys.map((k, i) => [labels[i], k]));
  const keySet = new Set(keys);

  const canonWith = (idToName) => {
    const canon = (s) => {
      if (keySet.has(s)) return s;
      if (keyOfLabel[s]) return keyOfLabel[s];
      const name = idToName[s];
      if (name && (keySet.has(name) || keyOfLabel[name])) return keySet.has(name) ? name : keyOfLabel[name];
      return s;
    };
    return canon;
  };

  return { keys, labels, labelOf, keyOfLabel, canonWith };
}

const detailKeys = (exp) => {
  if (!exp.splitDetails) return [];
  return exp.splitDetails instanceof Map ? [...exp.splitDetails.keys()] : Object.keys(exp.splitDetails);
};

export const expenseStrings = (expenses) => {
  const out = new Set();
  expenses.forEach((e) => {
    out.add(e.paidBy);
    detailKeys(e).forEach((k) => out.add(k));
    (e.participants || []).forEach((p) => out.add(p));
  });
  return out;
};

// Group as returned by the API: `members` holds the unique display labels.
// `myLabel` is the viewer's own entry in `members`, so the UI never has to guess by name.
export async function resolveGroupMembers(group, viewer) {
  const doc = group.toObject ? group.toObject() : { ...group };
  const { labels, labelOf } = await getGroupMembers(group);
  doc.members = labels;
  if (viewer) {
    const byId = labelOf[viewer._id.toString()];
    const byName = labels.find((l) => l.toLowerCase() === (viewer.name || '').toLowerCase());
    doc.myLabel = byId || byName || null;
  }
  return doc;
}

// Everything the balance/settlement/ledger endpoints need for one group.
export async function loadGroupContext(group, expenses) {
  const info = await getGroupMembers(group);
  const idToName = await namesById([...expenseStrings(expenses)]);
  const canon = info.canonWith(idToName);
  const toLabel = (s) => {
    const key = canon(s);
    return info.labelOf[key] || idToName[s] || s;
  };
  return { ...info, canon, toLabel };
}

// Expense as returned by the API: names instead of ids, amounts in rupees.
export function presentExpense(exp, ctx) {
  const obj = exp.toObject ? exp.toObject() : { ...exp };
  obj.paidBy = ctx.toLabel(obj.paidBy);
  obj.amount = fromPaise(amountPaise(exp));
  if (obj.splitDetails) {
    const raw = obj.splitDetails instanceof Map ? Object.fromEntries(obj.splitDetails) : obj.splitDetails;
    obj.splitDetails = Object.fromEntries(
      Object.entries(raw).map(([k, v]) => [ctx.toLabel(k), obj.splitType === 'value' ? fromPaise(valuePaise(exp, v)) : v]),
    );
  }
  if (obj.participants) obj.participants = obj.participants.map(ctx.toLabel);
  return obj;
}

// Load a group's expenses and compute its balances (keyed by display label).
export async function loadGroupBalances(group) {
  const expenses = await Expense.find({ groupId: group._id });
  const ctx = await loadGroupContext(group, expenses);
  const byKey = computeBalances(expenses, ctx.keys, ctx.canon);
  const netBalances = {};
  for (const [key, value] of Object.entries(byKey)) netBalances[ctx.labelOf[key] || ctx.toLabel(key)] = value;
  return { ctx, expenses, netBalances };
}
