const express = require('express');
const { z } = require('zod');
const prisma = require('../../config/prisma');
const asyncHandler = require('../../common/asyncHandler');
const { requireAuth, requireRoles } = require('../../middlewares/auth');
const { send } = require('../_helpers');

const router = express.Router();

router.post('/', asyncHandler(async (req, res) => {
  const data = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    subject: z.string().min(3),
    message: z.string().min(5),
    userId: z.string().optional()
  }).parse(req.body);
  const item = await prisma.supportTicket.create({ data });
  send(res, 'Support ticket created', item, undefined, 201);
}));

router.get('/', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), asyncHandler(async (_req, res) => {
  const items = await prisma.supportTicket.findMany({ orderBy: { createdAt: 'desc' } });
  send(res, 'Support tickets loaded', items);
}));

module.exports = router;
