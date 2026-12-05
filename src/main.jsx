import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Link, Route, Routes, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ArrowUpLeft, BadgeCheck, Baby, Check, ChevronLeft, ChevronRight,
  Clock3, CreditCard, Heart, LoaderCircle, LockKeyhole, LogOut,
  Menu, MessageCircle, Minus, PackageCheck, Plus, Search, ShieldCheck, ShoppingBag,
  ShoppingCart, Sparkles, Truck, UserRound, X, Trash2, Pencil, ImagePlus,
  LayoutDashboard, Boxes, ClipboardList, CircleAlert, ExternalLink
} from 'lucide-react';
import {
  APPWRITE_CONFIGURED, WHATSAPP_NUMBER, account, ids, listProducts,
  listOrders, productImageUrl, removeProduct, saveOrder, saveProduct,
  updateOrderStatus, uploadProductImage
} from './appwrite';
import './styles.css';

const seedProducts = [
  {
    $id: 'sample-1', name: 'حقيبة يد أنيقة', category: 'الحقائب', price: 185,
    oldPrice: 220, imageUrl: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85',
    description: 'حقيبة أنيقة بتفاصيل راقية تناسب إطلالتك اليومية والمناسبات.', stock: 8, active: true, featured: true,
  },
  {
    $id: 'sample-2', name: 'عطر نسائي فاخر', category: 'التجميل والعطور', price: 95,
    oldPrice: 115, imageUrl: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=85',
    description: 'رائحة ناعمة وثابتة تضيف لمسة مميزة لكل يوم.', stock: 12, active: true, featured: true,
  },
  {
    $id: 'sample-3', name: 'حذاء نسائي كلاسيكي', category: 'الأحذية', price: 145,
    oldPrice: null, imageUrl: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=85',
    description: 'تصميم كلاسيكي مريح وسهل التنسيق مع مختلف الإطلالات.', stock: 6, active: true, featured: true,
  },
  {
    $id: 'sample-4', name: 'إطلالة نسائية راقية', category: 'ملابس نسائية', price: 210,
    oldPrice: 250, imageUrl: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85',
    description: 'اختيار أنيق بقصة عصرية وخامة مريحة.', stock: 5, active: true, featured: true,
  },
  {
    $id: 'sample-5', name: 'طقم أطفال ناعم', category: 'ملابس أطفال', price: 78,
    oldPrice: null, imageUrl: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=85',
    description: 'طقم لطيف للأطفال بخامة ناعمة ومريحة.', stock: 10, active: true, featured: false,
  },
  {
    $id: 'sample-6', name: 'مجموعة عناية بالبشرة', category: 'التجميل والعطور', price: 120,
    oldPrice: 140, imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=85',
    description: 'مجموعة عناية يومية لتدليل بشرتك.', stock: 9, active: true, featured: false,
  },
];

// أقسام المتجر
const categories = [
  {
    title: 'ملابس نسائية',
    sub: 'أناقة تليق بكِ',
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1000&q=85',
    icon: Sparkles
  },
  {
    title: 'ملابس أطفال',
    sub: 'راحة وأناقة للصغار',
    image: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=1000&q=85',
    icon: Baby
  },
  {
    title: 'الأحذية',
    sub: 'خطوات واثقة',
    image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=1000&q=85',
    icon: ShoppingBag
  },
  {
    title: 'الحقائب',
    sub: 'تفاصيل تكمل إطلالتك',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=85',
    icon: ShoppingBag
  },
  {
    title: 'التجميل والعطور',
    sub: 'لمستك الخاصة',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1000&q=85',
    icon: Sparkles
  },
  {
    title: 'مستلزمات مطبخ',
    sub: 'كل ما تحتاجينه لمطبخك',
    image: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1000&q=85',
    icon: ShoppingBag
  },
];

const formatPrice = (value) =>
  `${Number(value || 0).toLocaleString('ar-LY')} د.ل`;

function Header({ cartCount, onCart, search, setSearch, onAdmin, onCategory, onScroll }) {
  const [mobileMenu, setMobileMenu] = useState(false);

  return (
    <>
      <div className="announcement">
        <span>الأناقة تبدأ من التفاصيل</span>
        <i />
        <span>تسوّقي أجمل اختياراتك من الأناقة مول</span>
      </div>

      <header className="site-header">
        <button className="mobile-menu icon-button" aria-label="القائمة" onClick={() => setMobileMenu(!mobileMenu)}>
          <Menu size={21} />
        </button>

        <Link to="/" className="brand" aria-label="الأناقة مول الصفحة الرئيسية">
          <span className="brand-mark">
            <ShoppingBag size={24} strokeWidth={1.5} />
          </span>
          <span className="brand-copy">
            <strong>الأناقة مول</strong>
            <small>TAWERGHA · STYLE & MORE</small>
          </span>
        </Link>

        <div className="search-box">
          <Search size={18} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحثي عن منتجك المفضل..."
            aria-label="البحث عن منتج"
          />
          {search && (
            <button onClick={() => setSearch('')} aria-label="مسح البحث">
              <X size={15} />
            </button>
          )}
        </div>

        <div className="header-actions">
          <button className="icon-button admin-shortcut" onClick={onAdmin} title="لوحة تحكم صاحب المحل">
            <UserRound size={21} />
          </button>
          <button className="icon-button cart-trigger" onClick={onCart} title="سلة المشتريات">
            <ShoppingCart size={21} />
            <span className="cart-count">{cartCount}</span>
          </button>
        </div>
      </header>

      <nav className={`main-nav ${mobileMenu ? 'open' : ''}`}>
        <Link to="/" onClick={() => setMobileMenu(false)}>الرئيسية</Link>
        {categories.map((category) => (
          <a
            key={category.title}
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onCategory(category.title);
              onScroll('shop');
              setMobileMenu(false);
            }}
          >
            {category.title}
          </a>
        ))}
        <a href="#offers" onClick={() => setMobileMenu(false)}>العروض</a>
      </nav>
    </>
  );
}

function ProductCard({ product, onAdd, isFavorite, onFavorite }) {
  const image = productImageUrl(product);

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        {image ? (
          <img src={image} alt={product.name} loading="lazy" />
        ) : (
          <div className="image-placeholder">
            <ShoppingBag size={36} />
          </div>
        )}

        {product.oldPrice && Number(product.oldPrice) > Number(product.price) && (
          <span className="discount-badge">عرض خاص</span>
        )}

        <button
          className={`favorite-button ${isFavorite ? 'active' : ''}`}
          onClick={() => onFavorite(product.$id)}
          aria-label="إضافة للمفضلة"
        >
          <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>

        <button className="quick-add" onClick={() => onAdd(product)}>
          <Plus size={16} /> أضيفي للسلة
        </button>
      </div>

      <div className="product-meta">
        <span>{product.category}</span>
        <span className="stock-label">
          {Number(product.stock) > 0 ? 'متوفر' : 'نفد المخزون'}
        </span>
      </div>

      <h3>{product.name}</h3>

      <div className="price-row">
        <strong>{formatPrice(product.price)}</strong>
        {product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}
      </div>
    </article>
  );
}

function CartDrawer({ open, onClose, cart, setCart, onCheckout }) {
  const [customer, setCustomer] = useState({
    name: '', phone: '', address: '', notes: ''
  });

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity, 0
  );

  const updateQty = (id, delta) =>
    setCart((items) => items.map((item) =>
      item.$id === id
        ? { ...item, quantity: Math.max(1, item.quantity + delta) }
        : item
    ));

  const remove = (id) =>
    setCart((items) => items.filter((item) => item.$id !== id));

  const submit = (event) => {
    event.preventDefault();
    if (!cart.length) return;
    onCheckout({ customer, items: cart, total });
  };

  return (
    <div className={`drawer-layer ${open ? 'visible' : ''}`} aria-hidden={!open}>
      <button className="drawer-scrim" onClick={onClose} aria-label="إغلاق السلة" />

      <aside className="cart-drawer" dir="rtl">
        <div className="drawer-head">
          <div>
            <span className="eyebrow">YOUR SELECTION</span>
            <h2>سلة المشتريات <small>({cart.length})</small></h2>
          </div>
          <button className="icon-button" onClick={onClose}><X /></button>
        </div>

        {!cart.length ? (
          <div className="empty-cart">
            <ShoppingBag size={42} />
            <h3>سلتك تنتظر اختياراتك</h3>
            <p>أضيفي المنتجات التي أعجبتك وابدئي التسوق.</p>
            <button className="button button-dark" onClick={onClose}>مواصلة التسوق</button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cart.map((item) => (
                <div className="cart-item" key={item.$id}>
                  <img src={productImageUrl(item)} alt={item.name} />
                  <div className="cart-item-info">
                    <h4>{item.name}</h4>
                    <strong>{formatPrice(item.price)}</strong>
                    <div className="quantity-control">
                      <button onClick={() => updateQty(item.$id, -1)}><Minus size={13} /></button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQty(item.$id, 1)}><Plus size={13} /></button>
                    </div>
                  </div>
                  <button className="remove-item" onClick={() => remove(item.$id)} aria-label="حذف المنتج">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            <form className="checkout-form" onSubmit={submit}>
              <div className="subtotal">
                <span>الإجمالي المبدئي</span>
                <strong>{formatPrice(total)}</strong>
              </div>
              <p className="checkout-hint">بياناتك تساعدنا على تأكيد الطلب وترتيب التوصيل.</p>

              <label>
                الاسم الكامل
                <input required value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} placeholder="اكتبي اسمك" />
              </label>

              <label>
                رقم الهاتف
                <input required type="tel" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} placeholder="09X XXX XXXX" />
              </label>

              <label>
                المدينة / العنوان
                <input required value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} placeholder="تاورغاء، ..." />
              </label>

              <label>
                ملاحظات إضافية
                <textarea rows="2" value={customer.notes} onChange={(e) => setCustomer({ ...customer, notes: e.target.value })} placeholder="المقاس أو اللون المطلوب إن وجد" />
              </label>

              <button className="button button-gold checkout-button" type="submit">
                إرسال الطلب عبر واتساب <ArrowLeft size={17} />
              </button>

              <small className="secure-note">
                <ShieldCheck size={14} /> لا يتم الدفع إلكترونياً؛ سيتم تأكيد الطلب عبر واتساب.
              </small>
            </form>
          </>
        )}
      </aside>
    </div>
  );
}

function HomePage() {
  const [products, setProducts] = useState(seedProducts);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('الكل');
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    if (APPWRITE_CONFIGURED) {
      setLoading(true);
      listProducts()
        .then((rows) => {
          if (active) setProducts(rows || []);
        })
        .catch((error) => console.warn('Appwrite products:', error))
        .finally(() => active && setLoading(false));
    }

    return () => { active = false; };
  }, []);

  const filteredProducts = useMemo(() => products.filter((product) => {
    const matchesSearch = `${product.name} ${product.category}`
      .toLowerCase().includes(search.trim().toLowerCase());

    const matchesCategory =
      categoryFilter === 'الكل' || product.category === categoryFilter;

    return matchesSearch && matchesCategory && product.active !== false;
  }), [products, search, categoryFilter]);

  const addToCart = (product) => {
    if (Number(product.stock) === 0) {
      return setNotice('هذا المنتج غير متوفر حالياً.');
    }

    setCart((items) => {
      const found = items.find((item) => item.$id === product.$id);
      return found
        ? items.map((item) => item.$id === product.$id
          ? { ...item, quantity: item.quantity + 1 }
          : item)
        : [...items, { ...product, quantity: 1 }];
    });

    setCartOpen(true);
  };

  const checkout = async ({ customer, items, total }) => {
    const order = {
      customerName: customer.name,
      customerPhone: customer.phone,
      address: customer.address,
      notes: customer.notes,
      items: items.map(({ $id, name, price, quantity, category }) => ({
        productId: $id,
        name,
        price: Number(price),
        quantity,
        category
      })),
      total,
      status: 'جديد',
      source: 'website',
      createdAt: new Date().toISOString(),
    };

    let saved = false;

    try {
      if (APPWRITE_CONFIGURED) {
        await saveOrder(order);
        saved = true;
      }
    } catch (error) {
      console.error(error);
    }

    const lines = items.map((item, index) =>
      `${index + 1}. ${item.name} × ${item.quantity} — ${formatPrice(item.price * item.quantity)}`
    ).join('\n');

    const message = `مرحباً الأناقة مول – تاورغاء، أود تأكيد هذا الطلب:

${lines}

الإجمالي: ${formatPrice(total)}

الاسم: ${customer.name}
الهاتف: ${customer.phone}
العنوان: ${customer.address || 'يُحدد لاحقاً'}
ملاحظات: ${customer.notes || 'لا يوجد'}

${saved ? 'تم تسجيل الطلب في الموقع.' : 'طلب من الموقع.'}`;

    setCartOpen(false);
    setCart([]);
    window.location.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    if (!APPWRITE_CONFIGURED) {
      setNotice('أُعدّت رسالة واتساب. يلزم ربط Appwrite لحفظ الطلبات داخل لوحة التحكم.');
    }
  };

  const toggleFavorite = (id) =>
    setFavorites((items) => items.includes(id)
      ? items.filter((item) => item !== id)
      : [...items, id]);

  return (
    <>
      <Header
        cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
        onCart={() => setCartOpen(true)}
        search={search}
        setSearch={setSearch}
        onAdmin={() => navigate('/admin')}
        onCategory={setCategoryFilter}
        onScroll={(id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })}
      />

      {!APPWRITE_CONFIGURED && (
        <div className="preview-strip">
          <CircleAlert size={15} /> نسخة معاينة: المنتجات تجريبية إلى أن نربط قاعدة بيانات Appwrite.
        </div>
      )}

      <main>
        <section className="hero-section">
          <div
            className="hero-photo"
            style={{ backgroundImage: `url(${import.meta.env.BASE_URL}assets/hero-luxury-beige.png)` }}
          />
          <div className="hero-shade" />
          <div className="hero-content">
            <span className="hero-kicker"><Sparkles size={14} /> اختيارات منتقاة بعناية</span>
            <h1>أناقة متكاملة<br /><em>في مكان واحد</em></h1>
            <p>
              أزياء نسائية، ملابس أطفال، أحذية، حقائب وعطور<br className="desktop-only" />
              تجمع بين الذوق الرفيع والتفاصيل الجميلة.
            </p>
            <button
              className="button button-dark hero-cta"
              onClick={() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })}
            >
              تسوّقي الآن <ArrowLeft size={17} />
            </button>
          </div>
          <div className="hero-pagination"><span className="active" /><span /><span /></div>
          <div className="hero-caption">ANAQA MALL <span>·</span> TAWERgha</div>
        </section>

        <section className="category-section section-wrap" aria-labelledby="category-title">
          <div className="section-heading">
            <div>
              <span className="eyebrow">DISCOVER YOUR STYLE</span>
              <h2 id="category-title">تسوّقي حسب القسم</h2>
            </div>
            <span className="heading-note">كل ما تحبينه، أقرب إليكِ</span>
          </div>

          <div className="category-grid">
            {categories.map(({ title, sub, image, icon: Icon }) => (
              <a
                href="#"
                key={title}
                className="category-card"
                onClick={(e) => {
                  e.preventDefault();
                  setCategoryFilter(title);
                  document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <img src={image} alt={title} loading="lazy" />
                <div className="category-overlay" />
                <div className="category-text">
                  <span><Icon size={16} /></span>
                  <h3>{title}</h3>
                  <p>{sub}</p>
                </div>
                <ChevronLeft className="category-arrow" size={18} />
              </a>
            ))}
          </div>
        </section>

        <section className="benefits-bar section-wrap">
          <div className="benefit">
            <span><Truck size={22} /></span>
            <div><strong>شحن سريع</strong><small>نرتب توصيل طلبك بكل سهولة</small></div>
          </div>
          <div className="benefit">
            <span><PackageCheck size={22} /></span>
            <div><strong>خدمة مريحة</strong><small>نتابع طلبك حتى يصلك</small></div>
          </div>
          <div className="benefit">
            <span><LockKeyhole size={22} /></span>
            <div><strong>طلب آمن</strong><small>تأكيد مباشر عبر واتساب</small></div>
          </div>
        </section>

        <section className="products-section section-wrap" id="shop">
          <div className="section-heading products-heading">
            <div>
              <span className="eyebrow">THE LATEST EDIT</span>
              <h2>اختياراتنا لكِ</h2>
              <p>قطع جميلة تضيف لمسة مختلفة إلى يومك.</p>
            </div>
            <a
              href="#"
              className="text-link"
              onClick={(e) => {
                e.preventDefault();
                setCategoryFilter('الكل');
                document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              عرض كل المنتجات <ArrowLeft size={16} />
            </a>
          </div>

          <div className="filter-row">
            <div className="filter-pills">
              {['الكل', ...categories.map((item) => item.title)].map((name) => (
                <button
                  key={name}
                  className={categoryFilter === name ? 'selected' : ''}
                  onClick={() => setCategoryFilter(name)}
                >
                  {name}
                </button>
              ))}
            </div>
            <span className="result-count">
              {loading ? 'جارٍ التحديث...' : `${filteredProducts.length} منتجات`}
            </span>
          </div>

          <div className="product-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.$id}
                product={product}
                onAdd={addToCart}
                isFavorite={favorites.includes(product.$id)}
                onFavorite={toggleFavorite}
              />
            ))}
          </div>

          {!filteredProducts.length && (
            <div className="no-results">
              <Search size={26} />
              <h3>لم نعثر على منتجات مطابقة</h3>
              <p>جرّبي كلمة بحث أخرى أو اختاري قسماً مختلفاً.</p>
              <button
                className="button button-outline"
                onClick={() => { setSearch(''); setCategoryFilter('الكل'); }}
              >
                عرض كل المنتجات
              </button>
            </div>
          )}
        </section>

        <section className="offer-banner section-wrap" id="offers">
          <div>
            <span className="eyebrow">A LITTLE SOMETHING SPECIAL</span>
            <h2>تفاصيل صغيرة،<br />تُحدث فرقاً كبيراً.</h2>
            <p>اكتشفي جديد الأناقة مول واختاري ما يشبه ذوقك.</p>
            <button
              className="button button-light"
              onClick={() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })}
            >
              اكتشفي المنتجات <ArrowLeft size={17} />
            </button>
          </div>
          <div className="offer-seal">
            <Sparkles size={25} />
            <span>YOUR STYLE<br />YOUR STORY</span>
          </div>
        </section>

        <section className="newsletter section-wrap">
          <div>
            <span className="eyebrow">STAY IN TOUCH</span>
            <h2>كوني أول من يعرف جديدنا</h2>
            <p>تابعينا لمعرفة أحدث المنتجات والعروض.</p>
          </div>
          <a className="button button-dark" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">
            تواصلي معنا عبر واتساب <ArrowLeft size={17} />
          </a>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <span className="brand-mark"><ShoppingBag size={24} /></span>
            <div><strong>الأناقة مول</strong><small>TAWERGHA · STYLE & MORE</small></div>
            <p>وجهتك لاختيارات تجمع بين الأناقة والجودة والتفاصيل الجميلة.</p>
          </div>

          <div className="footer-links">
            <h4>تصفحي</h4>
            <button onClick={() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })}>أحدث المنتجات</button>
            <button onClick={() => document.getElementById('category-title')?.scrollIntoView({ behavior: 'smooth' })}>الأقسام</button>
            <button onClick={() => document.getElementById('offers')?.scrollIntoView({ behavior: 'smooth' })}>العروض</button>
          </div>

          <div className="footer-links">
            <h4>خدمة العملاء</h4>
            <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">تواصلي معنا</a>
            <button onClick={() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })}>طريقة الطلب</button>
            <button onClick={() => navigate('/admin')}>دخول صاحب المحل</button>
          </div>

          <div className="footer-contact">
            <h4>يسعدنا تواصلك</h4>
            <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" dir="ltr">+218 91 901 7929</a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} الأناقة مول – تاورغاء. جميع الحقوق محفوظة.</span>
          <span>صُمم بذوق يليق بكِ</span>
        </div>
      </footer>

      <a
        className="whatsapp-float"
        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('مرحباً، أود الاستفسار عن منتجات الأناقة مول.')}`}
        target="_blank"
        rel="noreferrer"
        aria-label="تواصل عبر واتساب"
      >
        <MessageCircle size={19} />
        <span>تواصلي معنا</span>
      </a>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        setCart={setCart}
        onCheckout={checkout}
      />

      {notice && (
        <div className="toast" role="status">
          <Check size={16} />
          {notice}
          <button onClick={() => setNotice('')}><X size={14} /></button>
        </div>
      )}
    </>
  );
}

const emptyProduct = {
  name: '',
  category: 'ملابس نسائية',
  price: '',
  oldPrice: '',
  description: '',
  stock: 1,
  imageUrl: '',
  imageFileId: '',
  active: true
};

function AdminPage() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState('overview');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [imageFile, setImageFile] = useState(null);

  const refresh = async () => {
    const [p, o] = await Promise.all([listProducts(), listOrders()]);
    setProducts(p || []);
    setOrders(o || []);
  };

  useEffect(() => {
    let alive = true;

    if (!APPWRITE_CONFIGURED) {
      setChecking(false);
      return;
    }

    account.get()
      .then((current) => {
        if (alive) setUser(current);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setChecking(false);
      });

    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (user) refresh().catch((e) => setError(e.message || 'تعذر تحميل بيانات المتجر.'));
  }, [user]);

  const login = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');

    try {
      await account.createEmailPasswordSession({ email, password });
      const current = await account.get();
      setUser(current);
    } catch (e) {
      setError(e.message || 'تعذر تسجيل الدخول. تأكدي من البريد وكلمة المرور.');
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    try {
      await account.deleteSession({ sessionId: 'current' });
    } catch (e) {
      console.warn(e);
    }
    setUser(null);
    navigate('/');
  };

  const openNew = () => {
    setForm(emptyProduct);
    setEditingId(null);
    setImageFile(null);
    setShowForm(true);
    setError('');
  };

  const openEdit = (product) => {
    setForm({ ...emptyProduct, ...product });
    setEditingId(product.$id);
    setImageFile(null);
    setShowForm(true);
    setError('');
  };

  const submitProduct = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');

    try {
      let imageFileId = form.imageFileId || '';

      if (imageFile) {
        imageFileId = await uploadProductImage(imageFile);
      }

      const salePrice = Number(form.price);
      const beforeDiscount = form.oldPrice ? Number(form.oldPrice) : 0;

      const discount = beforeDiscount > salePrice && beforeDiscount > 0
        ? Math.min(99, Math.round(((beforeDiscount - salePrice) / beforeDiscount) * 100))
        : 0;

      await saveProduct({
        name: form.name.trim(),
        category: form.category,
        price: salePrice,
        discount,
        description: form.description,
        stock: Number(form.stock),
        imageUrl: form.imageUrl,
        imageFileId,
        active: Boolean(form.active),
      }, editingId);

      await refresh();
      setShowForm(false);
      setForm(emptyProduct);
      setImageFile(null);
    } catch (e) {
      setError(e.message || 'تعذر حفظ المنتج. راجعي صلاحيات Appwrite.');
    } finally {
      setBusy(false);
    }
  };

  const deleteOne = async (product) => {
    if (!window.confirm(`هل تريدين حذف «${product.name}»؟`)) return;

    try {
      await removeProduct(product.$id);
      await refresh();
    } catch (e) {
      setError(e.message || 'تعذر حذف المنتج.');
    }
  };

  const changeStatus = async (order, status) => {
    try {
      await updateOrderStatus(order.$id, status);
      await refresh();
    } catch (e) {
      setError(e.message || 'تعذر تحديث حالة الطلب.');
    }
  };

  const sales = orders
    .filter((order) => order.status !== 'ملغي')
    .reduce((sum, order) => sum + Number(order.total || 0), 0);

  if (checking) {
    return (
      <div className="admin-loading">
        <LoaderCircle className="spin" /> جارٍ التحقق من الجلسة...
      </div>
    );
  }

  if (!APPWRITE_CONFIGURED) {
    return (
      <div className="admin-gate">
        <div className="admin-gate-card">
          <div className="admin-gate-icon"><LayoutDashboard size={30} /></div>
          <span className="eyebrow">ANAQA MALL · ADMIN</span>
          <h1>لوحة تحكم صاحب المحل</h1>
          <p>
            قبل تفعيل لوحة التحكم، نحتاج ربط الموقع بمشروع Appwrite وإنشاء قاعدة البيانات ومجموعات المنتجات والطلبات.
          </p>
          <div className="config-check">
            <CircleAlert size={18} />
            <span>إعدادات Appwrite غير مكتملة بعد.</span>
          </div>
          <Link className="button button-dark" to="/">
            العودة إلى المتجر <ArrowLeft size={17} />
          </Link>
          <small>لا تضعي مفاتيح API السرية داخل الموقع؛ نستخدم إعدادات العميل العامة فقط.</small>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="login-screen">
        <div className="login-decoration">
          <div className="login-logo">
            <ShoppingBag size={29} />
            <span>الأناقة مول</span>
          </div>
          <span className="eyebrow">PRIVATE STORE MANAGEMENT</span>
          <h1>كل تفاصيل متجرك<br /><em>في مكان واحد.</em></h1>
          <p>إدارة المنتجات والطلبات والمخزون، بكل سهولة.</p>
        </div>

        <div className="login-panel">
          <Link to="/" className="back-store">
            <ArrowRightFallback /> العودة إلى المتجر
          </Link>

          <div className="login-card">
            <span className="eyebrow">WELCOME BACK</span>
            <h2>تسجيل دخول المالك</h2>
            <p>هذه المساحة مخصصة لصاحب الأناقة مول.</p>

            <form onSubmit={login}>
              <label>
                البريد الإلكتروني
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="owner@example.com"
                />
              </label>

              <label>
                كلمة المرور
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                />
              </label>

              {error && (
                <div className="form-error">
                  <CircleAlert size={15} /> {error}
                </div>
              )}

              <button className="button button-dark login-submit" disabled={busy}>
                {busy ? <LoaderCircle className="spin" size={17} /> : <LockKeyhole size={17} />}
                تسجيل الدخول
              </button>
            </form>

            <small>
              <ShieldCheck size={14} /> تسجيل الدخول محمي بواسطة Appwrite Auth.
            </small>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-layout" dir="rtl">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-brand">
          <span className="brand-mark"><ShoppingBag size={22} /></span>
          <div><strong>الأناقة مول</strong><small>لوحة الإدارة</small></div>
        </Link>

        <div className="admin-user">
          <span className="avatar">{(user.name || user.email || 'م').slice(0, 1)}</span>
          <div>
            <strong>{user.name || 'صاحب المتجر'}</strong>
            <small>{user.email}</small>
          </div>
        </div>

        <nav className="admin-nav">
          <button className={tab === 'overview' ? 'active' : ''} onClick={() => setTab('overview')}>
            <LayoutDashboard size={18} /> نظرة عامة
          </button>
          <button className={tab === 'products' ? 'active' : ''} onClick={() => setTab('products')}>
            <Boxes size={18} /> المنتجات <span>{products.length}</span>
          </button>
          <button className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>
            <ClipboardList size={18} /> الطلبات <span>{orders.length}</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <Link to="/" className="view-store">
            <ExternalLink size={16} /> عرض المتجر
          </Link>
          <button onClick={logout}>
            <LogOut size={17} /> تسجيل الخروج
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="eyebrow">ANAQA MALL · TAWERGHA</span>
            <h1>
              {tab === 'overview' ? 'نظرة عامة' : tab === 'products' ? 'إدارة المنتجات' : 'إدارة الطلبات'}
            </h1>
          </div>
          <button className="button button-outline" onClick={() => refresh()}>
            <Clock3 size={16} /> تحديث البيانات
          </button>
        </header>

        {error && (
          <div className="admin-error">
            <CircleAlert size={16} /> {error}
            <button onClick={() => setError('')}><X size={15} /></button>
          </div>
        )}

        {tab === 'overview' && (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <span className="stat-icon"><ClipboardList /></span>
                <small>إجمالي الطلبات</small>
                <strong>{orders.length}</strong>
                <em>كل الطلبات المسجلة</em>
              </div>
              <div className="stat-card">
                <span className="stat-icon"><Boxes /></span>
                <small>المنتجات النشطة</small>
                <strong>{products.filter((p) => p.active !== false).length}</strong>
                <em>ضمن كتالوج المتجر</em>
              </div>
              <div className="stat-card">
                <span className="stat-icon"><CreditCard /></span>
                <small>قيمة الطلبات</small>
                <strong>{formatPrice(sales)}</strong>
                <em>باستثناء الطلبات الملغاة</em>
              </div>
              <div className="stat-card">
                <span className="stat-icon"><PackageCheck /></span>
                <small>طلبات جديدة</small>
                <strong>{orders.filter((o) => o.status === 'جديد').length}</strong>
                <em>تحتاج إلى متابعة</em>
              </div>
            </div>

            <div className="admin-panel">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">LATEST ACTIVITY</span>
                  <h2>أحدث الطلبات</h2>
                </div>
                <button className="text-link" onClick={() => setTab('orders')}>
                  كل الطلبات <ArrowLeft size={15} />
                </button>
              </div>
              <OrdersTable orders={orders.slice(0, 5)} changeStatus={changeStatus} compact />
            </div>

            <div className="quick-actions">
              <button onClick={openNew}><Plus size={18} /> إضافة منتج جديد</button>
              <button onClick={() => setTab('orders')}><ClipboardList size={18} /> متابعة الطلبات</button>
            </div>
          </>
        )}

        {tab === 'products' && (
          <div className="admin-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">CATALOG MANAGEMENT</span>
                <h2>منتجات المتجر</h2>
              </div>
              <button className="button button-dark" onClick={openNew}>
                <Plus size={17} /> إضافة منتج
              </button>
            </div>

            <div className="admin-product-list">
              {products.map((product) => (
                <div className="admin-product-row" key={product.$id}>
                  <img src={productImageUrl(product)} alt={product.name} />
                  <div className="admin-product-info">
                    <strong>{product.name}</strong>
                    <small>{product.category} · المخزون: {product.stock ?? 0}</small>
                  </div>
                  <strong>{formatPrice(product.price)}</strong>
                  <span className={`status-pill ${product.active === false ? 'inactive' : 'active'}`}>
                    {product.active === false ? 'مخفي' : 'نشط'}
                  </span>
                  <button className="icon-button" onClick={() => openEdit(product)} title="تعديل">
                    <Pencil size={17} />
                  </button>
                  <button className="icon-button danger" onClick={() => deleteOne(product)} title="حذف">
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}
              {!products.length && (
                <div className="empty-admin">لا توجد منتجات بعد. أضيفي أول منتج للمتجر.</div>
              )}
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="admin-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">CUSTOMER ORDERS</span>
                <h2>طلبات العملاء</h2>
              </div>
              <span className="result-count">{orders.length} طلب</span>
            </div>
            <OrdersTable orders={orders} changeStatus={changeStatus} />
          </div>
        )}
      </main>

      {showForm && (
        <div className="modal-layer">
          <button className="modal-scrim" onClick={() => setShowForm(false)} aria-label="إغلاق" />

          <div className="product-modal">
            <div className="modal-heading">
              <div>
                <span className="eyebrow">PRODUCT DETAILS</span>
                <h2>{editingId ? 'تعديل المنتج' : 'إضافة منتج جديد'}</h2>
              </div>
              <button className="icon-button" onClick={() => setShowForm(false)}>
                <X />
              </button>
            </div>

            <form className="product-form" onSubmit={submitProduct}>
              <label>
                اسم المنتج
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>

              <div className="form-two">
                <label>
                  القسم
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {categories.map((item) => (
                      <option key={item.title} value={item.title}>{item.title}</option>
                    ))}
                  </select>
                </label>
                <label>
                  السعر (د.ل)
                  <input type="number" min="0" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                </label>
              </div>

              <div className="form-two">
                <label>
                  السعر قبل الخصم
                  <input type="number" min="0" value={form.oldPrice || ''} onChange={(e) => setForm({ ...form, oldPrice: e.target.value })} />
                </label>
                <label>
                  الكمية في المخزون
                  <input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
                </label>
              </div>

              <label>
                وصف المنتج
                <textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </label>

              <label className="upload-field">
                <span><ImagePlus size={18} /> صورة المنتج</span>
                <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
                <small>{imageFile ? imageFile.name : 'اختاري صورة من جهازك لرفعها إلى Appwrite Storage'}</small>
              </label>

              <label>
                أو رابط صورة (اختياري)
                <input value={form.imageUrl || ''} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://..." />
              </label>

              <div className="check-row">
                <label>
                  <input type="checkbox" checked={form.active !== false} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
                  عرض المنتج في المتجر
                </label>
              </div>

              {error && (
                <div className="form-error">
                  <CircleAlert size={15} /> {error}
                </div>
              )}

              <button className="button button-dark" disabled={busy}>
                {busy ? <LoaderCircle className="spin" size={17} /> : <Check size={17} />}
                حفظ المنتج
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function OrdersTable({ orders, changeStatus, compact = false }) {
  if (!orders.length) {
    return <div className="empty-admin">لا توجد طلبات مسجلة حتى الآن.</div>;
  }

  return (
    <div className="orders-table-wrap">
      <table className="orders-table">
        <thead>
          <tr>
            <th>العميل</th>
            <th>التاريخ</th>
            <th>المنتجات</th>
            <th>الإجمالي</th>
            <th>الحالة</th>
            {!compact && <th>الهاتف</th>}
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.$id}>
              <td>
                <strong>{order.customerName || 'عميل'}</strong>
                <small>{order.address || '—'}</small>
              </td>
              <td>{new Date(order.createdAt || order.$createdAt).toLocaleDateString('ar-LY')}</td>
              <td>
                {Array.isArray(order.items)
                  ? order.items.map((i) => `${i.name} × ${i.quantity}`).join('، ')
                  : '—'}
              </td>
              <td><strong>{formatPrice(order.total)}</strong></td>
              <td>
                <select
                  className={`status-select ${order.status === 'مكتمل' ? 'done' : order.status === 'ملغي' ? 'cancelled' : ''}`}
                  value={order.status || 'جديد'}
                  onChange={(e) => changeStatus(order, e.target.value)}
                >
                  <option>جديد</option>
                  <option>قيد التجهيز</option>
                  <option>تم التأكيد</option>
                  <option>مكتمل</option>
                  <option>ملغي</option>
                </select>
              </td>
              {!compact && <td dir="ltr">{order.customerPhone || '—'}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ArrowRightFallback() {
  return <ChevronRight size={16} />;
}

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </HashRouter>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
