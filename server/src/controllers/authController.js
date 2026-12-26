import User from '../models/User.js';
import { ApiError, assert } from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

/** POST /api/auth/register — create a customer account and log them in. */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone = '', address = '' } = req.body;

  assert(name && name.trim().length >= 2, 400, 'Please provide your full name');
  assert(/^\S+@\S+\.\S+$/.test(email || ''), 400, 'Please provide a valid email address');
  assert(password && password.length >= 6, 400, 'Password must be at least 6 characters');

  const exists = await User.findOne({ email: email.toLowerCase() });
  assert(!exists, 409, 'An account with this email already exists — try logging in');

  const user = await User.create({ name, email, password, phone, address });

  res.status(201).json({
    success: true,
    token: user.signToken(),
    user: user.toSafeJSON(),
  });
});

/** POST /api/auth/login — verify credentials and return a JWT. */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // typeof guards: after mongo-sanitize strips operator objects the value can
  // arrive as {} — so we also verify we actually got plain strings.
  assert(
    typeof email === 'string' && typeof password === 'string' && email.trim() && password,
    400,
    'Email and password are required'
  );

  // password has select:false so it must be requested explicitly
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Incorrect email or password');
  }

  res.json({
    success: true,
    token: user.signToken(),
    user: user.toSafeJSON(),
  });
});

/** GET /api/auth/me — current profile (used to hydrate the client on refresh). */
export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user.toSafeJSON() });
});
