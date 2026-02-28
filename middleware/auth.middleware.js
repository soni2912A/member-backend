const jwt  = require('jsonwebtoken');
const User = require('../models/User');

//  Verify JWT Token 
const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ success: false, message: 'No token provided' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user    = await User.findByPk(decoded.id, { attributes: { exclude: ['password'] } });

    if (!user || !user.isActive)
      return res.status(401).json({ success: false, message: 'Account not found or deactivated' });

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Token invalid or expired' });
  }
};

// Restrict to Specific Roles 
const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return res.status(403).json({ success: false, message: `Access denied. Required: ${roles.join(' or ')}` });
  next();
};

module.exports = { auth, requireRole };