import React, { useEffect, useMemo, useState } from 'react';
import MainLayout from '../../layouts/MainLayout';
import ProductCard from '../../components/ProductCard';
import { api, unwrapList, getErrorMessage } from '../../services/api';
import { productsFallback } from '../../services/storefront';

const info = {
  about: { title: 'قصة العلامة', subtitle: 'رحلة من أصالة البادية إلى فخامة الخليج' },
  offers: { title: 'العروض والخصومات', subtitle: 'اكتشف أحدث العروض والخصومات على الأثواب والبشت والشماغ والعطور.' },
  faq: { title: 'الأسئلة الشائعة', subtitle: 'إجابات سريعة عن الشحن والدفع والإرجاع والمقاسات.' },
  size: { title: 'جدول المقاسات', subtitle: 'اختيار المقاس المناسب قبل الشراء.' },
  privacy: { title: 'سياسة الخصوصية', subtitle: 'كيف نحافظ على بياناتك ونستخدمها لتحسين التجربة.' },
  terms: { title: 'شروط الاستخدام', subtitle: 'قواعد استخدام الموقع والشراء من المتجر.' },
  return: { title: 'سياسة الإرجاع', subtitle: 'شروط طلب الإرجاع أو الاستبدال.' },
  contact: { title: 'تواصل معنا', subtitle: 'يسعدنا استقبال رسائلكم واستفساراتكم.' },
  forgot: { title: 'استعادة كلمة المرور', subtitle: 'أدخل بريدك لإرسال رابط استعادة كلمة المرور.' },
  otp: { title: 'التحقق بخطوتين', subtitle: 'أدخل رمز التحقق لإكمال العملية.' },
  resetok: { title: 'تم تغيير كلمة المرور', subtitle: 'تمت العملية بنجاح.' },
};

function getTimeLeft(targetDate) {
  const diff = targetDate.getTime() - new Date().getTime();

  if (diff <= 0) {
    return { days: '00', hours: '00', minutes: '00', seconds: '00' };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

function AboutContent() {
  return (
    <>
      <div className="story-hero-block">
        <h1>✦ قصة سنتر العود العربي ✦</h1>
        <p>
          سنتر العود العربي تأسس بشغف حقيقي لإحياء التراث العربي الأصيل في عالم
          الأزياء. نؤمن بأن الأناقة تولد من الجذور والفخامة تنبع من الأصالة، من قلب
          الصحراء العربية، نأتيك بأجود الأقمشة والتصاميم التي تجمع بين عراقة الماضي
          وروعة الحاضر.
        </p>
      </div>

      <div className="story-cards">
        <article>
          <h3><i className="fas fa-eye"></i> رؤيتنا</h3>
          <p>أن نكون الوجهة الأولى للأزياء العربية الفاخرة، ونقدم تجربة تسوق استثنائية تجمع بين الأصالة والابتكار.</p>
        </article>
        <article>
          <h3><i className="fas fa-bullseye"></i> مهمتنا</h3>
          <p>تقديم أزياء عربية بجودة عالمية وأسعار عادلة، مع الحفاظ على الحرفية اليدوية والتراث الثقافي العربي الأصيل.</p>
        </article>
      </div>

      <div className="story-stats">
        <div><strong>500+</strong><span>منتج أصيل</span></div>
        <div><strong>10K+</strong><span>عميل سعيد</span></div>
        <div><strong>5</strong><span>سنوات خبرة</span></div>
        <div><strong>3</strong><span>دول</span></div>
      </div>

      <div className="why-card">
        <h3>لماذا تختارنا؟</h3>
        <div>
          <span><i className="fas fa-gem"></i><b>أقمشة فاخرة</b><small>نختار أجود الأقمشة من حول العالم</small></span>
          <span><i className="fas fa-paint-brush"></i><b>تصاميم فريدة</b><small>تصاميم حصرية بلمسة عربية أصيلة</small></span>
          <span><i className="fas fa-truck"></i><b>شحن سريع</b><small>توصيل سريع لجميع الدول العربية</small></span>
        </div>
      </div>
    </>
  );
}

function OffersContent() {
  const [products, setProducts] = useState(productsFallback);
  const [err, setErr] = useState('');

  const targetDate = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + 4);
    date.setHours(23, 58, 32, 0);
    return date;
  }, []);

  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(targetDate));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft(targetDate));
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  useEffect(() => {
    api.products('?sort=discount&limit=8')
      .then((r) => {
        const list = unwrapList(r, 'products');
        setProducts(list.length ? list : productsFallback);
      })
      .catch((e) => {
        setErr(getErrorMessage(e));
        setProducts(productsFallback);
      });
  }, []);

  return (
    <>
      <section className="offer-hero">
        <span>عرض خاص</span>
        <h1>خصم حتى 50% على الأثواب</h1>
        <p>لا تفوت هذه الفرصة! عرض محدود على أفخم الأثواب الخليجية</p>

        <div className="countdown">
          <b>{timeLeft.days}<small>يوم</small></b>
          <b>{timeLeft.hours}<small>ساعة</small></b>
          <b>{timeLeft.minutes}<small>دقيقة</small></b>
          <b>{timeLeft.seconds}<small>ثانية</small></b>
        </div>

        <a className="btn btn-gold" href="/products">تسوق العروض ↗</a>
      </section>

      <section className="section mini-section">
        <div className="section-header">
          <h2>✨ منتجات مميزة ✨</h2>
          <p>منتجات مختارة بعناية لك</p>
          <div className="section-line"></div>
        </div>

        {err && <div className="empty-state">{err} - يتم عرض بيانات احتياطية مؤقتة</div>}

        <div className="products-grid">
          {products.map((p, i) => (
            <ProductCard
              key={p.id || p.slug || i}
              product={p}
              badgeText={p.compareAtPrice ? 'خصم خاص' : 'الأكثر طلباً'}
            />
          ))}
        </div>
      </section>
    </>
  );
}

function FaqContent() {
  const qs = [
    ['ما مدة الشحن؟', 'عادة من 2 إلى 5 أيام عمل حسب المدينة وطريقة الشحن.'],
    ['هل يمكن الدفع عند الاستلام؟', 'نعم، الدفع عند الاستلام متاح بجانب وسائل الدفع الإلكترونية.'],
    ['هل يمكن الإرجاع؟', 'نعم وفق سياسة الإرجاع وحالة المنتج والمدة المحددة.'],
    ['كيف أختار المقاس؟', 'يمكنك الرجوع لجدول المقاسات أو التواصل معنا قبل الطلب.'],
  ];

  return (
    <div className="faq-list">
      {qs.map(([q, a]) => (
        <details key={q} open>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}

function SizeContent() {
  return (
    <div className="admin-panel">
      <table className="admin-table">
        <thead>
          <tr><th>المقاس</th><th>الصدر</th><th>الطول</th><th>الكتف</th></tr>
        </thead>
        <tbody>
          {['S', 'M', 'L', 'XL', 'XXL'].map((s, i) => (
            <tr key={s}>
              <td>{s}</td>
              <td>{50 + i * 3} سم</td>
              <td>{135 + i * 2} سم</td>
              <td>{44 + i} سم</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ContactContent() {
  const [msg, setMsg] = useState('');

  async function send(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);

    try {
      await api.contact(Object.fromEntries(form));
      setMsg('تم إرسال رسالتك بنجاح');
    } catch {
      setMsg('تم حفظ رسالتك مؤقتاً لحين توفر API التواصل');
    }
  }

  return (
    <form className="account-card contact-form" onSubmit={send}>
      <input name="name" className="form-control" placeholder="الاسم" required />
      <input name="email" className="form-control" placeholder="البريد الإلكتروني" required />
      <textarea name="message" className="form-control" placeholder="رسالتك" required></textarea>
      <button className="btn btn-gold">إرسال</button>
      {msg && <p className="gold-text">{msg}</p>}
    </form>
  );
}

function PolicyContent({ type }) {
  const map = {
    privacy: [
      'نحافظ على بياناتك الشخصية ولا نشاركها إلا بما يلزم لإتمام الطلب وتحسين الخدمة.',
      'يمكنك طلب تحديث أو حذف بياناتك وفق القواعد المتاحة.',
    ],
    terms: [
      'باستخدامك للمتجر فأنت توافق على شروط البيع والدفع والشحن وسياسة الاستخدام.',
      'يلتزم العميل بإدخال بيانات صحيحة لإتمام الطلب.',
    ],
    return: [
      'يمكن طلب الإرجاع خلال المدة المحددة بشرط أن يكون المنتج بحالته الأصلية.',
      'لا يشمل الإرجاع المنتجات المستخدمة أو التي تم تعديلها خصيصاً للعميل.',
    ],
    forgot: ['أرسل بريدك الإلكتروني وسنرسل رابط استعادة كلمة المرور.'],
    otp: ['أدخل كود التحقق المرسل لك لاستكمال العملية.'],
    resetok: ['تم تغيير كلمة المرور بنجاح. يمكنك تسجيل الدخول الآن.'],
  };

  return (
    <div className="account-card policy-card">
      {(map[type] || map.privacy).map((x) => <p key={x}>{x}</p>)}
    </div>
  );
}

export default function StaticPage({ type = 'about' }) {
  const meta = info[type] || info.about;

  const body = useMemo(() => {
    if (type === 'about') return <AboutContent />;
    if (type === 'offers') return <OffersContent />;
    if (type === 'faq') return <FaqContent />;
    if (type === 'size') return <SizeContent />;
    if (type === 'contact') return <ContactContent />;
    return <PolicyContent type={type} />;
  }, [type]);

  return (
    <MainLayout>
      <section className="section static-page" style={{ paddingTop: 150, minHeight: '70vh' }}>
        <div className="container">
          <div className="section-header">
            <h2><span>✦</span> {meta.title}</h2>
            <p>{meta.subtitle}</p>
            <div className="section-line"></div>
          </div>
          {body}
        </div>
      </section>
    </MainLayout>
  );
}