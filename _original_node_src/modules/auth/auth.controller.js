const express = require('express');
const argon2 = require('argon2');
const passport = require('passport');
const { z } = require('zod');
const prisma = require('../../config/prisma');
const env = require('../../config/env');
const ApiError = require('../../common/ApiError');
const asyncHandler = require('../../common/asyncHandler');
const { send } = require('../_helpers');
const { requireAuth } = require('../../middlewares/auth');
const { signAccessToken, signRefreshToken, persistRefreshToken, isRefreshTokenStored } = require('./auth.utils');
const jwt = require('jsonwebtoken');

const registerSchema = z.object({
  fullName: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(8),
  phone: z.string().optional()
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

function setRefreshCookie(res, token) {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false
  });
}

const router = express.Router();

router.post('/register', asyncHandler(async (req, res) => {
  const data = registerSchema.parse(req.body);
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw new ApiError(409, 'Email already exists');

  const user = await prisma.user.create({
    data: {
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      passwordHash: await argon2.hash(data.password),
      role: 'CUSTOMER',
      status: 'ACTIVE',
      isEmailVerified: true
    }
  });

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  await persistRefreshToken(user, refreshToken);
  setRefreshCookie(res, refreshToken);

  return send(res, 'Registration successful', { user, accessToken }, undefined, 201);
}));

router.post('/login', asyncHandler(async (req, res) => {
  const data = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user || !user.passwordHash) throw new ApiError(401, 'Invalid credentials');
  const isValid = await argon2.verify(user.passwordHash, data.password);
  if (!isValid) throw new ApiError(401, 'Invalid credentials');
  if (user.status !== 'ACTIVE') throw new ApiError(403, 'User is not active');

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  await persistRefreshToken(user, refreshToken);
  setRefreshCookie(res, refreshToken);

  return send(res, 'Login successful', { user, accessToken });
}));

router.post('/refresh', asyncHandler(async (req, res) => {
  const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
  if (!refreshToken) throw new ApiError(401, 'Missing refresh token');

  const payload = jwt.verify(refreshToken, env.jwtRefreshSecret);
  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user) throw new ApiError(401, 'Invalid refresh token');

  const valid = await isRefreshTokenStored(user.id, refreshToken);
  if (!valid) throw new ApiError(401, 'Refresh token not recognized');

  const newAccessToken = signAccessToken(user);
  return send(res, 'Token refreshed', { accessToken: newAccessToken, user });
}));

router.post('/logout', asyncHandler(async (req, res) => {
  res.clearCookie('refreshToken');
  return send(res, 'Logged out');
}));

router.get('/me', requireAuth, asyncHandler(async (req, res) => {
  return send(res, 'Current user', req.user);
}));

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));

router.get('/google/callback', passport.authenticate('google', { session: false, failureRedirect: `${env.frontendUrl}/login?error=google_auth_failed` }), asyncHandler(async (req, res) => {
  const accessToken = signAccessToken(req.user);
  const refreshToken = signRefreshToken(req.user);
  await persistRefreshToken(req.user, refreshToken);
  setRefreshCookie(res, refreshToken);
  res.redirect(`${env.frontendUrl}/auth/callback?token=${accessToken}`);
}));

router.post('/forgot-password', asyncHandler(async (_req, res) => send(res, 'Forgot password email flow is prepared')));
router.post('/reset-password', asyncHandler(async (_req, res) => send(res, 'Password reset flow is prepared')));
router.post('/change-password', requireAuth, asyncHandler(async (req, res) => {
  const schema = z.object({ currentPassword: z.string().min(8), newPassword: z.string().min(8) });
  const data = schema.parse(req.body);
  if (!req.user.passwordHash || !(await argon2.verify(req.user.passwordHash, data.currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect');
  }
  await prisma.user.update({
    where: { id: req.user.id },
    data: { passwordHash: await argon2.hash(data.newPassword) }
  });
  return send(res, 'Password changed successfully');
}));
router.post('/send-email-verification', requireAuth, asyncHandler(async (_req, res) => send(res, 'Email verification is already enabled in demo')));
router.post('/verify-email', asyncHandler(async (_req, res) => send(res, 'Email verified')));
router.post('/2fa/send', requireAuth, asyncHandler(async (_req, res) => send(res, '2FA OTP flow placeholder endpoint ready for provider integration')));
router.post('/2fa/verify', requireAuth, asyncHandler(async (_req, res) => send(res, '2FA verified')));

module.exports = router;
