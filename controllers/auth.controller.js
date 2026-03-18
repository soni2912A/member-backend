// const bcrypt = require('bcryptjs');
// const jwt    = require('jsonwebtoken');
// const User   = require('../models/User');

// // Login 
// exports.login = async (req, res) => {
//   try {
//     const { email, password } = req.body;
//     if (!email || !password)
//       return res.status(400).json({ success: false, message: 'Email and password are required' });

//     const user = await User.findOne({ where: { email } });
//     if (!user)
//       return res.status(401).json({ success: false, message: 'Invalid credentials' });

//     if (!user.isActive)
//       return res.status(403).json({ success: false, message: 'Your account is deactivated. Contact admin.' });

//     if (!['sales', 'marketing'].includes(user.role))
//       return res.status(403).json({ success: false, message: 'This portal is for team members only' });

//     const valid = await bcrypt.compare(password, user.password);
//     if (!valid)
//       return res.status(401).json({ success: false, message: 'Invalid credentials' });

//     const token = jwt.sign(
//       { id: user.id, role: user.role },
//       process.env.JWT_SECRET,
//       { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
//     );

//     const { password: _, ...userData } = user.toJSON();
//     res.json({ success: true, token, data: userData });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// // Get Profile 
// exports.getProfile = async (req, res) => {
//   res.json({ success: true, data: req.user });
// };

// // name & phone 
// exports.updateProfile = async (req, res) => {
//   try {
//     const { name, phone } = req.body;
//     const user = await User.findByPk(req.user.id);
//     await user.update({ name, phone });
//     const { password: _, ...updated } = user.toJSON();
//     res.json({ success: true, data: updated, message: 'Profile updated' });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };




// exports.changePassword = async (req, res) => {
//   try {
//     const { oldPassword, newPassword } = req.body;
//     if (!oldPassword || !newPassword)
//       return res.status(400).json({ success: false, message: 'Both old and new passwords are required' });

//     const user  = await User.findByPk(req.user.id);
//     const valid = await bcrypt.compare(oldPassword, user.password);
//     if (!valid)
//       return res.status(400).json({ success: false, message: 'Old password is incorrect' });

//     const hashed = await bcrypt.hash(newPassword, 12);
//     await user.update({ password: hashed });
//     res.json({ success: true, message: 'Password changed successfully' });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };



const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const User   = require('../models/User');

// Login 
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password are required' });

    const user = await User.findOne({ where: { email } });
    if (!user)
      return res.status(401).json({ success: false, message: 'Invalid credentials' });

    if (!user.isActive)
      return res.status(403).json({ success: false, message: 'Your account is deactivated. Contact admin.' });

    if (!['sales', 'marketing', 'member'].includes(user.role))
      return res.status(403).json({ success: false, message: 'This portal is for team members only' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid)
      return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    const { password: _, ...userData } = user.toJSON();
    res.json({ success: true, token, data: userData });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get Profile 
exports.getProfile = async (req, res) => {
  res.json({ success: true, data: req.user });
};

// name & phone 
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    const user = await User.findByPk(req.user.id);
    await user.update({ name, phone });
    const { password: _, ...updated } = user.toJSON();
    res.json({ success: true, data: updated, message: 'Profile updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};




exports.changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword)
      return res.status(400).json({ success: false, message: 'Both old and new passwords are required' });

    const user  = await User.findByPk(req.user.id);
    const valid = await bcrypt.compare(oldPassword, user.password);
    if (!valid)
      return res.status(400).json({ success: false, message: 'Old password is incorrect' });

    const hashed = await bcrypt.hash(newPassword, 12);
    await user.update({ password: hashed });
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};