const express = require('express');
const { z } = require('zod');
const prisma = require('../../config/prisma');
const asyncHandler = require('../../common/asyncHandler');
const { requireAuth } = require('../../middlewares/auth');
const { send } = require('../_helpers');

const router = express.Router();
const schema = z.object({
  label: z.string().min(2),
  fullName: z.string().min(3),
  phone: z.string().min(6),
  city: z.string().min(2),
  area: z.string().optional(),
  street: z.string().min(3),
  building: z.string().optional(),
  notes: z.string().optional(),
  isDefault: z.boolean().optional()
});

router.get('/', requireAuth, asyncHandler(async (req, res) => {
  const items = await prisma.address.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' } });
  send(res, 'Addresses loaded', items);
}));

router.post('/', requireAuth, asyncHandler(async (req, res) => {
  const data = schema.parse(req.body);
  if (data.isDefault) {
    await prisma.address.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } });
  }
  const item = await prisma.address.create({ data: { ...data, userId: req.user.id } });
  send(res, 'Address created', item, undefined, 201);
}));

router.patch('/:id', requireAuth, asyncHandler(async (req, res) => {
  const data = schema.partial().parse(req.body);
  if (data.isDefault) {
    await prisma.address.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } });
  }
  const item = await prisma.address.update({ where: { id: req.params.id }, data });
  send(res, 'Address updated', item);
}));

router.delete('/:id', requireAuth, asyncHandler(async (req, res) => {
  await prisma.address.delete({ where: { id: req.params.id } });
  send(res, 'Address deleted');
}));

module.exports = router;
