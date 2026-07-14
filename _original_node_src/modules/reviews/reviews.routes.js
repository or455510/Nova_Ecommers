const express = require('express');
const { z } = require('zod');
const prisma = require('../../config/prisma');
const asyncHandler = require('../../common/asyncHandler');
const { requireAuth, requireRoles } = require('../../middlewares/auth');
const { send } = require('../_helpers');

const router = express.Router();
const reviewSchema = z.object({
  productId: z.string().min(2),
  rating: z.number().int().min(1).max(5),
  title: z.string().optional(),
  comment: z.string().min(3)
});

router.get('/product/:id', asyncHandler(async (req, res) => {
  const items = await prisma.review.findMany({
    where: { productId: req.params.id, status: 'PUBLISHED' },
    include: { user: true },
    orderBy: { createdAt: 'desc' }
  });
  send(res, 'Reviews loaded', items);
}));

router.post('/', requireAuth, asyncHandler(async (req, res) => {
  const data = reviewSchema.parse(req.body);
  const review = await prisma.review.upsert({
    where: { userId_productId: { userId: req.user.id, productId: data.productId } },
    update: { rating: data.rating, title: data.title, comment: data.comment, status: 'PUBLISHED' },
    create: { ...data, userId: req.user.id }
  });
  send(res, 'Review saved', review, undefined, 201);
}));

router.get('/', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), asyncHandler(async (_req, res) => {
  const reviews = await prisma.review.findMany({ include: { user: true, product: true }, orderBy: { createdAt: 'desc' } });
  send(res, 'Admin reviews loaded', reviews);
}));

router.patch('/:id/moderate', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), asyncHandler(async (req, res) => {
  const schema = z.object({ status: z.enum(['PUBLISHED', 'HIDDEN', 'PENDING']), adminReply: z.string().optional() });
  const data = schema.parse(req.body);
  const review = await prisma.review.update({ where: { id: req.params.id }, data });
  send(res, 'Review moderated', review);
}));

module.exports = router;
