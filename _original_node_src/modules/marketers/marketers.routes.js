const express = require('express');
const { z } = require('zod');
const prisma = require('../../config/prisma');
const asyncHandler = require('../../common/asyncHandler');
const { requireAuth, requireRoles } = require('../../middlewares/auth');
const { send } = require('../_helpers');

const router = express.Router();

router.get('/', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), asyncHandler(async (_req, res) => {
  const items = await prisma.marketerProfile.findMany({ include: { user: true }, orderBy: { createdAt: 'desc' } });
  send(res, 'Marketers loaded', items);
}));

router.post('/', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN'), asyncHandler(async (req, res) => {
  const schema = z.object({
    fullName: z.string().min(3),
    email: z.string().email(),
    commissionRate: z.coerce.number().min(1).max(100),
    code: z.string().min(3)
  });
  const data = schema.parse(req.body);
  const user = await prisma.user.create({
    data: {
      fullName: data.fullName,
      email: data.email,
      role: 'MARKETER',
      status: 'ACTIVE',
      isEmailVerified: true
    }
  });
  const marketer = await prisma.marketerProfile.create({
    data: {
      userId: user.id,
      code: data.code.toUpperCase(),
      commissionRate: data.commissionRate
    },
    include: { user: true }
  });
  send(res, 'Marketer created', marketer, undefined, 201);
}));

router.patch('/:id', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN'), asyncHandler(async (req, res) => {
  const schema = z.object({
    commissionRate: z.coerce.number().min(1).max(100).optional(),
    isActive: z.boolean().optional()
  });
  const item = await prisma.marketerProfile.update({ where: { id: req.params.id }, data: schema.parse(req.body), include: { user: true } });
  send(res, 'Marketer updated', item);
}));

module.exports = router;
