import { connectDB } from './src/config/db.js';
import User from './src/models/User.js';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const testGetProjects = async () => {
  await connectDB();
  const user = await User.findOne({ role: 'intern' });
  if (!user) {
    console.log('User not found');
    process.exit(1);
  }

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'supersecretkeyshouldbechangeinproduction12345', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });

  console.log('Generated token:', token);
  console.log('Sending GET /api/projects...');

  try {
    const response = await fetch('http://localhost:5000/api/projects', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();
    console.log('Status:', response.status);
    console.log('Response:', data);
  } catch (err) {
    console.error('Fetch error:', err.message);
  }

  process.exit(0);
};

testGetProjects();
