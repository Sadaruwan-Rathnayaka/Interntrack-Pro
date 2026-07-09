import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Activity from '../models/Activity.js';

// JWT generator
const generateToken = (id) => {
  return jwt.sign(
    { id }, 
    process.env.JWT_SECRET || 'supersecretkeyshouldbechangeinproduction12345', 
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
  const { name, email, password, role, university, avatar } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      res.status(400);
      throw new Error('User email already registered');
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'intern',
      university,
      avatar
    });

    if (user) {
      // Log System Activity
      await Activity.create({
        userName: user.name,
        action: 'joined as an',
        target: user.role === 'coordinator' ? 'Coordinator' : user.role === 'supervisor' ? 'Supervisor' : 'Intern',
        type: 'intern_join'
      });

      res.status(201).json({
        success: true,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        designation: user.designation,
        department: user.department,
        university: user.university,
        avatar: user.avatar,
        token: generateToken(user._id)
      });
    } else {
      res.status(400);
      throw new Error('Invalid user details provided');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const authUser = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        success: true,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        designation: user.designation,
        department: user.department,
        university: user.university,
        avatar: user.avatar,
        token: generateToken(user._id)
      });
    } else {
      res.status(401);
      throw new Error('Invalid email or password');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      res.json({
        success: true,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        designation: user.designation,
        department: user.department,
        university: user.university,
        avatar: user.avatar
      });
    } else {
      res.status(404);
      throw new Error('User profile not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get all interns
// @route   GET /api/auth/interns
// @access  Private
export const getInterns = async (req, res, next) => {
  try {
    const interns = await User.find({ role: 'intern' }).select('-password');
    res.json({
      success: true,
      count: interns.length,
      data: interns
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all supervisors
// @route   GET /api/auth/supervisors
// @access  Private
export const getSupervisors = async (req, res, next) => {
  try {
    const supervisors = await User.find({ role: 'supervisor' }).select('-password');
    res.json({
      success: true,
      count: supervisors.length,
      data: supervisors
    });
  } catch (error) {
    next(error);
  }
};

import path from 'path';
import fsModule from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import { v2 as cloudinary } from 'cloudinary';

// @desc    Upload avatar
// @route   PUT /api/auth/profile/avatar
// @access  Private
export const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a file' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Delete old avatar if it exists
    if (user.avatar) {
      if (user.avatar.startsWith('/uploads/')) {
        // Local deletion
        const oldAvatarPath = path.join(__dirname, '../../', user.avatar);
        if (fsModule.existsSync(oldAvatarPath)) {
          fsModule.unlinkSync(oldAvatarPath);
        }
      } else if (user.avatar.includes('cloudinary.com') && process.env.CLOUDINARY_CLOUD_NAME) {
        // Cloudinary deletion
        const urlParts = user.avatar.split('/');
        const filename = urlParts[urlParts.length - 1];
        const publicId = `interntrack-avatars/${filename.split('.')[0]}`;
        await cloudinary.uploader.destroy(publicId).catch(err => console.error('Cloudinary delete error:', err));
      }
    }

    // req.file.path is absolute Cloudinary URL if using CloudinaryStorage
    // req.file.filename is the local filename if using diskStorage
    const avatarUrl = req.file.path || `/uploads/profile-images/${req.file.filename}`;
    user.avatar = avatarUrl;
    await user.save();

    res.json({
      success: true,
      message: 'Avatar uploaded successfully',
      avatarUrl
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove avatar
// @route   DELETE /api/auth/profile/avatar
// @access  Private
export const removeAvatar = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Delete old avatar if it exists
    if (user.avatar) {
      if (user.avatar.startsWith('/uploads/')) {
        const oldAvatarPath = path.join(__dirname, '../../', user.avatar);
        if (fsModule.existsSync(oldAvatarPath)) {
          fsModule.unlinkSync(oldAvatarPath);
        }
      } else if (user.avatar.includes('cloudinary.com') && process.env.CLOUDINARY_CLOUD_NAME) {
        const urlParts = user.avatar.split('/');
        const filename = urlParts[urlParts.length - 1];
        const publicId = `interntrack-avatars/${filename.split('.')[0]}`;
        await cloudinary.uploader.destroy(publicId).catch(err => console.error('Cloudinary delete error:', err));
      }
    }

    user.avatar = ''; // Empty string means use initials fallback
    await user.save();

    res.json({
      success: true,
      message: 'Avatar removed successfully'
    });
  } catch (error) {
    next(error);
  }
};
