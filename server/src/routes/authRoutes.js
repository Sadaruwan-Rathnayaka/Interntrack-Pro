import express from 'express';
import { 
  registerUser, 
  authUser, 
  getUserProfile, 
  getInterns,
  getSupervisors,
  uploadAvatar,
  removeAvatar
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', authUser);
router.get('/profile', protect, getUserProfile);
router.put('/profile/avatar', protect, upload.single('avatar'), uploadAvatar);
router.delete('/profile/avatar', protect, removeAvatar);
router.get('/interns', protect, getInterns);
router.get('/supervisors', protect, getSupervisors);

export default router;
