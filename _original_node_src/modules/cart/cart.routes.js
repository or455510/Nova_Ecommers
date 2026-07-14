const express = require('express');
const { z } = require('zod');
const prisma = require('../../config/prisma');
const asyncHandler = require('../../common/asyncHandler');
const { requireAuth } = require('../../middlewares/auth');
const { send } = require('../_helpers');

const router = express.Router();
const schema = z.object({ productId: z.string().min(2), quantity: z.number().int().min(1) });

router.get('/', requireAuth, asyncHandler(async (req, res) => {
  const items = await prisma.cartItem.findMany({
    where: { userId: req.user.id },
    include: { product: { include: { images: true, category: true } } },
    orderBy: { createdAt: 'desc' }
  });
  const subtotal = items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
  send(res, 'Cart loaded', items, { subtotal });
}));

router.post('/', requireAuth, asyncHandler(async (req, res) => {
  const data = schema.parse(req.body);
  const item = await prisma.cartItem.upsert({
    where: { userId_productId: { userId: req.user.id, productId: data.productId } },
    update: { quantity: data.quantity },
    create: { userId: req.user.id, productId: data.productId, quantity: data.quantity }
  });
  send(res, 'Cart updated', item, undefined, 201);
}));

router.patch('/:productId', requireAuth, asyncHandler(async (req, res) => {
  const data = z.object({ quantity: z.number().int().min(1) }).parse(req.body);
  const item = await prisma.cartItem.update({
    where: { userId_productId: { userId: req.user.id, productId: req.params.productId } },
    data: { quantity: data.quantity }
  });
  send(res, 'Cart item quantity updated', item);
}));

router.delete('/:productId', requireAuth, asyncHandler(async (req, res) => {
  await prisma.cartItem.delete({ where: { userId_productId: { userId: req.user.id, productId: req.params.productId } } });
  send(res, 'Cart item removed');
}));

module.exports = router;
