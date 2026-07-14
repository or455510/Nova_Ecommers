const express = require('express');
const { z } = require('zod');
const prisma = require('../../config/prisma');
const asyncHandler = require('../../common/asyncHandler');
const { requireAuth, requireRoles } = require('../../middlewares/auth');
const { send } = require('../_helpers');

const router = express.Router();

router.post('/', asyncHandler(async (req, res) => {
  const data = z.object({ email: z.string().email() }).parse(req.body);
  const item = await prisma.newsletterSubscriber.upsert({ where: { email: data.email }, update: {}, create: data });
  send(res, 'Newsletter subscription saved', item, undefined, 201);
}));

router.get('/', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN'), asyncHandler(async (_req, res) => {
  const items = await prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: 'desc' } });
  send(res, 'Newsletter subscribers loaded', items);
}));

module.exports = router;
