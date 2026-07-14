const express = require('express');
const { z } = require('zod');
const prisma = require('../../config/prisma');
const asyncHandler = require('../../common/asyncHandler');
const { requireAuth, requireRoles } = require('../../middlewares/auth');
const { send } = require('../_helpers');

const router = express.Router();

router.get('/alerts', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), asyncHandler(async (_req, res) => {
  const items = await prisma.product.findMany({
    where: { OR: [{ stock: { lte: 0 } }, { stock: { lte: prisma.product.fields?.lowStockThreshold || 999999 } }] },
    include: { category: true },
    orderBy: { stock: 'asc' }
  });
  send(res, 'Inventory alerts loaded', items);
}));

router.get('/', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), asyncHandler(async (_req, res) => {
  const items = await prisma.product.findMany({ include: { category: true }, orderBy: { stock: 'asc' } });
  send(res, 'Inventory loaded', items);
}));

router.patch('/:id', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), asyncHandler(async (req, res) => {
  const data = z.object({ stock: z.number().int().min(0), lowStockThreshold: z.number().int().min(0).optional() }).parse(req.body);
  const item = await prisma.product.update({ where: { id: req.params.id }, data });
  send(res, 'Inventory updated', item);
}));

module.exports = router;
