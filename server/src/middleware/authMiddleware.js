import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Route protection guard
export const protect = async (req, res, next) => {
  let token;

  // Verify headers format
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Split header
      token = req.headers.authorization.split(' ')[1];

      // Decode JWT token payload
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretkeyshouldbechangeinproduction12345');

      // Attach matching user document to requests
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Not authorized, user not found' });
      }

      next();
    } catch (error) {
      console.error('JWT Token Verification Error:', error);
      res.status(401).json({ success: false, message: 'Not authorized, token validation failed' });
    }
  }

  if (!token) {
    res.status(401).json({ success: false, message: 'Not authorized, no session token provided' });
  }
};

// Role authorization filter
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `User role '${req.user?.role || 'unknown'}' is not authorized to access this route` 
      });
    }
    next();
  };
};
