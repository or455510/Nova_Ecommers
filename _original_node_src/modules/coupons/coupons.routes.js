const express = require('express');
const { z } = require('zod');
const prisma = require('../../config/prisma');
const asyncHandler = require('../../common/asyncHandler');
const { requireAuth, requireRoles } = require('../../middlewares/auth');
const { send } = require('../_helpers');

const router = express.Router();

const schema = z.object({
  code: z.string().min(2),
  name: z.string().min(2),
  description: z.string().optional(),
  type: z.enum(['PERCENTAGE', 'FIXED']),
  value: z.coerce.number().nonnegative(),
  minimumAmount: z.coerce.number().nonnegative().optional(),
  usageLimit: z.coerce.number().int().positive().optional(),
  startsAt: z.string().datetime().optional(),
  endsAt: z.string().datetime().optional(),
  status: z.enum(['ACTIVE', 'DISABLED', 'EXPIRED']).optional()
});

router.get('/', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), asyncHandler(async (_req, res) => {
  const items = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
  send(res, 'Coupons loaded', items);
}));

router.get('/validate/:code', asyncHandler(async (req, res) => {
  const coupon = await prisma.coupon.findUnique({ where: { code: req.params.code.toUpperCase() } });
  send(res, 'Coupon validation result', coupon);
}));

router.post('/', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN'), asyncHandler(async (req, res) => {
  const data = schema.parse(req.body);
  const item = await prisma.coupon.create({
    data: {
      ...data,
      code: data.code.toUpperCase(),
      startsAt: data.startsAt ? new Date(data.startsAt) : undefined,
      endsAt: data.endsAt ? new Date(data.endsAt) : undefined
    }
  });
  send(res, 'Coupon created', item, undefined, 201);
}));

router.patch('/:id', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN'), asyncHandler(async (req, res) => {
  const data = schema.partial().parse(req.body);
  const item = await prisma.coupon.update({
    where: { id: req.params.id },
    data: {
      ...data,
      code: data.code ? data.code.toUpperCase() : undefined,
      startsAt: data.startsAt ? new Date(data.startsAt) : undefined,
      endsAt: data.endsAt ? new Date(data.endsAt) : undefined
    }
  });
  send(res, 'Coupon updated', item);
}));

router.delete('/:id', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN'), asyncHandler(async (req, res) => {
  await prisma.coupon.delete({ where: { id: req.params.id } });
  send(res, 'Coupon deleted');
}));

module.exports = router;
