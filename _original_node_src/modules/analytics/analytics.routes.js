const express = require('express');
const prisma = require('../../config/prisma');
const asyncHandler = require('../../common/asyncHandler');
const { requireAuth, requireRoles } = require('../../middlewares/auth');
const { send } = require('../_helpers');

const router = require('express').Router();

router.get('/dashboard', requireAuth, requireRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), asyncHandler(async (_req, res) => {
  const [orders, products, users, reviews, coupons, marketers] = await Promise.all([
    prisma.order.findMany({ include: { items: true } }),
    prisma.product.findMany(),
    prisma.user.findMany(),
    prisma.review.findMany(),
    prisma.coupon.findMany(),
    prisma.marketerProfile.findMany({ include: { user: true } })
  ]);

  const revenue = orders.reduce((sum, item) => sum + Number(item.total), 0);
  const avgOrderValue = orders.length ? revenue / orders.length : 0;
  const lowStockCount = products.filter((x) => x.stock <= x.lowStockThreshold).length;

  send(res, 'Dashboard analytics loaded', {
    cards: {
      totalRevenue: revenue,
      totalOrders: orders.length,
      activeCustomers: users.filter((u) => u.role === 'CUSTOMER').length,
      averageOrderValue: avgOrderValue,
      lowStockCount,
      publishedReviews: reviews.filter((r) => r.status === 'PUBLISHED').length,
      couponsCount: coupons.length,
      marketersCount: marketers.length
    },
    orderStatusDistribution: {
      pending: orders.filter((o) => o.status === 'PENDING').length,
      processing: orders.filter((o) => o.status === 'PROCESSING').length,
      shipped: orders.filter((o) => o.status === 'SHIPPED').length,
      delivered: orders.filter((o) => o.status === 'DELIVERED').length,
      cancelled: orders.filter((o) => o.status === 'CANCELLED').length
    },
    paymentMethodBreakdown: orders.reduce((acc, item) => {
      acc[item.paymentMethod] = (acc[item.paymentMethod] || 0) + 1;
      return acc;
    }, {}),
    topSellingProducts: products
      .map((p) => ({
        id: p.id,
        name: p.name,
        sold: orders.flatMap((o) => o.items).filter((i) => i.productId === p.id).reduce((sum, i) => sum + i.quantity, 0)
      }))
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 5),
    recentOrders: orders.slice(0, 5),
    marketers: marketers.map((m) => ({
      id: m.id,
      code: m.code,
      commissionRate: Number(m.commissionRate),
      salesAmount: Number(m.salesAmount),
      commissionEarned: Number(m.commissionEarned),
      conversions: m.conversions,
      clicks: m.clicks,
      name: m.user.fullName,
      email: m.user.email
    }))
  });
}));

module.exports = router;
