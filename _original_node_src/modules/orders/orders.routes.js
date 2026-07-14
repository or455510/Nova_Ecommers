const express = require('express');
const { z } = require('zod');
const { nanoid } = require('nanoid');
const prisma = require('../../config/prisma');
const asyncHandler = require('../../common/asyncHandler');
const ApiError = require('../../common/ApiError');
const { requireAuth, requireRoles } = require('../../middlewares/auth');
const { send } = require('../_helpers');

const router = express.Router();

async function resolveCoupon(code, subtotal) {
  if (!code) return { coupon: null, discount: 0 };
  const coupon = await prisma.coupon.findUnique({ where: { code: code.toUpperCase() } });
  if (!coupon || coupon.status !== 'ACTIVE') throw new ApiError(400, 'Coupon is not valid');
  if (coupon.minimumAmount && subtotal < Number(coupon.minimumAmount)) throw new ApiError(400, 'Coupon minimum amount not reached');
  const discount = coupon.type === 'PERCENTAGE'
    ? subtotal * (Number(coupon.value) / 100)
    : Number(coupon.value);
  return { coupon, discount: Math.min(discount, subtotal) };
}

router.post('/checkout', requireAuth, asyncHandler(async (req, res) => {
  const schema = z.object({
    addressId: z.string().min(2),
    couponCode: z.string().optional(),
    paymentMethod: z.string().min(2),
    notes: z.string().optional(),
    marketerCode: z.string().optional()
  });

  const data = schema.parse(req.body);
  const cartItems = await prisma.cartItem.findMany({
    where: { userId: req.user.id },
    include: { product: true }
  });

  if (!cartItems.length) throw new ApiError(400, 'Cart is empty');

  const subtotal = cartItems.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
  const { coupon, discount } = await resolveCoupon(data.couponCode, subtotal);
  const shippingFee = subtotal >= 500 ? 0 : 50;
  const total = subtotal - discount + shippingFee;

  for (const item of cartItems) {
    if (item.product.stock < item.quantity) throw new ApiError(400, `Insufficient stock for ${item.product.name}`);
  }

  const marketer = data.marketerCode
    ? await prisma.marketerProfile.findUnique({ where: { code: data.marketerCode } })
    : null;

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        orderNumber: `AOC-ORD-${nanoid(8).toUpperCase()}`,
        userId: req.user.id,
        addressId: data.addressId,
        couponId: coupon?.id,
        subtotal,
        discount,
        shippingFee,
        total,
        paymentMethod: data.paymentMethod,
        paymentStatus: data.paymentMethod.includes('بطاقة') ? 'PAID' : 'PENDING',
        status: 'PENDING',
        notes: data.notes,
        marketerId: marketer?.id,
        items: {
          create: cartItems.map((item) => ({
            productId: item.productId,
            productName: item.product.name,
            unitPrice: item.product.price,
            quantity: item.quantity,
            lineTotal: Number(item.product.price) * item.quantity
          }))
        },
        payments: {
          create: [{ provider: 'MANUAL', amount: total, status: data.paymentMethod.includes('بطاقة') ? 'PAID' : 'PENDING' }]
        }
      },
      include: { items: true }
    });

    for (const item of cartItems) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } }
      });
    }

    if (coupon) {
      await tx.coupon.update({ where: { id: coupon.id }, data: { usageCount: { increment: 1 } } });
      await tx.couponUsage.create({ data: { couponId: coupon.id, userId: req.user.id, orderId: created.id } });
    }

    if (marketer) {
      const commission = total * (Number(marketer.commissionRate) / 100);
      await tx.marketerProfile.update({
        where: { id: marketer.id },
        data: {
          conversions: { increment: 1 },
          salesAmount: { increment: total },
          commissionEarned: { increment: commission }
        }
      });
    }

    await tx.cartItem.deleteMany({ where: { userId: req.user.id } });
    return created;
  });

  send(res, 'Checkout completed', order, undefined, 201);
}));

router.get('/my', requireAuth, asyncHandler(async (req, res) => {
  const items = await prisma.order.findMany({
    where: { userId: req.user.id },
    include: { items: true, address: true },
    orderBy: { createdAt: 'desc' }
  });
  send(res, 'My orders loaded', items);
}));

router.get('/', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), asyncHandler(async (_req, res) => {
  const items = await prisma.order.findMany({
    include: { user: true, items: true, address: true },
    orderBy: { createdAt: 'desc' }
  });
  send(res, 'Orders loaded', items);
}));

router.patch('/:id/status', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), asyncHandler(async (req, res) => {
  const schema = z.object({
    status: z.enum(['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'FAILED']),
    paymentStatus: z.enum(['PENDING', 'PAID', 'FAILED', 'REFUNDED']).optional()
  });
  const order = await prisma.order.update({ where: { id: req.params.id }, data: schema.parse(req.body) });
  send(res, 'Order updated', order);
}));

module.exports = router;
