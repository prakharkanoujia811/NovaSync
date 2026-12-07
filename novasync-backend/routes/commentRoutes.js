import express from 'express';
import { getCommentsByGroup, addComment, deleteComment } from '../controllers/commentController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/:groupId', protect, getCommentsByGroup);
router.post('/:groupId', protect, addComment);
router.delete('/:id', protect, deleteComment);

export default router;
