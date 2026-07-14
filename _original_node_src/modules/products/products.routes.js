const express = require('express');
const { z } = require('zod');
const prisma = require('../../config/prisma');
const asyncHandler = require('../../common/asyncHandler');
const { requireAuth, requireRoles } = require('../../middlewares/auth');
const { send } = require('../_helpers');
const getPagination = require('../../common/pagination');

const router = express.Router();
const schema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  sku: z.string().min(2),
  description: z.string().min(10),
  shortDescription: z.string().optional(),
  price: z.coerce.number().nonnegative(),
  compareAtPrice: z.coerce.number().nonnegative().optional(),
  stock: z.coerce.number().int().nonnegative().optional(),
  lowStockThreshold: z.coerce.number().int().nonnegative().optional(),
  categoryId: z.string().min(2),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  images: z.array(z.object({
    url: z.string().min(1),
    alt: z.string().optional(),
    isPrimary: z.boolean().optional(),
    sortOrder: z.number().int().optional()
  })).optional()
});

router.get('/', asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const where = {
    categoryId: req.query.categoryId || undefined,
    isFeatured: req.query.featured ? req.query.featured === 'true' : undefined,
    isActive: req.query.active ? req.query.active === 'true' : undefined,
    OR: req.query.q ? [
      { name: { contains: req.query.q } },
      { description: { contains: req.query.q } },
      { sku: { contains: req.query.q } }
    ] : undefined
  };
  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: true, images: true, reviews: true },
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      skip,
      take: limit
    }),
    prisma.product.count({ where })
  ]);
  send(res, 'Products loaded', items, { page, limit, total });
}));

router.get('/:slug', asyncHandler(async (req, res) => {
  const product = await prisma.product.findUnique({
    where: { slug: req.params.slug },
    include: {
      category: true,
      images: { orderBy: { sortOrder: 'asc' } },
      variants: true,
      reviews: { include: { user: true }, where: { status: 'PUBLISHED' } }
    }
  });
  send(res, 'Product loaded', product);
}));

router.post('/', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), asyncHandler(async (req, res) => {
  const data = schema.parse(req.body);
  const product = await prisma.product.create({
    data: {
      name: data.name,
      slug: data.slug,
      sku: data.sku,
      description: data.description,
      shortDescription: data.shortDescription,
      price: data.price,
      compareAtPrice: data.compareAtPrice,
      stock: data.stock || 0,
      lowStockThreshold: data.lowStockThreshold || 5,
      categoryId: data.categoryId,
      isActive: data.isActive ?? true,
      isFeatured: data.isFeatured ?? false,
      images: data.images ? { create: data.images } : undefined
    },
    include: { images: true, category: true }
  });
  send(res, 'Product created', product, undefined, 201);
}));

router.patch('/:id', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), asyncHandler(async (req, res) => {
  const data = schema.partial().parse(req.body);
  const { images, ...rest } = data;
  if (images) {
    await prisma.productImage.deleteMany({ where: { productId: req.params.id } });
  }
  const product = await prisma.product.update({
    where: { id: req.params.id },
    data: {
      ...rest,
      images: images ? { create: images } : undefined
    },
    include: { images: true, category: true }
  });
  send(res, 'Product updated', product);
}));

router.delete('/:id', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN'), asyncHandler(async (req, res) => {
  await prisma.product.delete({ where: { id: req.params.id } });
  send(res, 'Product deleted');
}));

module.exports = router;
