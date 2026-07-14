const express = require('express');
const { z } = require('zod');
const prisma = require('../../config/prisma');
const asyncHandler = require('../../common/asyncHandler');
const { requireAuth, requireRoles } = require('../../middlewares/auth');
const { send } = require('../_helpers');

const router = express.Router();

router.post('/', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), asyncHandler(async (req, res) => {
  const data = z.object({
    productId: z.string().min(2),
    name: z.string().min(2),
    value: z.string().min(1),
    sku: z.string().min(2),
    stock: z.number().int().min(0).optional(),
    priceOffset: z.coerce.number().optional()
  }).parse(req.body);
  const item = await prisma.productVariant.create({ data });
  send(res, 'Variant created', item, undefined, 201);
}));

module.exports = router;
