const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const { cache, DOCTORS_CACHE_KEY } = require('../utils/cache');

function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
}

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
  };
}

const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body || {};

    if (!password || String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password is required and must be at least 6 characters.',
      });
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);

    // Explicitly enforce role: 'patient' regardless of client payload (Task 3 rule)
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: 'patient',
    });

    return res.status(201).json({
      success: true,
      message: 'Patient registered successfully.',
      token: signToken(user),
      user: serializeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

const registerDoctor = async (req, res, next) => {
  let createdUser = null;
  try {
    const { name, email, password, phone, specialization, consultationFee } =
      req.body || {};

    if (!password || String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password is required and must be at least 6 characters.',
      });
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);

    createdUser = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: 'doctor',
    });

    const doctor = await Doctor.create({
      name,
      specialization,
      consultationFee: Number(consultationFee),
      isAvailable: true,
    });

    cache.del(DOCTORS_CACHE_KEY);

    return res.status(201).json({
      success: true,
      message: 'Doctor registered successfully.',
      token: signToken(createdUser),
      user: serializeUser(createdUser),
      doctor,
    });
  } catch (err) {
    if (createdUser) {
      await User.findByIdAndDelete(createdUser._id).catch(() => {});
    }
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select(
      '+password'
    );
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await bcrypt.compare(String(password), user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    return res.status(200).json({
      success: true,
      token: signToken(user),
      user: serializeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, registerDoctor, login };
