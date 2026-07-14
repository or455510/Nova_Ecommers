const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const passport = require('./config/passport');
const env = require('./config/env');

const { apiLimiter, authLimiter } = require('./middlewares/rateLimiters');
const { notFound } = require('./middlewares/notFound');
const { errorHandler } = require('./middlewares/errorHandler');

const authRoutes = require('./modules/auth/auth.controller');
const userRoutes = require('./modules/users/users.routes');
const addressRoutes = require('./modules/addresses/addresses.routes');
const categoryRoutes = require('./modules/categories/categories.routes');
const productRoutes = require('./modules/products/products.routes');
const reviewRoutes = require('./modules/reviews/reviews.routes');
const wishlistRoutes = require('./modules/wishlist/wishlist.routes');
const cartRoutes = require('./modules/cart/cart.routes');
const couponRoutes = require('./modules/coupons/coupons.routes');
const orderRoutes = require('./modules/orders/orders.routes');
const analyticsRoutes = require('./modules/analytics/analytics.routes');
const inventoryRoutes = require('./modules/inventory/inventory.routes');
const marketerRoutes = require('./modules/marketers/marketers.routes');
const newsletterRoutes = require('./modules/newsletter/newsletter.routes');
const contactRoutes = require('./modules/contact/contact.routes');
const paymentRoutes = require('./modules/payments/payments.routes');
const variantRoutes = require('./modules/variants/variants.routes');

const app = express();

app.use(helmet());
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  'http://192.168.162.1:5174'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS: ' + origin));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(compression());
app.use(cookieParser());
app.use(express.json());
app.use(morgan('dev'));
app.use(passport.initialize());
app.use(apiLimiter);

app.get('/api/v1/health', (_req, res) => {
  res.json({ success: true, message: 'Backend is healthy', data: { service: 'glall-backend', time: new Date().toISOString() } });
});

app.use('/api/v1/auth', authLimiter, authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/addresses', addressRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/reviews', reviewRoutes);
app.use('/api/v1/wishlist', wishlistRoutes);
app.use('/api/v1/cart', cartRoutes);
app.use('/api/v1/coupons', couponRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/inventory', inventoryRoutes);
app.use('/api/v1/marketers', marketerRoutes);
app.use('/api/v1/newsletter', newsletterRoutes);
app.use('/api/v1/contact', contactRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/variants', variantRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
