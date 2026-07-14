const express = require('express');
const { z } = require('zod');
const prisma = require('../../config/prisma');
const asyncHandler = require('../../common/asyncHandler');
const { requireAuth, requireRoles } = require('../../middlewares/auth');
const { send } = require('../_helpers');

const router = express.Router();

router.get('/profile', requireAuth, asyncHandler(async (req, res) => {
  send(res, 'Profile loaded', req.user);
}));

router.patch('/profile', requireAuth, asyncHandler(async (req, res) => {
  const schema = z.object({
    fullName: z.string().min(3).optional(),
    phone: z.string().optional()
  });
  const data = schema.parse(req.body);
  const updated = await prisma.user.update({ where: { id: req.user.id }, data });
  send(res, 'Profile updated', updated);
}));

router.get('/', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), asyncHandler(async (_req, res) => {
  const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
  send(res, 'Users loaded', users);
}));

module.exports = router;
