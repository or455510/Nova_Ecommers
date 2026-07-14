const express = require('express');
const prisma = require('../../config/prisma');
const asyncHandler = require('../../common/asyncHandler');
const { requireAuth, requireRoles } = require('../../middlewares/auth');
const { send } = require('../_helpers');

const router = express.Router();

router.get('/', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), asyncHandler(async (_req, res) => {
  const items = await prisma.payment.findMany({ include: { order: true }, orderBy: { createdAt: 'desc' } });
  send(res, 'Payments loaded', items);
}));

module.exports = router;
