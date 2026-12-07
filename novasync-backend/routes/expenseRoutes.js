import express from 'express';
import { addExpenseAndSettle, getSettlement, getExpensesByGroup, deleteExpense, getNetBalances } from '../controllers/expenseController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, addExpenseAndSettle);
router.get('/:groupId/balances', protect, getNetBalances);
router.get('/:groupId/settle', protect, getSettlement);
router.get('/:groupId', protect, getExpensesByGroup);
router.delete('/:id', protect, deleteExpense);

export default router;