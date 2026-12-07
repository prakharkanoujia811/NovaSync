import Expense from '../models/Expense.js';
import { calculateMinTransactions } from '../utils/settlementLogic.js';
import { validateExpenseInput } from '../utils/expenseValidation.js';
import Group from '../models/Group.js';
import { requireGroupMember, isGroupMember } from '../middleware/groupAccess.js';
import { loadGroupBalances, loadGroupContext, presentExpense, isValidId } from '../services/groupService.js';

const fail = (res, status, message) => res.status(status).json({ message, error: message });

export const addExpenseAndSettle = async (req, res) => {
  try {
    const group = await requireGroupMember(req, res, req.body.groupId);
    if (!group) return;

    const ctx = await loadGroupContext(group, []);
    const { error, data } = validateExpenseInput(req.body, ctx.labels, (label) => ctx.keyOfLabel[label]);
    if (error) return fail(res, 400, error);

    await Expense.create({ ...data, groupId: group._id });

    const { netBalances } = await loadGroupBalances(group);
    res.status(200).json({
      message: 'Expense added',
      netBalances,
      instructions: calculateMinTransactions(netBalances),
    });
  } catch (error) {
    console.error('addExpenseAndSettle error:', error);
    fail(res, 500, 'Failed to add expense.');
  }
};

export const getExpensesByGroup = async (req, res) => {
  try {
    const group = await requireGroupMember(req, res, req.params.groupId);
    if (!group) return;

    const { member, dateFrom, dateTo } = req.query;
    const filter = { groupId: group._id };

    if (dateFrom || dateTo) {
      filter.date = {};
      if (dateFrom) {
        const start = new Date(String(dateFrom));
        if (Number.isNaN(start.getTime())) return fail(res, 400, 'Invalid dateFrom');
        filter.date.$gte = start;
      }
      if (dateTo) {
        const end = new Date(String(dateTo));
        if (Number.isNaN(end.getTime())) return fail(res, 400, 'Invalid dateTo');
        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }

    const expenses = await Expense.find(filter).sort({ date: 1, createdAt: 1 });
    const ctx = await loadGroupContext(group, expenses);
    let resolved = expenses.map((exp) => presentExpense(exp, ctx));

    if (typeof member === 'string' && member.trim()) {
      const filterName = member.trim().toLowerCase();
      resolved = resolved.filter((exp) => exp.paidBy.toLowerCase() === filterName);
    }
    res.status(200).json(resolved);
  } catch (error) {
    console.error('getExpensesByGroup error:', error);
    fail(res, 500, 'Failed to load expenses.');
  }
};

export const deleteExpense = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return fail(res, 404, 'Expense not found');
    const expense = await Expense.findById(req.params.id);
    const group = expense && (await Group.findById(expense.groupId));
    if (!expense || !group || !isGroupMember(group, req.user)) return fail(res, 404, 'Expense not found');
    await expense.deleteOne();
    res.status(200).json({ message: 'Expense deleted successfully' });
  } catch (error) {
    console.error('deleteExpense error:', error);
    fail(res, 500, 'Failed to delete expense.');
  }
};

export const getNetBalances = async (req, res) => {
  try {
    const group = await requireGroupMember(req, res, req.params.groupId);
    if (!group) return;
    const { netBalances } = await loadGroupBalances(group);
    res.status(200).json({ netBalances });
  } catch (error) {
    console.error('getNetBalances error:', error);
    fail(res, 500, 'Failed to compute balances.');
  }
};

export const getSettlement = async (req, res) => {
  try {
    const group = await requireGroupMember(req, res, req.params.groupId);
    if (!group) return;
    const { netBalances } = await loadGroupBalances(group);
    res.status(200).json({ netBalances, instructions: calculateMinTransactions(netBalances) });
  } catch (error) {
    console.error('getSettlement error:', error);
    fail(res, 500, 'Failed to compute settlement.');
  }
};
