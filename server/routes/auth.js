const router = require('express').Router();
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { protect, asyncHandler } = require('../middleware/auth');

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, createdAt: u.createdAt });
const emailOk = (e) => /^\S+@\S+\.\S+$/.test(e || '');
const fail = (res, msg, code = 400) => res.status(code).json({ message: msg });

router.post('/register', asyncHandler(async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;
  if (!name?.trim()) return fail(res, 'Full name is required.');
  if (!emailOk(email)) return fail(res, 'Enter a valid email address.');
  if (!password || password.length < 6) return fail(res, 'Password must be at least 6 characters.');
  if (password !== confirmPassword) return fail(res, 'Passwords do not match.');
  if (await User.findOne({ email: email.toLowerCase() })) return fail(res, 'An account with this email already exists.', 409);
  const user = await User.create({ name, email, password });
  res.status(201).json({ token: sign(user._id), user: publicUser(user) });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!emailOk(email) || !password) return fail(res, 'Enter your email and password.');
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) return fail(res, 'Incorrect email or password.', 401);
  res.json({ token: sign(user._id), user: publicUser(user) });
}));

router.get('/me', protect, (req, res) => res.json({ user: publicUser(req.user) }));

router.put('/me', protect, asyncHandler(async (req, res) => {
  const { name, currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (name !== undefined) {
    if (!name.trim()) return fail(res, 'Full name is required.');
    user.name = name.trim();
  }
  if (newPassword) {
    if (!(await user.matchPassword(currentPassword || ''))) return fail(res, 'Current password is incorrect.');
    if (newPassword.length < 6) return fail(res, 'New password must be at least 6 characters.');
    user.password = newPassword;
  }
  await user.save();
  res.json({ user: publicUser(user) });
}));

// Development-friendly: the reset link is printed in the server console (and returned when not in production).
router.post('/forgot-password', asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!emailOk(email)) return fail(res, 'Enter a valid email address.');
  const user = await User.findOne({ email: email.toLowerCase() });
  const response = { message: 'If that email is registered, a reset link has been created.' };
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    user.resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
    user.resetTokenExpires = Date.now() + 15 * 60 * 1000;
    await user.save();
    const link = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${token}`;
    console.log('\nPassword reset link for', user.email, '\n' + link + '\n');
    if (process.env.NODE_ENV !== 'production') response.devResetLink = link;
  }
  res.json(response);
}));

router.post('/reset-password/:token', asyncHandler(async (req, res) => {
  const { password, confirmPassword } = req.body;
  if (!password || password.length < 6) return fail(res, 'Password must be at least 6 characters.');
  if (password !== confirmPassword) return fail(res, 'Passwords do not match.');
  const hash = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({ resetTokenHash: hash, resetTokenExpires: { $gt: Date.now() } });
  if (!user) return fail(res, 'This reset link is invalid or has expired.');
  user.password = password;
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();
  res.json({ message: 'Password updated. You can log in now.' });
}));

module.exports = router;
