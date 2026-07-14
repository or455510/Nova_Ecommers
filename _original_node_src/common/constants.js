module.exports = {
  roles: {
    SUPER_ADMIN: 'SUPER_ADMIN',
    ADMIN: 'ADMIN',
    MANAGER: 'MANAGER',
    CUSTOMER: 'CUSTOMER',
    MARKETER: 'MARKETER'
  },
  orderStatuses: ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'FAILED'],
  paymentStatuses: ['PENDING', 'PAID', 'FAILED', 'REFUNDED'],
  reviewStatuses: ['PUBLISHED', 'HIDDEN', 'PENDING']
};
