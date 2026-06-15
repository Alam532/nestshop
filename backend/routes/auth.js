const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { sendOtpEmail } = require('../utils/sendEmail');
const router = express.Router();

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: 'Too many attempts, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

const otpLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 5,
  message: { message: 'Too many OTP requests, please wait 5 minutes' },
  standardHeaders: true,
  legacyHeaders: false,
});

const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

// Register — send OTP, don't return token yet
router.post('/register', authLimiter, async (req, res) => {
  try {
    const { name, email, password, role, storeName, storeDescription, phone, address } = req.body;
    if (!name || !email || !password || !role) return res.status(400).json({ message: 'All required fields must be filled' });

    const exists = await User.findOne({ email });
    if (exists && exists.isVerified) return res.status(400).json({ message: 'Email already registered' });

    if (!['buyer', 'seller'].includes(role)) return res.status(400).json({ message: 'Invalid role' });

    const otp = generateOtp();
    const hashedOtp = await bcrypt.hash(otp, 10);
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    if (exists && !exists.isVerified) {
      // update existing unverified user
      exists.name = name;
      exists.password = password;
      exists.role = role;
      exists.storeName = storeName || '';
      exists.storeDescription = storeDescription || '';
      exists.phone = phone || '';
      exists.address = address || '';
      exists.otp = hashedOtp;
      exists.otpExpiry = otpExpiry;
      await exists.save();
    } else {
      await User.create({ name, email, password, role, storeName, storeDescription, phone, address, isVerified: false, otp: hashedOtp, otpExpiry });
    }

    await sendOtpEmail(email, otp, name);
    res.status(201).json({ message: 'OTP sent to your email', email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Verify OTP
router.post('/verify-otp', otpLimiter, async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ message: 'Email and OTP are required' });

    const user = await User.findOne({ email, isVerified: false });
    if (!user) return res.status(400).json({ message: 'No pending verification for this email' });

    if (!user.otp || !user.otpExpiry || user.otpExpiry < new Date()) {
      return res.status(400).json({ message: 'OTP has expired, please request a new one' });
    }

    const isMatch = await bcrypt.compare(otp, user.otp);
    if (!isMatch) return res.status(400).json({ message: 'Invalid OTP' });

    user.isVerified = true;
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    res.json({
      _id: user._id, name: user.name, email: user.email, role: user.role,
      avatar: user.avatar, storeName: user.storeName,
      token: generateToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Resend OTP
router.post('/resend-otp', otpLimiter, async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email, isVerified: false });
    if (!user) return res.status(400).json({ message: 'No pending verification for this email' });

    const otp = generateOtp();
    user.otp = await bcrypt.hash(otp, 10);
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendOtpEmail(email, otp, user.name);
    res.json({ message: 'New OTP sent to your email' });
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Login
router.post('/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (!user.isVerified) {
      return res.status(403).json({ message: 'Please verify your email first', email, needsVerification: true });
    }
    res.json({
      _id: user._id, name: user.name, email: user.email, role: user.role,
      avatar: user.avatar, storeName: user.storeName,
      token: generateToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

router.get('/me', protect, async (req, res) => {
  res.json(req.user);
});

router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const { name, phone, address, storeName, storeDescription, avatar } = req.body;
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (address) user.address = address;
    if (storeName) user.storeName = storeName;
    if (storeDescription) user.storeDescription = storeDescription;
    if (avatar) user.avatar = avatar;
    await user.save();
    res.json({ _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, storeName: user.storeName, phone: user.phone, address: user.address });
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

module.exports = router;
