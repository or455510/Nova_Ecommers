const express = require('express');
const { z } = require('zod');
const prisma = require('../../config/prisma');
const asyncHandler = require('../../common/asyncHandler');
const { requireAuth } = require('../../middlewares/auth');
const { send } = require('../_helpers');

const router = express.Router();

router.get('/', requireAuth, asyncHandler(async (req, res) => {
  const items = await prisma.wishlistItem.findMany({ where: { userId: req.user.id }, include: { product: { include: { images: true } } } });
  send(res, 'Wishlist loaded', items);
}));

router.post('/', requireAuth, asyncHandler(async (req, res) => {
  const schema = z.object({ productId: z.string().min(2) });
  const item = await prisma.wishlistItem.upsert({
    where: { userId_productId: { userId: req.user.id, productId: schema.parse(req.body).productId } },
    update: {},
    create: { userId: req.user.id, productId: req.body.productId }
  });
  send(res, 'Wishlist item added', item, undefined, 201);
}));

router.delete('/:productId', requireAuth, asyncHandler(async (req, res) => {
  await prisma.wishlistItem.delete({ where: { userId_productId: { userId: req.user.id, productId: req.params.productId } } });
  send(res, 'Wishlist item removed');
}));

module.exports = router;
