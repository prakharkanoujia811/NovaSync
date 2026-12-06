import express from 'express';
import { registerUser, loginUser, logoutUser, getMe, getAllUsers } from '../controllers/authController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/me', protect, getMe);
router.get('/users', protect, getAllUsers);
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);

export default router;