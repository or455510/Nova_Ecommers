const express = require('express');
const { z } = require('zod');
const prisma = require('../../config/prisma');
const asyncHandler = require('../../common/asyncHandler');
const { requireAuth, requireRoles } = require('../../middlewares/auth');
const { send } = require('../_helpers');

const router = express.Router();
const schema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().optional(),
  image: z.string().optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional()
});

router.get('/', asyncHandler(async (_req, res) => {
  const categories = await prisma.category.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] });
  send(res, 'Categories loaded', categories);
}));

router.post('/', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), asyncHandler(async (req, res) => {
  const category = await prisma.category.create({ data: schema.parse(req.body) });
  send(res, 'Category created', category, undefined, 201);
}));

router.patch('/:id', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), asyncHandler(async (req, res) => {
  const category = await prisma.category.update({ where: { id: req.params.id }, data: schema.partial().parse(req.body) });
  send(res, 'Category updated', category);
}));

router.delete('/:id', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN'), asyncHandler(async (req, res) => {
  await prisma.category.delete({ where: { id: req.params.id } });
  send(res, 'Category deleted');
}));

module.exports = router;
