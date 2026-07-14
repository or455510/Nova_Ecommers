const { PrismaClient } = require('@prisma/client');
const argon2 = require('argon2');

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await argon2.hash('Admin123!');
  const customerPassword = await argon2.hash('Customer123!');

  // ================= USERS =================
  const admin = await prisma.user.upsert({
    where: { email: 'admin@glall.local' },
    update: {},
    create: {
      fullName: 'المدير العام',
      email: 'admin@glall.local',
      passwordHash: adminPassword,
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
      isEmailVerified: true
    }
  });

  const marketerUser = await prisma.user.upsert({
    where: { email: 'marketer@glall.local' },
    update: {},
    create: {
      fullName: 'أحمد محمد',
      email: 'marketer@glall.local',
      passwordHash: customerPassword,
      role: 'MARKETER',
      status: 'ACTIVE',
      isEmailVerified: true,
      referralCode: 'ARAB2026'
    }
  });

  await prisma.marketerProfile.upsert({
    where: { userId: marketerUser.id },
    update: {},
    create: {
      userId: marketerUser.id,
      code: 'ARAB2026',
      commissionRate: 10,
      salesAmount: 23500,
      commissionEarned: 2775,
      conversions: 25,
      clicks: 120
    }
  });

  const customer = await prisma.user.upsert({
    where: { email: 'customer@glall.local' },
    update: {},
    create: {
      fullName: 'محمد الأحمد',
      email: 'customer@glall.local',
      passwordHash: customerPassword,
      role: 'CUSTOMER',
      status: 'ACTIVE',
      isEmailVerified: true
    }
  });

  // ================= CATEGORIES =================
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'thobes' },
      update: {},
      create: { name: 'الثوب العربي', slug: 'thobes', description: 'أثواب خليجية فاخرة', sortOrder: 1 }
    }),
    prisma.category.upsert({
      where: { slug: 'bisht' },
      update: {},
      create: { name: 'البشت', slug: 'bisht', description: 'بشوت رسمية مميزة', sortOrder: 2 }
    }),
    prisma.category.upsert({
      where: { slug: 'shemagh' },
      update: {},
      create: { name: 'الشماغ', slug: 'shemagh', description: 'شماغ خليجي فاخر', sortOrder: 3 }
    }),
    prisma.category.upsert({
      where: { slug: 'perfumes' },
      update: {},
      create: { name: 'العطور', slug: 'perfumes', description: 'عطور ودهن عود', sortOrder: 4 }
    }),
    prisma.category.upsert({
      where: { slug: 'watches' },
      update: {},
      create: { name: 'الساعات', slug: 'watches', description: 'ساعات عربية أنيقة', sortOrder: 5 }
    })
  ]);

  const map = Object.fromEntries(categories.map((x) => [x.slug, x.id]));

  // ================= PRODUCTS =================
  const products = [
    {
      name: 'ثوب عربي فاخر',
      slug: 'arabian-thobe',
      sku: 'AOC-TH-001',
      price: 890,
      compareAtPrice: 1050,
      stock: 25,
      isFeatured: true,
      categoryId: map.thobes,
      image: '/demo/thobe.jpg',
      description: 'ثوب عربي بقماش فاخر وتفصيل أنيق.',
      shortDescription: 'ثوب خليجي فاخر'
    },
    {
      name: 'بشت ملكي مطرز',
      slug: 'royal-bisht',
      sku: 'AOC-BS-001',
      price: 2500,
      compareAtPrice: 2800,
      stock: 20,
      isFeatured: true,
      categoryId: map.bisht,
      image: '/demo/thobe.jpg',
      description: 'بشت أسود فاخر بتطريز ذهبي.',
      shortDescription: 'بشت ملكي فاخر'
    },
    {
      name: 'شماغ أحمر فاخر',
      slug: 'red-shemagh',
      sku: 'AOC-SH-001',
      price: 350,
      compareAtPrice: 420,
      stock: 120,
      isFeatured: true,
      categoryId: map.shemagh,
      image: '/demo/thobe.jpg',
      description: 'شماغ فاخر مناسب للمناسبات اليومية.',
      shortDescription: 'شماغ سعودي كلاسيكي'
    },
    {
      name: 'عطر صفاوي الخاص',
      slug: 'perfume-safawi',
      sku: 'AOC-PF-001',
      price: 2300,
      compareAtPrice: 2550,
      stock: 85,
      isFeatured: true,
      categoryId: map.perfumes,
      image: '/demo/thobe.jpg',
      description: 'عطر عود مركز بثبات عالٍ.',
      shortDescription: 'دهن عود فاخر'
    },
    {
      name: 'ساعة كلاسيكية عربية',
      slug: 'arabian-watch',
      sku: 'AOC-WT-001',
      price: 1200,
      compareAtPrice: 1450,
      stock: 12,
      isFeatured: true,
      categoryId: map.watches,
      image: '/demo/thobe.jpg',
      description: 'ساعة أنيقة بتصميم عربي فاخر.',
      shortDescription: 'ساعة كلاسيكية'
    }
  ];

  for (const item of products) {
    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {},
      create: {
        name: item.name,
        slug: item.slug,
        sku: item.sku,
        price: item.price,
        compareAtPrice: item.compareAtPrice,
        stock: item.stock,
        isFeatured: item.isFeatured,
        categoryId: item.categoryId,
        description: item.description,
        shortDescription: item.shortDescription,
        lowStockThreshold: 10
      }
    });

    await prisma.productImage.createMany({
      data: [
        {
          productId: product.id,
          url: item.image,
          alt: item.name,
          isPrimary: true,
          sortOrder: 1
        }
      ],
      skipDuplicates: true
    });
  }

  // ================= COUPON =================
  await prisma.coupon.upsert({
    where: { code: 'WELCOME20' },
    update: {},
    create: {
      code: 'WELCOME20',
      name: 'خصم ترحيبي',
      type: 'PERCENTAGE',
      value: 20,
      minimumAmount: 500,
      usageLimit: 100,
      status: 'ACTIVE'
    }
  });

  // ================= ADDRESS =================
  const address = await prisma.address.create({
    data: {
      userId: customer.id,
      label: 'المنزل',
      fullName: 'محمد الأحمد',
      phone: '01000000000',
      city: 'الرياض',
      area: 'العليا',
      street: 'شارع الملك فهد',
      isDefault: true
    }
  });

  // ================= ORDER =================
  const prod = await prisma.product.findFirst({ where: { slug: 'perfume-safawi' } });

  if (prod) {
    const order = await prisma.order.create({
      data: {
        orderNumber: 'AOC-ORD-10045',
        userId: customer.id,
        addressId: address.id,
        subtotal: 2300,
        discount: 0,
        shippingFee: 0,
        total: 2300,
        paymentMethod: 'بطاقة مدى',
        paymentStatus: 'PAID',
        status: 'DELIVERED',
        items: {
          create: [
            {
              productId: prod.id,
              productName: prod.name,
              unitPrice: 2300,
              quantity: 1,
              lineTotal: 2300
            }
          ]
        },
        payments: {
          create: [
            {
              provider: 'MANUAL',
              amount: 2300,
              status: 'PAID'
            }
          ]
        }
      }
    });

    await prisma.review.upsert({
      where: {
        userId_productId: {
          userId: customer.id,
          productId: prod.id
        }
      },
      update: {},
      create: {
        userId: customer.id,
        productId: prod.id,
        rating: 5,
        title: 'ممتاز',
        comment: 'خامة ممتازة جدًا وتوصيل سريع.',
        status: 'PUBLISHED'
      }
    });

    await prisma.couponUsage.deleteMany({
      where: { orderId: order.id }
    });
  }

  // ================= NEWSLETTER =================
  await prisma.newsletterSubscriber.upsert({
    where: { email: 'customer@glall.local' },
    update: {},
    create: {
      email: 'customer@glall.local',
      userId: customer.id
    }
  });

  // ================= SUPPORT =================
  await prisma.supportTicket.create({
    data: {
      name: 'محمد الأحمد',
      email: 'customer@glall.local',
      subject: 'استفسار عن المقاسات',
      message: 'هل المقاسات مطابقة للجدول المعروض؟',
      userId: customer.id
    }
  });

  // ================= AUDIT =================
  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      action: 'SEED_COMPLETED',
      entity: 'SYSTEM',
      payload: { at: new Date().toISOString() }
    }
  });

  console.log('✅ Seed completed successfully');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });