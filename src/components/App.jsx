import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  SITE_INFO,
  QUICK_ISSUES,
  SERVICES,
  AREAS,
  REVIEWS,
  FAQS,
  BLOG_POSTS,
  insertItem,
  onDataChange,
  refreshFromCms
} from '../lib/data.js';
import { SERVICE_ARTICLES } from '../data/serviceArticles.js';
import LOCATION_INDEX from '../data/locations/index.json';
// ============================================================================
// DAHİLİ SVG İKONLAR (React 18 uyumlu, harici paket çakışması olmadan)
// ============================================================================

const IconBase = ({ children, className = 'w-4 h-4', ...props }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
    {...props}
  >
    {children}
  </svg>
);

const Phone = (props) => (
  <IconBase {...props}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </IconBase>
);

const MessageCircle = (props) => (
  <IconBase {...props}>
    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
  </IconBase>
);

const MapPin = (props) => (
  <IconBase {...props}>
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </IconBase>
);

const Clock = (props) => (
  <IconBase {...props}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </IconBase>
);

const ArrowRight = (props) => (
  <IconBase {...props}>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </IconBase>
);

const ArrowUpRight = (props) => (
  <IconBase {...props}>
    <path d="M7 7h10v10" />
    <path d="M7 17 17 7" />
  </IconBase>
);

const ChevronDown = (props) => (
  <IconBase {...props}>
    <path d="m6 9 6 6 6-6" />
  </IconBase>
);

const ChevronRight = (props) => (
  <IconBase {...props}>
    <path d="m9 18 6-6-6-6" />
  </IconBase>
);

const Search = (props) => (
  <IconBase {...props}>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </IconBase>
);

const Menu = (props) => (
  <IconBase {...props}>
    <line x1="4" x2="20" y1="12" y2="12" />
    <line x1="4" x2="20" y1="6" y2="6" />
    <line x1="4" x2="20" y1="18" y2="18" />
  </IconBase>
);

const X = (props) => (
  <IconBase {...props}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </IconBase>
);

const Camera = (props) => (
  <IconBase {...props}>
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
    <circle cx="12" cy="13" r="3" />
  </IconBase>
);

const Check = (props) => (
  <IconBase {...props}>
    <path d="M20 6 9 17l-5-5" />
  </IconBase>
);

const Navigation = (props) => (
  <IconBase {...props}>
    <polygon points="3 11 22 2 13 21 11 13 3 11" />
  </IconBase>
);

const Star = (props) => (
  <IconBase {...props}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </IconBase>
);

const Send = (props) => (
  <IconBase {...props}>
    <path d="m22 2-7 20-4-9-9-4Z" />
    <path d="M22 2 11 13" />
  </IconBase>
);

const Calendar = (props) => (
  <IconBase {...props}>
    <path d="M8 2v4" />
    <path d="M16 2v4" />
    <rect width="18" height="18" x="3" y="4" rx="2" />
    <path d="M3 10h18" />
  </IconBase>
);

const BookOpen = (props) => (
  <IconBase {...props}>
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
  </IconBase>
);

// ============================================================================
// ============================================================================
// RESA ÖZEL LOGO BİLEŞENİ (MİNİMAL GEOMETRİK SVG)
// ============================================================================

const WhatsAppIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

const PHONE2 = { display: '0536 394 28 63', href: 'tel:+905363942863' };

const ReSaLogo = ({ className = 'h-11' }) => (
  <img
    src="/assets/logo.png"
    alt="Resa Tesisat, İstanbul Avrupa Yakası sıhhi tesisat ve seramik"
    width="320"
    height="97"
    className={`${className} w-auto select-none`}
  />
);

// ============================================================================
// YARDIMCI BİLEŞENLER & ANİMASYONLAR
// ============================================================================

const buildWhatsAppLink = (text) =>
  `${SITE_INFO.whatsappUrl}?text=${encodeURIComponent(text)}`;

// Scroll ile yumuşak beliren animasyon sarmalayıcısı
const Reveal = ({ children, delay = 0, className = '' }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal transition-all duration-700 ease-out will-change-transform ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
    >
      {children}
    </div>
  );
};

const WIX_MEDIA = /^(https:\/\/static\.wixstatic\.com\/media\/)([^/]+~mv2\.(?:jpg|jpeg|png))$/;
const IMG_WIDTHS = [480, 800, 1200, 1600];
const wixSized = (src, w) => {
  const m = WIX_MEDIA.exec(src || '');
  if (!m) return null;
  return `${m[1]}${m[2]}/v1/fit/w_${w},h_${w},q_75,enc_auto/${m[2]}`;
};

const SafeImage = ({ src, alt, className = '', priority = false, sizes = '(min-width: 1024px) 420px, 100vw' }) => {
  const [imgSrc, setImgSrc] = useState(src);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setImgSrc(src);
    setFailed(false);
  }, [src]);

  const useSrcSet = !failed && WIX_MEDIA.test(imgSrc || '');
  const srcSet = useSrcSet
    ? IMG_WIDTHS.map((w) => `${wixSized(imgSrc, w)} ${w}w`).join(', ')
    : undefined;
  const finalSrc = useSrcSet ? wixSized(imgSrc, 800) : imgSrc;

  return (
    <img
      src={finalSrc}
      srcSet={srcSet}
      sizes={useSrcSet ? sizes : undefined}
      alt={alt}
      width={useSrcSet ? 1200 : undefined}
      height={useSrcSet ? 800 : undefined}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding={priority ? 'sync' : 'async'}
      onError={() => {
        if (!failed && useSrcSet) setFailed(true);
        else setImgSrc(SITE_INFO.fallbackImage);
      }}
      className={className}
    />
  );
};

const Breadcrumb = ({ items, onNavigate }) => (
  <nav aria-label="Breadcrumb" className="border-b border-neutral-200/80 bg-white">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center gap-2 text-xs text-neutral-600">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={item.label}>
            {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />}
            {isLast ? (
              <span className="text-neutral-900 font-medium">{item.label}</span>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate(item.path)}
                className="hover:text-neutral-900 transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            )}
          </React.Fragment>
        );
      })}
    </div>
  </nav>
);

const FaqAccordion = ({ items }) => {
  const [openIdx, setOpenIdx] = useState(0);
  return (
    <div className="divide-y divide-neutral-200 border-y border-neutral-200">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.q} className="py-5">
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? -1 : idx)}
              className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
            >
              <span className="font-heading font-semibold text-neutral-900 text-base sm:text-lg group-hover:text-[#C83228] transition-colors">
                {item.q}
              </span>
              <ChevronDown
                className={`w-5 h-5 text-neutral-400 shrink-0 transition-transform duration-300 ${
                  isOpen ? 'rotate-180 text-[#C83228]' : ''
                }`}
              />
            </button>
            <div
              className={`grid transition-all duration-300 ease-out ${
                isOpen ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <p className="text-sm sm:text-base text-neutral-600 leading-relaxed pr-8">
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// Animasyonlu Hizmet Kartı (Minimal & Efektli)
const ServiceCard = ({ service, index, onNavigate }) => (
  <Reveal delay={(index % 3) * 80}>
    <article
      onClick={() => onNavigate(`/hizmet/${service.slug}`)}
      className="group bg-white rounded-2xl border border-neutral-200/90 overflow-hidden cursor-pointer transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_20px_40px_-15px_rgba(15,23,42,0.12)] hover:border-neutral-300 flex flex-col h-full"
    >
      {/* Görsel Alanı */}
      <div className="relative aspect-[16/10] overflow-hidden bg-neutral-100">
        <SafeImage
          src={service.image}
          alt={service.title}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/35 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
        <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-white/92 backdrop-blur-sm text-neutral-900 text-[11px] font-semibold tracking-tight shadow-xs">
          {service.tag}
        </span>
        <span className="absolute bottom-3.5 right-3.5 w-9 h-9 rounded-full bg-white/95 text-neutral-900 flex items-center justify-center translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 shadow-sm">
          <ArrowUpRight className="w-4 h-4" />
        </span>
      </div>

      {/* İçerik */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs text-neutral-600 mb-2.5">
            <span className="font-medium text-neutral-800">{service.categoryLabel}</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {service.duration}
            </span>
          </div>
          <h3 className="font-heading font-bold text-xl text-neutral-900 group-hover:text-[#C83228] transition-colors mb-2.5">
            <a
              href={hrefFor(`/hizmet/${service.slug}`)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/hizmet/${service.slug}`);
              }}
            >
              {service.title}
            </a>
          </h3>
          <p className="text-sm text-neutral-600 leading-relaxed">{service.shortDesc}</p>
        </div>

        <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center justify-between text-sm font-semibold text-neutral-900">
          <span className="group-hover:text-[#C83228] transition-colors">Detaylara bak</span>
          <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-[#C83228] group-hover:translate-x-1 transition-all duration-300" />
        </div>
      </div>
    </article>
  </Reveal>
);

// ============================================================================
// SAYFA 1: ANASAYFA (/)
// ============================================================================

// Anasayfada slider altında yer alan hızlı iletişim butonları (Hemen Ara + WhatsApp Fotoğraf)
const QuickCtaBar = () => (
  <div className="bg-white rounded-2xl shadow-[0_20px_50px_-20px_rgba(15,23,42,0.18)] border border-neutral-200/90 p-3 sm:p-4 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 items-stretch">
    {/* Sol: Hemen Ara */}
    <a
      href={SITE_INFO.phoneHref}
      className="group h-full flex items-center justify-between gap-4 p-5 sm:p-6 rounded-xl bg-[#C83228] hover:bg-[#AE271E] text-white transition-all duration-300"
    >
      <div className="flex items-center gap-4 min-w-0">
        <div className="w-12 h-12 rounded-full bg-white/15 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
          <Phone className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <span className="block text-xs text-white font-medium">
            Acil bir durum varsa direkt arayın
          </span>
          <span className="block font-heading font-bold text-xl sm:text-2xl tracking-tight mt-0.5">
            {SITE_INFO.phoneDisplay}
          </span>
        </div>
      </div>
      <ArrowRight className="w-5 h-5 text-white group-hover:translate-x-1 transition-transform shrink-0" />
    </a>

    {/* Sağ: WhatsApp Fotoğraf Gönder */}
    <a
      href={buildWhatsAppLink(
        'Merhaba Resa Tesisat, evdeki arızanın fotoğrafını gönderip bilgi almak istiyorum.'
      )}
      target="_blank"
      rel="noopener noreferrer"
      className="group h-full flex items-center justify-between gap-4 p-5 sm:p-6 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white transition-all duration-300"
    >
      <div className="flex items-center gap-4 min-w-0">
        <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
          <Camera className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <span className="block text-xs text-neutral-400 font-medium">
            Arızanın fotoğrafını atın, ne gerektiğini bakalım
          </span>
          <span className="block font-heading font-bold text-lg sm:text-xl tracking-tight mt-0.5">
            WhatsApp&apos;tan Fotoğraf Gönder
          </span>
        </div>
      </div>
      <ArrowUpRight className="w-5 h-5 text-neutral-400 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
    </a>
  </div>
);

const HomePage = ({ onNavigate }) => {
  const [selectedIssueId, setSelectedIssueId] = useState(QUICK_ISSUES[0].id);
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeServiceSlug, setActiveServiceSlug] = useState(SERVICES[0].slug);

  // Müşteri yorumları state'i ve yorum ekleme formu
  const [reviewsList, setReviewsList] = useState(REVIEWS);
  const [reviewForm, setReviewForm] = useState({
    name: '',
    place: 'Bakırköy',
    job: SERVICES[0].title,
    rating: 5,
    text: ''
  });
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const currentIssue = useMemo(
    () => QUICK_ISSUES.find((i) => i.id === selectedIssueId) || QUICK_ISSUES[0],
    [selectedIssueId]
  );

  const filteredServices = useMemo(() => {
    if (activeCategory === 'all') return SERVICES;
    return SERVICES.filter((s) => s.category === activeCategory);
  }, [activeCategory]);

  // Kategori değiştiğinde önizlemedeki aktif hizmeti güncelle
  useEffect(() => {
    if (
      filteredServices.length > 0 &&
      !filteredServices.some((s) => s.slug === activeServiceSlug)
    ) {
      setActiveServiceSlug(filteredServices[0].slug);
    }
  }, [filteredServices, activeServiceSlug]);

  const previewService = useMemo(
    () =>
      filteredServices.find((s) => s.slug === activeServiceSlug) ||
      filteredServices[0] ||
      SERVICES[0],
    [filteredServices, activeServiceSlug]
  );

  const [reviewError, setReviewError] = useState('');
  const [reviewSending, setReviewSending] = useState(false);

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewForm.name.trim() || !reviewForm.text.trim()) return;
    setReviewError('');
    setReviewSending(true);
    insertItem('Reviews', {
      name: reviewForm.name.trim(),
      place: reviewForm.place,
      job: reviewForm.job,
      rating: reviewForm.rating,
      text: reviewForm.text.trim(),
      sortOrder: 0
    })
      .catch((err) => {
        setReviewError(
          'Yorumunuz ekranda göründü ama kaydedilemedi. Birazdan tekrar deneyebilirsiniz.'
        );
        if (typeof console !== 'undefined') console.warn('Yorum kaydedilemedi:', err.message);
      })
      .finally(() => setReviewSending(false));
    setReviewsList((prev) => [
      {
        name: reviewForm.name.trim(),
        place: reviewForm.place,
        job: reviewForm.job,
        rating: reviewForm.rating,
        text: reviewForm.text.trim()
      },
      ...prev
    ]);
    setReviewForm({
      name: '',
      place: 'Bakırköy',
      job: SERVICES[0].title,
      rating: 5,
      text: ''
    });
    setReviewSubmitted(true);
  };

  return (
    <div>
      {/* 1. BÜYÜK AÇILIŞ BANNER'I (FULL-BLEED EDITORIAL HERO) */}
      <section className="relative bg-neutral-950 text-white overflow-hidden">
        {/* Arka Plan Görseli + Çok Hafif Yavaş Yakınlaşma */}
        <div className="absolute inset-0">
          <SafeImage
            src={SITE_INFO.heroImage}
            priority
            sizes="100vw"
            alt="Resa Tesisat İstanbul Avrupa Yakası Sıhhi Tesisat ve Seramik İşçiliği"
            className="w-full h-full object-cover hero-zoom opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/60 to-neutral-950/30" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-24 sm:pt-28 sm:pb-28 lg:pt-36 lg:pb-32 min-h-[540px] lg:min-h-[620px] flex flex-col justify-end">
          <div className="max-w-3xl space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-medium text-neutral-200 bg-white/10 backdrop-blur-md border border-white/15 px-4 py-1.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>İstanbul Avrupa Yakası Tüm İlçeler • 7/24 Açık</span>
            </div>

            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-white">
              Kırmadan su kaçağı tespiti, petek temizliği ve her türlü tesisat işi.
            </h1>

            <p className="text-base sm:text-lg lg:text-xl text-neutral-200/95 leading-relaxed max-w-2xl font-normal">
              Resa Tesisat olarak İstanbul Avrupa Yakası’nın 25 ilçesinin tamamına mobil servis
              araçlarımızla geliyoruz; tamir sırasında kırılan fayans olursa onu da kendimiz
              kapatıyoruz.
            </p>
          </div>
        </div>
      </section>

      {/* 2. BANNER ALTI HIZLI YÖNLENDİRME BARI (TEK BAR: ARAMA + WHATSAPP FOTOĞRAF) */}
      <section className="relative z-10 -mt-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <QuickCtaBar />

          {/* Minimal Bilgi Satırı */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-neutral-600 px-1">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2.5">
              <span className="inline-flex items-center gap-2 font-medium text-neutral-800">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                Başlamadan önce net fiyat söylüyoruz
              </span>
              <span className="inline-flex items-center gap-2 font-medium text-neutral-800">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                Kırılan fayansı kendimiz kapatıyoruz
              </span>
              <span className="inline-flex items-center gap-2 font-medium text-neutral-800">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                Avrupa Yakası’nın 25 ilçesine 7/24 servis
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. KREATİF & İNTERAKTİF HİZMETLER VİTRİNİ (SPLIT SPOTLIGHT + DİZİN) */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 pb-8 border-b border-neutral-200">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C83228] mb-2.5">
                  Neler Yapıyoruz
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold text-neutral-900 tracking-tight leading-tight">
                  Evdeki su, gaz, kalorifer ve seramik işleri
                </h2>
              </div>

              {/* Sade Kategori Seçici */}
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'all', label: `Hepsi (${SERVICES.length})` },
                  { id: 'su', label: 'Su & Kaçak' },
                  { id: 'isitma', label: 'Isıtma & Gaz' },
                  { id: 'vitrifiye', label: 'Vitrifiye & Tamir' },
                  { id: 'seramik', label: 'Seramik' }
                ].map((cat) => {
                  const active = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 cursor-pointer ${
                        active
                          ? 'bg-neutral-900 text-white shadow-xs'
                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200/80 hover:text-neutral-900'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>

          {/* Masaüstü: Sol İnteraktif Numaralı Dizin + Sağ Canlı Görsel Sahnesi */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Sol Sütun: Etkileşimli Hizmet Listesi */}
            <div className="lg:col-span-7 divide-y divide-neutral-200 border-b border-neutral-200">
              {filteredServices.map((service, index) => {
                const isSelected = previewService.slug === service.slug;
                return (
                  <div
                    key={service.slug}
                    onMouseEnter={() => setActiveServiceSlug(service.slug)}
                    onClick={() => onNavigate(`/hizmet/${service.slug}`)}
                    className={`group py-5 px-3 sm:px-4 -mx-3 sm:-mx-4 rounded-2xl transition-all duration-300 cursor-pointer ${
                      isSelected
                        ? 'bg-[#F7F8FA]'
                        : 'hover:bg-[#F7F8FA]/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4 sm:gap-5 min-w-0">
                        <span
                          className={`font-heading text-xs sm:text-sm font-bold w-6 shrink-0 transition-colors ${
                            isSelected ? 'text-[#C83228]' : 'text-neutral-600'
                          }`}
                        >
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h3
                              className={`font-heading font-bold text-lg sm:text-xl tracking-tight transition-colors ${
                                isSelected
                                  ? 'text-neutral-950'
                                  : 'text-neutral-800 group-hover:text-neutral-950'
                              }`}
                            >
                              {service.title}
                            </h3>
                            <span className="hidden sm:inline-block text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white border border-neutral-200 text-neutral-600">
                              {service.tag}
                            </span>
                          </div>
                          <p className="text-sm text-neutral-600 mt-1 line-clamp-1">
                            {service.shortDesc}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="hidden sm:inline-flex items-center gap-1 text-xs text-neutral-600">
                          <Clock className="w-3.5 h-3.5" />
                          {service.duration}
                        </span>
                        <span
                          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 ${
                            isSelected
                              ? 'bg-[#C83228] text-white translate-x-0.5'
                              : 'bg-neutral-100 text-neutral-600 group-hover:bg-neutral-900 group-hover:text-white'
                          }`}
                        >
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              <div className="pt-6">
                <button
                  type="button"
                  onClick={() => onNavigate('/hizmetler')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-900 hover:text-[#C83228] transition-colors cursor-pointer"
                >
                  <span>Tüm hizmetleri arama ve filtreyle incele</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Sağ Sütun: Sticky Canlı Görsel & Detay Önizleme Sahnesi */}
            <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-28">
              <div
                key={previewService.slug}
                className="bg-white rounded-3xl border border-neutral-200/90 overflow-hidden shadow-[0_24px_60px_-24px_rgba(15,23,42,0.16)] animate-fade-in"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100">
                  <SafeImage
                    src={previewService.image}
                    alt={previewService.title}
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/70 via-neutral-950/15 to-transparent" />
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-neutral-900 text-xs font-semibold">
                      {previewService.categoryLabel}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-neutral-950/70 backdrop-blur-sm text-white text-xs font-medium inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {previewService.duration}
                    </span>
                  </div>
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <span className="text-xs font-medium text-neutral-300 block mb-1">
                      {previewService.tag}
                    </span>
                    <h3 className="font-heading font-bold text-2xl leading-tight">
                      {previewService.title}
                    </h3>
                  </div>
                </div>

                <div className="p-6 space-y-5">
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    {previewService.shortDesc}
                  </p>

                  <div className="p-4 rounded-xl bg-[#F7F8FA] border border-neutral-200/70 text-xs text-neutral-600">
                    <span className="font-semibold text-neutral-900 block mb-1">
                      Kullanılan ekipman:
                    </span>
                    {previewService.equipment}
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => onNavigate(`/hizmet/${previewService.slug}`)}
                      className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-neutral-950 hover:bg-[#C83228] text-white font-semibold text-sm transition-colors cursor-pointer"
                    >
                      <span>Detayları Gör</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <a
                      href={buildWhatsAppLink(
                        `Merhaba Resa Tesisat, "${previewService.title}" için bilgi almak istiyorum.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-900 font-semibold text-sm transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-600" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PRATİK SORUN YÖNLENDİRİCİ ("Şu an ne yaşıyorsunuz?") */}
      <section className="py-20 bg-[#F7F8FA] border-y border-neutral-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C83228]">
                  Biz gelene kadar
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight leading-tight">
                  Şu an hangisi başınıza geldi?
                </h2>
                <p className="text-neutral-600 text-base leading-relaxed">
                  Aşağıdan yaşadığınız sorunu seçin; usta gelene kadar suyu ya da gazı nasıl
                  güvene alacağınızı hemen görün.
                </p>

                <div className="flex flex-wrap gap-2 pt-2">
                  {QUICK_ISSUES.map((item) => {
                    const active = item.id === selectedIssueId;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedIssueId(item.id)}
                        className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                          active
                            ? 'bg-neutral-900 text-white shadow-sm'
                            : 'bg-white text-neutral-700 border border-neutral-200 hover:border-neutral-400'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-7">
                <div
                  key={currentIssue.id}
                  className="bg-white rounded-2xl p-7 sm:p-9 border border-neutral-200/90 shadow-xs space-y-6 animate-fade-in"
                >
                  <div className="flex items-center justify-between gap-4 border-b border-neutral-100 pb-4">
                    <h3 className="font-heading font-bold text-xl sm:text-2xl text-neutral-900">
                      {currentIssue.label}
                    </h3>
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-neutral-100 text-neutral-700 shrink-0">
                      {currentIssue.time}
                    </span>
                  </div>

                  <p className="text-neutral-700 text-base leading-relaxed">
                    {currentIssue.advice}
                  </p>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <a
                      href={SITE_INFO.phoneHref}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#C83228] hover:bg-[#AE271E] text-white font-semibold text-sm transition-colors"
                    >
                      <Phone className="w-4 h-4" />
                      <span>Ara: {SITE_INFO.phoneDisplay}</span>
                    </a>
                    <a
                      href={buildWhatsAppLink(currentIssue.waText)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-sm transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-400" />
                      <span>WhatsApp&apos;tan yaz</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/hizmet/${currentIssue.slug}`)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-3.5 rounded-xl text-sm font-semibold text-neutral-600 hover:text-neutral-900 cursor-pointer"
                    >
                      <span>İlgili sayfa</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. SERAMİK AVANTAJI (BÜYÜK GÖRSEL + SAMİMİ ANLATIM) */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
              <div className="lg:col-span-6">
                <div className="rounded-2xl overflow-hidden aspect-[4/3] bg-neutral-100 group">
                  <SafeImage
                    src={SITE_INFO.ceramicImage}
                    alt="Boru tamiri sonrası seramik ve fayans kapatma işi"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 space-y-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C83228]">
                  Banyo yarım kalmasın
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight leading-tight">
                  Tesisat bitince kırılan fayans için usta aramayın.
                </h2>
                <p className="text-neutral-600 text-base leading-relaxed">
                  Su kaçağı tamir edildiğinde 1-2 fayans kırılır ve çoğu zaman o kadar küçük iş için
                  fayansçı bulmak günler sürer. Biz seramik ve fayans işini de kendimiz yapıyoruz;
                  boruyu tamir ettikten sonra açılan yeri aynı gün kapatıp derzini çekiyoruz.
                </p>

                <div className="space-y-3 pt-1 text-sm sm:text-base text-neutral-800">
                  <div className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-[#C83228] shrink-0" />
                    <span>Kırılan yerin sıvası, seramiği ve derzi aynı gün biter</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-[#C83228] shrink-0" />
                    <span>Duşakabin ve banyo zemini derz yenileme işleri</span>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('/hizmet/seramik-fayans-onarim-doseme')}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-900 hover:text-[#C83228] border-b border-neutral-900 hover:border-[#C83228] pb-1 transition-colors cursor-pointer"
                  >
                    <span>Seramik işlerimize göz atın</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. NASIL İLERLİYORUZ? (SADE 3 ADIM) */}
      <section className="py-20 bg-[#F7F8FA] border-y border-neutral-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-xl mb-14">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C83228] mb-2">
                Nasıl çalışıyoruz
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight">
                Uzun prosedür yok, 3 adımda çözüyoruz
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {[
              {
                num: '01',
                title: 'Arayın ya da fotoğraf atın',
                desc: '0533 344 67 04’ü arayın veya arızanın fotoğrafını WhatsApp’tan gönderin. Ne gerektiğini telefonda konuşalım.'
              },
              {
                num: '02',
                title: 'Yerinde bakalım, fiyatı söyleyelim',
                desc: 'Adresinize gelip cihazla veya gözle sorunu netleştiriyoruz. Malzeme ve işçilik ne tutacaksa başlamadan söylüyoruz.'
              },
              {
                num: '03',
                title: 'Tamir edip temiz bırakalım',
                desc: 'Onayınızla işe başlıyor, arızayı gideriyoruz. Fayans kırıldıysa onu da kapatıp ortalığı temizleyerek çıkıyoruz.'
              }
            ].map((step, idx) => (
              <Reveal key={step.num} delay={idx * 100}>
                <div className="border-t border-neutral-300 pt-6 space-y-3">
                  <span className="font-heading text-sm font-bold text-[#C83228]">{step.num}</span>
                  <h3 className="font-heading text-xl font-bold text-neutral-900">{step.title}</h3>
                  <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. BÖLGELER VE YEREL GÜVEN */}
      <section className="py-20 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-7 space-y-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C83228]">
                  Nereye geliyoruz
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight leading-tight">
                  İstanbul Avrupa Yakası’nın 25 ilçesinin tamamına hizmet veriyoruz
                </h2>
                <p className="text-neutral-600 text-base leading-relaxed">
                  Avrupa Yakası’nın her noktasına donanımlı mobil araçlarımızla aynı gün çıkıyoruz.
                  Bakırköy’den Beşiktaş’a, Beylikdüzü’nden Şişli ve Sarıyer’e kadar tüm ilçelerde su
                  kaçağı tespiti, petek temizliği ve tesisat onarımı yapıyoruz.
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {[
                    'Bakırköy',
                    'Bahçelievler',
                    'Beylikdüzü',
                    'Avcılar',
                    'Başakşehir',
                    'Küçükçekmece',
                    'Bağcılar',
                    'Esenyurt',
                    'Fatih',
                    'Şişli',
                    'Beşiktaş',
                    'Sarıyer',
                    '+13 ilçe daha'
                  ].map((area) => (
                    <span
                      key={area}
                      className="px-3.5 py-2 rounded-full bg-neutral-100 text-neutral-800 text-sm font-medium"
                    >
                      {area}
                    </span>
                  ))}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => onNavigate('/bolgeler')}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-900 hover:text-[#C83228] transition-colors cursor-pointer"
                  >
                    <span>Avrupa Yakası’ndaki tüm 25 ilçeyi gör</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#F7F8FA] rounded-2xl p-7 sm:p-8 border border-neutral-200/80 space-y-6">
                <div>
                  <h3 className="font-heading font-bold text-lg text-neutral-900 mb-2">
                    Dükkanımız belli, yerimiz belli
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    İnternette sadece numara koyup iş bitince ulaşılamayan çağrı merkezlerinden
                    değiliz. Sabit servis merkezimiz ve Avrupa Yakası genelinde çalışan mobil
                    araçlarımızla yaptığımız her işin arkasındayız.
                  </p>
                </div>
                <div className="pt-5 border-t border-neutral-200">
                  <h3 className="font-heading font-bold text-lg text-neutral-900 mb-2">
                    Başlamadan önce net fiyat
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    Arızayı gördükten sonra malzeme ve işçilik dahil toplam tutarı baştan
                    söylüyoruz; onayınız olmadan hiçbir işleme başlamıyoruz.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. MÜŞTERİ YORUMLARI + CANLI YORUM YAZMA ALANI */}
      <section className="py-20 lg:py-24 bg-[#F7F8FA] border-y border-neutral-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C83228] mb-2">
                  Müşterilerimiz ne diyor
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight">
                  Avrupa Yakası genelinden yorumlar
                </h2>
              </div>
              <span className="text-sm font-medium text-neutral-600">
                Toplam {reviewsList.length} müşteri değerlendirmesi
              </span>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {reviewsList.map((rev, idx) => (
              <Reveal key={`${rev.name}-${idx}`} delay={(idx % 3) * 80} className="h-full">
                <article className="bg-white rounded-2xl p-7 border border-neutral-200/90 h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="inline-block text-xs font-semibold text-neutral-600">
                        {rev.job}
                      </span>
                      <div role="img" className="flex items-center gap-0.5 text-amber-500" aria-label={`${rev.rating} yıldız`}>
                        {Array.from({ length: rev.rating || 5 }).map((_, starIdx) => (
                          <Star key={starIdx} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
                      &ldquo;{rev.text}&rdquo;
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-600">
                    <span className="font-semibold text-neutral-900">{rev.name}</span>
                    <span>{rev.place}</span>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          {/* Müşteri Yorum Yazma Alanı */}
          <Reveal>
            <div className="bg-white rounded-2xl p-6 sm:p-8 lg:p-10 border border-neutral-200/90 shadow-xs">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                <div className="lg:col-span-4 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C83228]">
                    Siz de paylaşın
                  </p>
                  <h3 className="font-heading text-2xl font-bold text-neutral-900 tracking-tight">
                    Bizden hizmet aldınız mı? Yorumunuzu yazın
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    Deneyiminizi paylaşarak İstanbul Avrupa Yakası’nda tesisatçı arayan diğer
                    komşularımıza yardımcı olabilirsiniz.
                  </p>
                </div>

                <div className="lg:col-span-8">
                  {reviewSubmitted && !reviewError && (
                    <div className="mb-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Teşekkür ederiz, yorumunuz başarıyla eklendi.</span>
                    </div>
                  )}
                  {reviewError && (
                    <div className="mb-5 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
                      {reviewError}
                    </div>
                  )}

                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label htmlFor="rv-name" className="block text-xs font-semibold text-neutral-700 mb-1.5">
                          Adınız Soyadınız
                        </label>
                        <input
 id="rv-name"
                          type="text"
                          required
                          value={reviewForm.name}
                          onChange={(e) =>
                            setReviewForm({ ...reviewForm, name: e.target.value })
                          }
                          placeholder="Örn: Emre T."
                          className="w-full px-4 py-3 rounded-xl bg-[#F7F8FA] border border-neutral-200 text-sm focus:bg-white focus:border-neutral-900 outline-none transition-colors"
                        />
                      </div>

                      <div>
                        <label htmlFor="rv-place" className="block text-xs font-semibold text-neutral-700 mb-1.5">
                          İlçe
                        </label>
                        <select
 id="rv-place"
                          value={reviewForm.place}
                          onChange={(e) =>
                            setReviewForm({ ...reviewForm, place: e.target.value })
                          }
                          className="w-full px-4 py-3 rounded-xl bg-[#F7F8FA] border border-neutral-200 text-sm focus:bg-white focus:border-neutral-900 outline-none transition-colors"
                        >
                          {AREAS.allEuropeanDistricts.map((district) => (
                            <option key={district} value={district}>
                              {district}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="rv-job" className="block text-xs font-semibold text-neutral-700 mb-1.5">
                          Aldığınız Hizmet
                        </label>
                        <select
 id="rv-job"
                          value={reviewForm.job}
                          onChange={(e) =>
                            setReviewForm({ ...reviewForm, job: e.target.value })
                          }
                          className="w-full px-4 py-3 rounded-xl bg-[#F7F8FA] border border-neutral-200 text-sm focus:bg-white focus:border-neutral-900 outline-none transition-colors"
                        >
                          {SERVICES.map((s) => (
                            <option key={s.slug} value={s.title}>
                              {s.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="rv-text" className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Yorumunuz
                      </label>
                      <textarea
 id="rv-text"
                        rows={3}
                        required
                        value={reviewForm.text}
                        onChange={(e) =>
                          setReviewForm({ ...reviewForm, text: e.target.value })
                        }
                        placeholder="Ustalık, temizlik ve hız konusundaki deneyiminizi kısaca yazabilirsiniz..."
                        className="w-full px-4 py-3 rounded-xl bg-[#F7F8FA] border border-neutral-200 text-sm focus:bg-white focus:border-neutral-900 outline-none transition-colors"
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-neutral-700">Puanınız:</span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                              aria-label={`${star} yıldız`}
                              className="p-1 cursor-pointer focus:outline-none"
                            >
                              <Star
                                className={`w-5 h-5 transition-colors ${
                                  star <= reviewForm.rating
                                    ? 'text-amber-500 fill-amber-500'
                                    : 'text-neutral-300'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={reviewSending}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-neutral-950 hover:bg-[#C83228] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                        <span>{reviewSending ? 'Gönderiliyor...' : 'Yorumu Gönder'}</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 9. SIKÇA SORULAN SORULAR (TAM HİZALI 12 SÜTUN DÜZENİ) */}
      <section className="py-20 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C83228]">
                  Aklınızdakiler
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight leading-tight">
                  Sıkça Sorulan Sorular
                </h2>
                <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                  Aradığınız cevabı burada bulamadıysanız bizi doğrudan arayabilir ya da WhatsApp’tan
                  sorabilirsiniz.
                </p>
                <div className="pt-2">
                  <a
                    href={SITE_INFO.phoneHref}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-900 hover:text-[#C83228] transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#C83228]" />
                    <span>{SITE_INFO.phoneDisplay}</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-8">
                <FaqAccordion items={FAQS} />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 9.5 BLOG & PRATİK REHBERLER ÖNİZLEME */}
      <section className="py-20 bg-[#F7F8FA] border-t border-neutral-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div className="max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C83228] mb-2">
                  Blog &amp; Pratik Bilgiler
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight">
                  Evdeki arızalar için kısa rehberler
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/blog')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-900 hover:text-[#C83228] transition-colors cursor-pointer self-start sm:self-auto"
              >
                <span>Tüm yazıları gör ({BLOG_POSTS.length})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {BLOG_POSTS.slice(0, 3).map((post, idx) => (
              <Reveal key={post.slug} delay={idx * 80} className="h-full">
                <article
                  onClick={() => onNavigate(`/blog/${post.slug}`)}
                  className="group bg-white rounded-2xl border border-neutral-200/90 overflow-hidden cursor-pointer transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_20px_40px_-15px_rgba(15,23,42,0.12)] flex flex-col h-full"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-neutral-100">
                    <SafeImage
                      src={post.image}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-neutral-900 text-[11px] font-semibold">
                      {post.categoryLabel}
                    </span>
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-3 text-xs text-neutral-600 mb-2.5">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {post.date}
                        </span>
                        <span>•</span>
                        <span>{post.readTime}</span>
                      </div>
                      <h3 className="font-heading font-bold text-lg sm:text-xl text-neutral-900 group-hover:text-[#C83228] transition-colors leading-snug mb-2.5">
                        <a
                          href={hrefFor(`/blog/${post.slug}`)}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(`/blog/${post.slug}`);
                          }}
                        >
                          {post.title}
                        </a>
                      </h3>
                      <p className="text-sm text-neutral-600 leading-relaxed line-clamp-2">
                        {post.excerpt}
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-neutral-100 flex items-center justify-between text-sm font-semibold text-neutral-900">
                      <span className="group-hover:text-[#C83228] transition-colors">
                        Yazıyı oku
                      </span>
                      <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-[#C83228] group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 10. ALT ÇAĞRI BANDI */}
      <section className="bg-neutral-950 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight">
              Evde bir arıza varsa bekletmeyin, arayın bakalım.
            </h2>
            <p className="text-neutral-400 text-sm sm:text-base mt-2">
              {SITE_INFO.addressFull}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto shrink-0">
            <a
              href={SITE_INFO.phoneHref}
              className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-[#C83228] hover:bg-[#AE271E] text-white font-semibold text-base transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>{SITE_INFO.phoneDisplay}</span>
            </a>
            <a
              href={buildWhatsAppLink('Merhaba, tesisat işi için bilgi almak istiyorum.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-white text-neutral-950 hover:bg-neutral-200 font-semibold text-base transition-colors"
            >
              <Camera className="w-4 h-4 text-emerald-600" />
              <span>Fotoğraf Gönder</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

// ============================================================================
// SAYFA 2: HİZMETLER (/hizmetler)
// ============================================================================

const ServicesPage = ({ onNavigate }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  const filtered = useMemo(() => {
    return SERVICES.filter((s) => {
      const catOk = category === 'all' || s.category === category;
      const q = query.toLowerCase().trim();
      const qOk =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.shortDesc.toLowerCase().includes(q) ||
        s.categoryLabel.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [query, category]);

  return (
    <div className="bg-white min-h-screen">
      <Breadcrumb
        items={[{ label: 'Anasayfa', path: '/' }, { label: 'Hizmetler' }]}
        onNavigate={onNavigate}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C83228] mb-2">
            Hizmetlerimiz
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight">
            Yaptığımız tüm tesisat ve seramik işleri
          </h1>
          <p className="text-neutral-600 mt-3 text-base">
            Aradığınız işi aşağıdan seçebilir ya da doğrudan yazarak bulabilirsiniz.
          </p>
        </div>

        {/* Arama ve Filtre */}
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center pb-8 mb-10 border-b border-neutral-200">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Ara"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Örn: petek, kaçak, klozet, seramik..."
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-neutral-100/80 border border-transparent focus:bg-white focus:border-neutral-900 text-sm outline-none transition-all"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'Hepsi' },
              { id: 'su', label: 'Su & Kaçak' },
              { id: 'isitma', label: 'Isıtma & Gaz' },
              { id: 'vitrifiye', label: 'Vitrifiye & Tamir' },
              { id: 'seramik', label: 'Seramik' }
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                  category === cat.id
                    ? 'bg-neutral-900 text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-neutral-600">Aradığınız kelimeyle eşleşen bir hizmet bulunamadı.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
              }}
              className="mt-3 text-sm font-semibold text-[#C83228] cursor-pointer"
            >
              Tüm hizmetleri göster
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filtered.map((service, index) => (
              <ServiceCard
                key={service.slug}
                service={service}
                index={index}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// SAYFA 3: DİNAMİK HİZMET DETAYI (/hizmet/:slug)
// ============================================================================

// **kalın** işaretlerini <strong>, [metin](/adres) yazımını site içi bağlantı yapar
const renderRich = (text) =>
  String(text)
    .split(/(\*\*[^*]+\*\*|\[[^\]]+\]\(\/[^)]*\))/g)
    .filter(Boolean)
    .map((part, i) =>
      part.startsWith('**') && part.endsWith('**') ? (
        <strong key={i} className="font-semibold text-neutral-900">
          {part.slice(2, -2)}
        </strong>
      ) : /^\[.+\]\(\/.*\)$/.test(part) ? (
        <a
          key={i}
          href={part.slice(part.indexOf('](') + 2, -1)}
          className="font-medium text-[#C83228] underline underline-offset-4 decoration-[#C83228]/40 hover:decoration-[#C83228]"
        >
          {part.slice(1, part.indexOf(']('))}
        </a>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      )
    );

const ArticleParagraphs = ({ items }) =>
  (items || []).map((t) => (
    <p key={t} className="text-neutral-700 text-base leading-relaxed">
      {renderRich(t)}
    </p>
  ));

const ArticleList = ({ items }) =>
  items && items.length ? (
    <ul className="space-y-2.5">
      {items.map((t) => (
        <li key={t} className="flex items-start gap-3 text-neutral-700 text-base leading-relaxed">
          <Check className="w-5 h-5 text-[#C83228] shrink-0 mt-0.5" />
          <span>{renderRich(t)}</span>
        </li>
      ))}
    </ul>
  ) : null;

// Hizmet sayfası sonu: SEO ve GEO odaklı makale (H2 ve H3 hiyerarşisi)
const ServiceArticle = ({ article }) => (
  <article className="space-y-8 pt-8 border-t border-neutral-200">
    {article.sections.map((section) => (
      <section key={section.h2} className="space-y-4">
        <h2 className="font-heading text-2xl font-bold text-neutral-900">{section.h2}</h2>
        <ArticleParagraphs items={section.body} />
        <ArticleList items={section.list} />
        {(section.subs || []).map((sub) => (
          <div key={sub.h3} className="space-y-2.5 pl-0">
            <h3 className="font-heading text-lg font-semibold text-neutral-900">{sub.h3}</h3>
            <ArticleParagraphs items={sub.body} />
          </div>
        ))}
        <ArticleParagraphs items={section.body2} />
      </section>
    ))}
  </article>
);

// 20 soruluk SSS bölümü: soru başlıkları H3
const ServiceFaqSection = ({ title, faqs }) => {
  const [openIdx, setOpenIdx] = useState(0);
  return (
    <section className="space-y-4 pt-8 border-t border-neutral-200">
      <h2 className="font-heading text-2xl font-bold text-neutral-900">
        {title} Hakkında Sıkça Sorulan Sorular
      </h2>
      <div className="divide-y divide-neutral-200 border-y border-neutral-200">
        {faqs.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.q} className="py-5">
              <h3 className="font-heading font-semibold text-neutral-900 text-base sm:text-lg">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                >
                  <span className="group-hover:text-[#C83228] transition-colors">{item.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-neutral-400 shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180 text-[#C83228]' : ''
                    }`}
                  />
                </button>
              </h3>
              <div
                className={`grid transition-all duration-300 ease-out ${
                  isOpen ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <p className="text-sm sm:text-base text-neutral-600 leading-relaxed pr-8">
                    {item.a}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

// "Diğer Hizmetler" kutusunda ilgili işler öne gelsin. Listede olmayan sayfa ilk üç hizmeti gösterir.
const RELATED_SLUGS = {
  'dusakabin-montaji-tamiri': ['seramik-fayans-onarim-doseme', 'batarya-degisimi', 'kamerali-kacak-su-tespiti'],
  'seramik-fayans-onarim-doseme': ['dusakabin-montaji-tamiri', 'kamerali-kacak-su-tespiti', 'petek-temizligi'],
  'batarya-degisimi': ['dusakabin-montaji-tamiri', 'kamerali-kacak-su-tespiti', 'petek-temizligi'],
  'klozet-degisimi-montaji': ['dusakabin-montaji-tamiri', 'kamerali-kacak-su-tespiti', 'petek-temizligi']
};

const ServiceDetailPage = ({ slug, onNavigate }) => {
  const service = useMemo(
    () => SERVICES.find((s) => s.slug === slug) || SERVICES[0],
    [slug]
  );

  const related = useMemo(
    () => {
      const picked = (RELATED_SLUGS[service.slug] || [])
        .map((relSlug) => SERVICES.find((s) => s.slug === relSlug))
        .filter(Boolean);
      return picked.length ? picked : SERVICES.filter((s) => s.slug !== service.slug).slice(0, 3);
    },
    [service.slug]
  );

  const article = SERVICE_ARTICLES[service.slug];

  return (
    <div className="bg-white min-h-screen">
      <Breadcrumb
        items={[
          { label: 'Anasayfa', path: '/' },
          { label: 'Hizmetler', path: '/hizmetler' },
          { label: service.title }
        ]}
        onNavigate={onNavigate}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Sol İçerik */}
          <div className="lg:col-span-8 space-y-10 animate-fade-in">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-neutral-600">
                <span className="px-3 py-1 rounded-full bg-neutral-100 text-neutral-800">
                  {service.categoryLabel}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  Ortalama süre: {service.duration}
                </span>
              </div>

              <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-900 tracking-tight leading-tight">
                {service.title}
              </h1>

              <p className="text-lg text-neutral-600 leading-relaxed">{service.shortDesc}</p>
            </div>

            <div className="rounded-2xl overflow-hidden aspect-[16/9] bg-neutral-100">
              <SafeImage
                src={service.image}
                alt={service.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Ne Zaman Aramalısınız */}
            <section className="space-y-4">
              <h2 className="font-heading text-2xl font-bold text-neutral-900">
                Ne zaman aramanız gerekir?
              </h2>
              <ul className="space-y-3">
                {service.whenToCall.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-neutral-700 text-base leading-relaxed"
                  >
                    <Check className="w-5 h-5 text-[#C83228] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Nasıl Yapıyoruz */}
            <section className="space-y-5 pt-4 border-t border-neutral-200">
              <h2 className="font-heading text-2xl font-bold text-neutral-900">
                Adım adım nasıl yapıyoruz?
              </h2>
              <div className="space-y-4">
                {service.steps.map((step, idx) => (
                  <div
                    key={step}
                    className="flex items-start gap-4 p-4 rounded-xl bg-[#F7F8FA] border border-neutral-200/70"
                  >
                    <span className="font-heading font-bold text-sm text-[#C83228] mt-0.5">
                      0{idx + 1}
                    </span>
                    <p className="text-neutral-700 text-sm sm:text-base leading-relaxed">{step}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs sm:text-sm text-neutral-600">
                <strong className="text-neutral-800">Kullandığımız ekipman:</strong>{' '}
                {service.equipment}
              </p>
            </section>

            {/* Bu İşle İlgili Sorular */}
            <section className="space-y-4 pt-4 border-t border-neutral-200">
              <h2 className="font-heading text-2xl font-bold text-neutral-900">
                Bu işlemle ilgili sorulanlar
              </h2>
              <FaqAccordion items={service.faqs} />
            </section>

            {article && <ServiceArticle key={`a-${service.slug}`} article={article} />}
            {article && (
              <ServiceFaqSection key={`f-${service.slug}`} title={service.title} faqs={article.faqs} />
            )}
          </div>

          {/* Sağ Sabit İletişim Kartı */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
            <div className="bg-[#F7F8FA] rounded-2xl p-6 sm:p-7 border border-neutral-200/90 space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#C83228] mb-1">
                  Hızlı İletişim
                </p>
                <h3 className="font-heading text-xl font-bold text-neutral-900">
                  {service.title} için arayın
                </h3>
                <p className="text-sm text-neutral-600 mt-1.5 leading-relaxed">
                  Fotoğraf gönderirseniz telefonda ne gerektiğini ve ortalama tutarı hemen
                  söyleyelim.
                </p>
              </div>

              <div className="space-y-3">
                <a
                  href={SITE_INFO.phoneHref}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#C83228] hover:bg-[#AE271E] text-white font-semibold text-sm transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  <span>Ara: {SITE_INFO.phoneDisplay}</span>
                </a>
                <a
                  href={buildWhatsAppLink(
                    `Merhaba Resa Tesisat, "${service.title}" için bilgi almak istiyorum.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-sm transition-colors"
                >
                  <Camera className="w-4 h-4 text-emerald-400" />
                  <span>WhatsApp&apos;tan Fotoğraf Gönder</span>
                </a>
              </div>

              <div className="pt-4 border-t border-neutral-200 text-xs text-neutral-600 space-y-2">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  <span>İstanbul Avrupa Yakası tüm ilçeler</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  <span>{SITE_INFO.workingHours}</span>
                </div>
              </div>
            </div>

            {/* Diğer Hizmetler */}
            <div className="space-y-3">
              <h4 className="font-heading font-semibold text-sm text-neutral-600">
                Diğer Hizmetler
              </h4>
              <div className="space-y-2">
                {related.map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => onNavigate(`/hizmet/${item.slug}`)}
                    className="w-full flex items-center justify-between p-3.5 rounded-xl border border-neutral-200/80 hover:border-neutral-400 text-left transition-colors cursor-pointer group"
                  >
                    <div>
                      <div className="font-heading font-semibold text-sm text-neutral-900 group-hover:text-[#C83228]">
                        {item.title}
                      </div>
                      <div className="text-xs text-neutral-600">{item.duration}</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-[#C83228]" />
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {/* Anasayfadaki slider altı hızlı iletişim butonları */}
        <div className="mt-14">
          <QuickCtaBar />
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SAYFA 4: HİZMET BÖLGELERİ (/bolgeler)
// ============================================================================

const AreasPage = ({ onNavigate }) => (
  <div className="bg-white min-h-screen">
    <Breadcrumb
      items={[{ label: 'Anasayfa', path: '/' }, { label: 'Bölgeler' }]}
      onNavigate={onNavigate}
    />

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-14">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C83228] mb-2">
          Hizmet Bölgeleri
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight">
          İstanbul Avrupa Yakası’nın 25 ilçesinin tamamına geliyoruz
        </h1>
        <p className="text-neutral-600 mt-3 text-base leading-relaxed">
          Avrupa Yakası genelinde çalışan mobil servis araçlarımızla Bakırköy’den Beşiktaş’a,
          Beylikdüzü’nden Şişli ve Sarıyer’e kadar tüm ilçelere acil ve randevulu tesisat hizmeti
          veriyoruz.
        </p>
      </div>

      {/* Yakın ve Hızlı Çıkış İlçeleri */}
      <section>
        <h2 className="font-heading text-xl font-bold text-neutral-900 mb-5">
          En Hızlı Ulaştığımız Bölgeler
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {AREAS.hubAndNear.map((area) => (
            <div
              key={area.name}
              className="p-5 rounded-2xl bg-[#F7F8FA] border border-neutral-200/80 flex items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-heading font-bold text-lg text-neutral-900">{area.name}</h3>
                <p className="text-xs text-neutral-600 mt-1">{area.note}</p>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white border border-neutral-200 text-neutral-700 shrink-0">
                {area.time}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Hatlara Göre Avrupa Yakası */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {AREAS.regions.map((region) => (
          <div
            key={region.title}
            className="p-6 rounded-2xl border border-neutral-200/90 bg-white space-y-2.5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className="font-heading font-bold text-lg text-neutral-900">{region.title}</h3>
                <span className="text-xs font-semibold text-[#C83228] shrink-0">{region.time}</span>
              </div>
              <p className="text-sm text-neutral-600 leading-relaxed">{region.districts}</p>
            </div>
          </div>
        ))}
      </section>

      {/* İlçe sayfaları: hizmet ve mahalle bağlantıları */}
      {LOCATION_INDEX.map((d) => (
        <section key={d.path} className="pt-10 border-t border-neutral-200 space-y-8 text-neutral-700">
          <h2 className="font-heading text-xl font-bold text-neutral-900">
            <a href={d.path} className="hover:text-[#C83228] transition-colors">
              {d.district} su tesisatçısı sayfaları
            </a>
          </h2>
          <div className="space-y-4">
            <h3 className="font-heading font-bold text-lg text-neutral-900">Hizmetler</h3>
            <LocationLinks
              items={d.services}
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-3 text-sm sm:text-base"
            />
          </div>
          <div className="space-y-4">
            <h3 className="font-heading font-bold text-lg text-neutral-900">Mahalle ve semtler</h3>
            <LocationLinks
              items={d.places}
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-3 text-sm sm:text-base"
            />
          </div>
        </section>
      ))}

      {/* Tüm 25 İlçe Listesi (SEO & GEO) */}
      <section className="pt-4 border-t border-neutral-200">
        <h2 className="font-heading text-xl font-bold text-neutral-900 mb-4">
          Avrupa Yakası Tüm İlçeler (25 İlçe)
        </h2>
        <div className="flex flex-wrap gap-2.5">
          {AREAS.allEuropeanDistricts.map((d) => (
            <span
              key={d}
              className="px-4 py-2 rounded-full bg-neutral-100 text-neutral-800 text-sm font-medium"
            >
              {d}
            </span>
          ))}
        </div>
      </section>
    </div>
  </div>
);

// ============================================================================
// SAYFA 4B: İLÇE, MAHALLE VE BÖLGE HİZMET SAYFALARI (/esenyurt, /esenyurt/...)
// Metinler büyük olduğu için tarayıcı paketine girmez, sunucudan "location" olarak gelir.
// ============================================================================

const isLocationPath = (path) =>
  LOCATION_INDEX.some((d) => path === d.path || path.startsWith(`${d.path}/`));

const LocationLinks = ({ items, className = '', current }) => (
  <ul className={className}>
    {items.map(([label, path]) => (
      <li key={path} className="min-w-0 break-inside-avoid">
        <a
          href={path}
          aria-current={current === path ? 'page' : undefined}
          className={`transition-colors ${
            current === path ? 'text-[#C83228] font-medium' : 'hover:text-neutral-950'
          }`}
        >
          {label}
        </a>
      </li>
    ))}
  </ul>
);

const LocationArticle = ({ sections }) => (
  <article className="space-y-10">
    {sections.map((section, i) => (
      <section
        key={section.h2}
        className={`space-y-4 ${i ? 'pt-8 border-t border-neutral-200' : ''}`}
      >
        <h2 className="font-heading text-2xl font-bold text-neutral-900">{section.h2}</h2>
        {section.b.map(([kind, value], j) => {
          if (kind === 'h3') {
            return (
              <h3
                key={`${i}-${j}`}
                className="font-heading text-lg font-semibold text-neutral-900 pt-2"
              >
                {value}
              </h3>
            );
          }
          if (kind === 'ul') return <ArticleList key={`${i}-${j}`} items={value} />;
          return <ArticleParagraphs key={`${i}-${j}`} items={[value]} />;
        })}
      </section>
    ))}
  </article>
);

const LocationPage = ({ location, onNavigate }) => {
  const district = LOCATION_INDEX.find(
    (d) => location.path === d.path || location.path.startsWith(`${d.path}/`)
  );
  const service = SERVICES.find((s) => s.slug === location.service) || SERVICES[0];
  const isHub = location.type === 'ilce';

  // Her sayfa listede kendinden sonra gelen dört hizmeti gösterir, böylece linkler eşit dağılır.
  const siblings = district.services.filter(([, path]) => path !== location.path);
  const ownIndex =
    location.type === 'hizmet'
      ? district.services.findIndex(([, path]) => path === location.path)
      : Math.max(0, district.places.findIndex(([, path]) => path === location.path)) * 4;
  const related = [0, 1, 2, 3].map((n) => siblings[(ownIndex + n) % siblings.length]);

  return (
    <div className="bg-white min-h-screen">
      <Breadcrumb
        items={[
          { label: 'Anasayfa', path: '/' },
          { label: 'Bölgeler', path: '/bolgeler' },
          ...(isHub ? [] : [{ label: district.district, path: district.path }]),
          { label: location.name }
        ]}
        onNavigate={onNavigate}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-8 min-w-0 space-y-10">
            <div className="space-y-4">
              <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-900 tracking-tight leading-tight">
                {location.h1}
              </h1>
              <p className="text-lg text-neutral-600 leading-relaxed">{renderRich(location.lead)}</p>
            </div>

            <div className="rounded-2xl overflow-hidden aspect-[16/9] bg-neutral-100">
              <SafeImage
                src={service.image}
                alt={`${location.h1}, Resa Tesisat`}
                className="w-full h-full object-cover"
                priority
                sizes="(min-width: 1024px) 800px, 100vw"
              />
            </div>

            <LocationArticle sections={location.sections} />

            {isHub && (
              <section className="space-y-6 pt-8 border-t border-neutral-200 text-neutral-700">
                <h2 className="font-heading text-2xl font-bold text-neutral-900">
                  {district.district} hizmet ve mahalle sayfaları
                </h2>
                <div className="space-y-3">
                  <h3 className="font-heading text-lg font-semibold text-neutral-900">Hizmetler</h3>
                  <LocationLinks
                    items={district.services}
                    className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-3 text-base"
                  />
                </div>
                <div className="space-y-3">
                  <h3 className="font-heading text-lg font-semibold text-neutral-900">
                    Mahalle ve semtler
                  </h3>
                  <LocationLinks
                    items={district.places}
                    className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-3 text-base"
                  />
                </div>
              </section>
            )}

            <ServiceFaqSection title={location.h1} faqs={location.faqs} />
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-6" aria-label="İletişim ve ilgili sayfalar">
            <div className="bg-[#F7F8FA] rounded-2xl p-6 sm:p-7 border border-neutral-200/90 space-y-5">
              <div>
                <h2 className="font-heading text-xl font-bold text-neutral-900">
                  {location.type === 'hizmet'
                    ? `${district.district} ${location.name}`
                    : location.name}{' '}
                  için arayın
                </h2>
                <p className="text-sm text-neutral-600 mt-1.5 leading-relaxed">
                  Fotoğraf gönderirseniz telefonda ne gerektiğini söyleyelim.
                </p>
              </div>
              <div className="space-y-3">
                <a
                  href={SITE_INFO.phoneHref}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#C83228] hover:bg-[#AE271E] text-white font-semibold text-sm transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  <span>Ara: {SITE_INFO.phoneDisplay}</span>
                </a>
                <a
                  href={buildWhatsAppLink(
                    `Merhaba Resa Tesisat, ${location.h1} sayfasından yazıyorum. Bilgi almak istiyorum.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-sm transition-colors"
                >
                  <Camera className="w-4 h-4 text-emerald-400" />
                  <span>WhatsApp&apos;tan Fotoğraf Gönder</span>
                </a>
              </div>
              <div className="pt-4 border-t border-neutral-200 text-xs text-neutral-600 space-y-2">
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0 mt-0.5" />
                  <span>{SITE_INFO.addressFull}</span>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="w-3.5 h-3.5 text-neutral-400 shrink-0 mt-0.5" />
                  <span>{SITE_INFO.workingHours}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-heading font-semibold text-sm text-neutral-600">
                {district.district} için diğer hizmetler
              </h2>
              <div className="space-y-2">
                {related.map(([label, path]) => (
                  <a
                    key={path}
                    href={path}
                    className="w-full flex items-center justify-between p-3.5 rounded-xl border border-neutral-200/80 hover:border-neutral-400 transition-colors group"
                  >
                    <span className="font-heading font-semibold text-sm text-neutral-900 group-hover:text-[#C83228]">
                      {label}
                    </span>
                    <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-[#C83228]" />
                  </a>
                ))}
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-14">
          <QuickCtaBar />
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SAYFA 5: HAKKIMIZDA (/hakkimizda)
// ============================================================================

const AboutPage = ({ onNavigate }) => (
  <div className="bg-white min-h-screen">
    <Breadcrumb
      items={[{ label: 'Anasayfa', path: '/' }, { label: 'Hakkımızda' }]}
      onNavigate={onNavigate}
    />

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C83228]">
            Hakkımızda
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight leading-tight">
            İstanbul Avrupa Yakası genelinde temiz, net ve sözünde duran tesisat hizmeti
          </h1>
          <p className="text-neutral-600 text-base leading-relaxed">
            Resa Tesisat olarak İstanbul Avrupa Yakası’nın 25 ilçesinin tamamına su kaçağı tespiti,
            petek temizliği, doğalgaz kaçağı onarımı, klozet ve batarya değişimi, duşakabin, kombi ve
            petek montajı gibi tüm tesisat işleri için mobil servis araçlarımızla hizmet veriyoruz.
          </p>
          <p className="text-neutral-600 text-base leading-relaxed">
            Boru tamiri bittikten sonra kırılan fayansları da kendimiz kapatıyoruz; böylece ev
            sahipleri küçük bir alan için günlerce seramik ustası aramak zorunda kalmıyor.
          </p>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-2xl overflow-hidden aspect-[4/3] bg-neutral-100">
            <SafeImage
              src={SITE_INFO.aboutImage}
              alt="Resa Tesisat çalışma alanı"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10 border-t border-neutral-200">
        {[
          {
            title: 'Gereksiz kırma yok',
            desc: 'Su kaçağında önce termal kamera ve dinleme cihazıyla yerini buluyor, sadece sorunlu borunun olduğu ufak yeri açıyoruz.'
          },
          {
            title: 'Baştan konuşulan fiyat',
            desc: 'Arızayı gördükten sonra malzeme ve işçilik dahil toplam tutarı net söylüyoruz. Onayınız olmadan işe başlamıyoruz.'
          },
          {
            title: 'Tesisat sonrası seramik',
            desc: 'Tamir sırasında kırılan 1-2 fayansı da kendimiz kapatıp derzini çekiyoruz; banyonuz yarım kalmıyor.'
          }
        ].map((item) => (
          <div key={item.title} className="space-y-2">
            <h3 className="font-heading font-bold text-lg text-neutral-900">{item.title}</h3>
            <p className="text-sm text-neutral-600 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ============================================================================
// SAYFA 6: İLETİŞİM (/iletisim)
// ============================================================================

const ContactPage = ({ onNavigate }) => {
  const [form, setForm] = useState({ name: '', phone: '', service: SERVICES[0].title, note: '' });
  const [sent, setSent] = useState(false);

  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    setSendError('');
    setSending(true);
    insertItem('ContactSubmissions', {
      name: form.name.trim(),
      phone: form.phone.trim(),
      service: form.service,
      note: form.note.trim(),
      submittedAt: new Date().toISOString()
    })
      .then(() => setSent(true))
      .catch((err) => {
        setSendError(
          'Mesaj gönderilemedi. Lütfen ' + SITE_INFO.phoneDisplay + ' numarasından arayın ya da WhatsApp yazın.'
        );
        if (typeof console !== 'undefined') console.warn('İletişim formu:', err.message);
      })
      .finally(() => setSending(false));
  };

  return (
    <div className="bg-white min-h-screen">
      <Breadcrumb
        items={[{ label: 'Anasayfa', path: '/' }, { label: 'İletişim' }]}
        onNavigate={onNavigate}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Sol Bilgiler */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C83228] mb-2">
                İletişim
              </p>
              <h1 className="font-heading text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight">
                Bize ulaşın
              </h1>
              <p className="text-neutral-600 mt-3 text-base leading-relaxed">
                Acil bir arıza varsa beklemeden doğrudan arayabilir ya da WhatsApp’tan fotoğraf
                gönderebilirsiniz.
              </p>
            </div>

            <div className="space-y-5 pt-2">
              <div>
                <span className="text-xs font-semibold text-neutral-600 uppercase">Telefon</span>
                <a
                  href={SITE_INFO.phoneHref}
                  className="block font-heading font-bold text-2xl text-neutral-900 hover:text-[#C83228] transition-colors mt-1"
                >
                  {SITE_INFO.phoneDisplay}
                </a>
                <a
                  href={PHONE2.href}
                  className="block font-heading font-bold text-2xl text-neutral-900 hover:text-[#C83228] transition-colors mt-1"
                >
                  {PHONE2.display}
                </a>
              </div>

              <div>
                <span className="text-xs font-semibold text-neutral-600 uppercase">
                  Servis Merkezi
                </span>
                <p className="text-neutral-800 text-base mt-1 leading-relaxed">
                  {SITE_INFO.addressFull}
                </p>
                <a
                  href={SITE_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C83228] mt-2 hover:underline"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Haritada aç</span>
                </a>
              </div>

              <div>
                <span className="text-xs font-semibold text-neutral-600 uppercase">
                  Çalışma Saatleri
                </span>
                <p className="text-neutral-800 text-base mt-1">{SITE_INFO.workingHours}</p>
              </div>
            </div>
          </div>

          {/* Sağ Form */}
          <div className="lg:col-span-7">
            <div className="bg-[#F7F8FA] rounded-2xl p-7 sm:p-9 border border-neutral-200/90">
              {sent ? (
                <div className="py-8 text-center space-y-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                    <Check className="w-6 h-6" />
                  </div>
                  <h2 className="font-heading text-2xl font-bold text-neutral-900">
                    Mesajınız ulaştı
                  </h2>
                  <p className="text-neutral-600 text-sm max-w-md mx-auto">
                    Sayın {form.name}, en kısa sürede {form.phone} numaranızdan sizi arayacağız.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false);
                      setForm({ name: '', phone: '', service: SERVICES[0].title, note: '' });
                    }}
                    className="text-sm font-semibold text-[#C83228] cursor-pointer"
                  >
                    Yeni mesaj gönder
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h2 className="font-heading text-xl font-bold text-neutral-900 mb-2">
                    Sizi arayalım
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="ct-name" className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Adınız Soyadınız
                      </label>
                      <input
 id="ct-name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Örn: Mehmet Yılmaz"
                        className="w-full px-4 py-3 rounded-xl bg-white border border-neutral-200 text-sm focus:border-neutral-900 outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="ct-phone" className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Telefon Numaranız
                      </label>
                      <input
 id="ct-phone"
                        type="tel"
                        required
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="05XX XXX XX XX"
                        className="w-full px-4 py-3 rounded-xl bg-white border border-neutral-200 text-sm focus:border-neutral-900 outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="ct-service" className="block text-xs font-semibold text-neutral-700 mb-1.5">
                      Hangi iş için?
                    </label>
                    <select
 id="ct-service"
                      value={form.service}
                      onChange={(e) => setForm({ ...form, service: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-neutral-200 text-sm focus:border-neutral-900 outline-none"
                    >
                      {SERVICES.map((s) => (
                        <option key={s.slug} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="ct-note" className="block text-xs font-semibold text-neutral-700 mb-1.5">
                      Kısaca sorun nedir? (İsteğe bağlı)
                    </label>
                    <textarea
 id="ct-note"
                      rows={3}
                      value={form.note}
                      onChange={(e) => setForm({ ...form, note: e.target.value })}
                      placeholder="Örn: Alt kata su damlıyor, Bakırköy tarafındayız..."
                      className="w-full px-4 py-3 rounded-xl bg-white border border-neutral-200 text-sm focus:border-neutral-900 outline-none"
                    />
                  </div>
                  {sendError && (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
                      {sendError}
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={sending}
                    className="w-full py-3.5 px-6 rounded-xl bg-neutral-950 hover:bg-[#C83228] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    {sending ? 'Gönderiliyor...' : 'Gönder, Beni Arayın'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SAYFA 7: BLOG LİSTESİ (/blog)
// ============================================================================

const BlogPage = ({ onNavigate }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  const filteredPosts = useMemo(() => {
    return BLOG_POSTS.filter((post) => {
      const catOk = category === 'all' || post.category === category;
      const q = query.toLowerCase().trim();
      const qOk =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q));
      return catOk && qOk;
    });
  }, [query, category]);

  const showFeatured = category === 'all' && !query.trim() && filteredPosts.length > 0;
  const featuredPost = showFeatured ? filteredPosts[0] : null;
  const gridPosts = showFeatured ? filteredPosts.slice(1) : filteredPosts;

  return (
    <div className="bg-white min-h-screen">
      <Breadcrumb
        items={[{ label: 'Anasayfa', path: '/' }, { label: 'Blog' }]}
        onNavigate={onNavigate}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        {/* Başlık */}
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C83228] mb-2">
            Resa Tesisat Blog
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-900 tracking-tight leading-tight">
            Tesisat arızaları için pratik bilgiler ve rehberler
          </h1>
          <p className="text-neutral-600 mt-3 text-base leading-relaxed">
            Su kaçağı, petek temizliği, doğalgaz güvenliği ve ev içi küçük tamiratlar hakkında
            sahadaki tecrübemizden kısa, anlaşılır yazılar.
          </p>
        </div>

        {/* Arama ve Kategori Filtresi */}
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center pb-8 mb-10 border-b border-neutral-200">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Ara"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Yazılarda ara: kaçak, petek, kombi, fayans..."
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-neutral-100/80 border border-transparent focus:bg-white focus:border-neutral-900 text-sm outline-none transition-all"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: `Hepsi (${BLOG_POSTS.length})` },
              { id: 'kacak', label: 'Su & Kaçak' },
              { id: 'isitma', label: 'Isıtma & Gaz' },
              { id: 'tamirat', label: 'Tamirat & Bakım' },
              { id: 'rehber', label: 'Pratik Rehber' }
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                  category === cat.id
                    ? 'bg-neutral-900 text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Öne Çıkan Yazı */}
        {featuredPost && (
          <Reveal className="mb-12">
            <article
              onClick={() => onNavigate(`/blog/${featuredPost.slug}`)}
              className="group grid grid-cols-1 lg:grid-cols-12 bg-[#F7F8FA] rounded-3xl border border-neutral-200/90 overflow-hidden cursor-pointer hover:border-neutral-300 hover:shadow-[0_24px_50px_-24px_rgba(15,23,42,0.16)] transition-all duration-500"
            >
              <div className="lg:col-span-6 relative aspect-[16/10] lg:aspect-auto overflow-hidden bg-neutral-200">
                <SafeImage
                  src={featuredPost.image}
                  alt={featuredPost.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-neutral-900 text-xs font-semibold">
                  Öne Çıkan Yazı
                </span>
              </div>
              <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-600">
                    <span className="font-semibold text-[#C83228]">
                      {featuredPost.categoryLabel}
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {featuredPost.date}
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" />
                      {featuredPost.readTime}
                    </span>
                  </div>
                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-neutral-900 group-hover:text-[#C83228] transition-colors leading-tight">
                    <a
                      href={hrefFor(`/blog/${featuredPost.slug}`)}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/blog/${featuredPost.slug}`);
                      }}
                    >
                      {featuredPost.title}
                    </a>
                  </h2>
                  <p className="text-neutral-600 text-sm sm:text-base leading-relaxed">
                    {featuredPost.excerpt}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-neutral-200/80">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-900 group-hover:text-[#C83228] transition-colors">
                    <span>Rehberi Oku</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                  <div className="hidden sm:flex items-center gap-1.5">
                    {featuredPost.tags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white border border-neutral-200 text-neutral-600"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          </Reveal>
        )}

        {/* Yazı Grid'i */}
        {filteredPosts.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-neutral-600">Aradığınız kelimeyle eşleşen bir yazı bulunamadı.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
              }}
              className="mt-3 text-sm font-semibold text-[#C83228] cursor-pointer"
            >
              Tüm yazıları göster
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {gridPosts.map((post, idx) => (
              <Reveal key={post.slug} delay={(idx % 3) * 80} className="h-full">
                <article
                  onClick={() => onNavigate(`/blog/${post.slug}`)}
                  className="group bg-white rounded-2xl border border-neutral-200/90 overflow-hidden cursor-pointer transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_20px_40px_-15px_rgba(15,23,42,0.12)] hover:border-neutral-300 flex flex-col h-full"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-neutral-100">
                    <SafeImage
                      src={post.image}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-neutral-900 text-[11px] font-semibold">
                      {post.categoryLabel}
                    </span>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2.5 text-xs text-neutral-600 mb-2.5">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {post.date}
                        </span>
                        <span>•</span>
                        <span>{post.readTime}</span>
                      </div>
                      <h3 className="font-heading font-bold text-xl text-neutral-900 group-hover:text-[#C83228] transition-colors leading-snug mb-2.5">
                        <a
                          href={hrefFor(`/blog/${post.slug}`)}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(`/blog/${post.slug}`);
                          }}
                        >
                          {post.title}
                        </a>
                      </h3>
                      <p className="text-sm text-neutral-600 leading-relaxed">{post.excerpt}</p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center justify-between text-sm font-semibold text-neutral-900">
                      <span className="group-hover:text-[#C83228] transition-colors">
                        Yazıyı oku
                      </span>
                      <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-[#C83228] group-hover:translate-x-1 transition-all duration-300" />
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// SAYFA 8: DİNAMİK BLOG YAZISI DETAY (/blog/:slug)
// ============================================================================

const BlogDetailPage = ({ slug, onNavigate }) => {
  const post = useMemo(
    () => BLOG_POSTS.find((p) => p.slug === slug) || BLOG_POSTS[0],
    [slug]
  );

  const relatedService = useMemo(
    () => SERVICES.find((s) => s.slug === post.relatedServiceSlug) || SERVICES[0],
    [post.relatedServiceSlug]
  );

  const otherPosts = useMemo(
    () => BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3),
    [post.slug]
  );

  return (
    <div className="bg-white min-h-screen">
      <Breadcrumb
        items={[
          { label: 'Anasayfa', path: '/' },
          { label: 'Blog', path: '/blog' },
          { label: post.title }
        ]}
        onNavigate={onNavigate}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Sol Makale İçeriği */}
          <article className="lg:col-span-8 space-y-8 animate-fade-in">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-neutral-600">
                <span className="px-3 py-1 rounded-full bg-neutral-100 text-neutral-800 font-semibold">
                  {post.categoryLabel}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {post.date}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5" />
                  {post.readTime}
                </span>
              </div>

              <h1 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold text-neutral-900 tracking-tight leading-tight">
                {post.title}
              </h1>

              <p className="text-lg text-neutral-600 leading-relaxed">{post.excerpt}</p>
            </div>

            <div className="rounded-2xl overflow-hidden aspect-[16/9] bg-neutral-100">
              <SafeImage
                src={post.image}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* GEO / Hızlı Özet Kutusu */}
            <div className="p-6 rounded-2xl bg-[#F7F8FA] border-l-4 border-[#C83228] space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#C83228]">
                Kısa Özet
              </span>
              <p className="text-sm sm:text-base text-neutral-800 leading-relaxed font-medium">
                {post.summaryBox}
              </p>
            </div>

            {/* Makale Bölümleri */}
            <div className="space-y-9 pt-2">
              {post.sections.map((section) => (
                <section key={section.heading} className="space-y-4">
                  <h2 className="font-heading text-2xl font-bold text-neutral-900 tracking-tight">
                    {section.heading}
                  </h2>
                  {section.paragraphs &&
                    section.paragraphs.map((p, idx) => (
                      <p
                        key={idx}
                        className="text-base text-neutral-700 leading-relaxed"
                      >
                        {p}
                      </p>
                    ))}
                  {section.bullets && (
                    <ul className="space-y-2.5 pt-1">
                      {section.bullets.map((b) => (
                        <li
                          key={b}
                          className="flex items-start gap-3 text-base text-neutral-700 leading-relaxed"
                        >
                          <Check className="w-5 h-5 text-[#C83228] shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            {/* Etiketler & Geri Dönüş */}
            <div className="pt-8 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-full bg-neutral-100 text-neutral-700 text-xs font-medium"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/blog')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-900 hover:text-[#C83228] transition-colors cursor-pointer"
              >
                <span>Tüm blog yazılarına dön</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>

          {/* Sağ Sabit Kenar Çubuğu */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
            {/* Hızlı Destek Kutusu */}
            <div className="bg-[#F7F8FA] rounded-2xl p-6 sm:p-7 border border-neutral-200/90 space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#C83228] mb-1">
                  Aynı sorunu mu yaşıyorsunuz?
                </p>
                <h3 className="font-heading text-xl font-bold text-neutral-900">
                  Avrupa Yakası’nın 25 ilçesine 7/24 geliyoruz
                </h3>
                <p className="text-sm text-neutral-600 mt-1.5 leading-relaxed">
                  Arızanın fotoğrafını WhatsApp’tan gönderin ya da doğrudan arayın, ne gerektiğini
                  hemen konuşalım.
                </p>
              </div>

              <div className="space-y-3">
                <a
                  href={SITE_INFO.phoneHref}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#C83228] hover:bg-[#AE271E] text-white font-semibold text-sm transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  <span>Ara: {SITE_INFO.phoneDisplay}</span>
                </a>
                <a
                  href={buildWhatsAppLink(
                    `Merhaba Resa Tesisat, "${post.title}" yazınızı okudum; benzer bir sorun için bilgi almak istiyorum.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-sm transition-colors"
                >
                  <Camera className="w-4 h-4 text-emerald-400" />
                  <span>WhatsApp&apos;tan Fotoğraf Gönder</span>
                </a>
              </div>
            </div>

            {/* İlgili Hizmet Kartı */}
            <div className="p-5 rounded-2xl border border-neutral-200/90 bg-white space-y-3">
              <span className="text-xs font-semibold text-neutral-600">İlgili Hizmetimiz</span>
              <h4 className="font-heading font-bold text-lg text-neutral-900">
                {relatedService.title}
              </h4>
              <p className="text-sm text-neutral-600 leading-relaxed">
                {relatedService.shortDesc}
              </p>
              <button
                type="button"
                onClick={() => onNavigate(`/hizmet/${relatedService.slug}`)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C83228] hover:underline cursor-pointer"
              >
                <span>Hizmet detayına git</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Diğer Yazılar */}
            <div className="space-y-3">
              <h4 className="font-heading font-semibold text-sm text-neutral-600">
                Diğer Yazılar
              </h4>
              <div className="space-y-2.5">
                {otherPosts.map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => onNavigate(`/blog/${item.slug}`)}
                    className="w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border border-neutral-200/80 hover:border-neutral-400 text-left transition-colors cursor-pointer group"
                  >
                    <div className="min-w-0">
                      <div className="font-heading font-semibold text-sm text-neutral-900 group-hover:text-[#C83228] line-clamp-2">
                        {item.title}
                      </div>
                      <div className="text-xs text-neutral-600 mt-1">{item.readTime}</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-[#C83228] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// ANA UYGULAMA (ROUTER, SEO/GEO SCHEMA & MİNİMAL LAYOUT)
// ============================================================================

// Wix statik barindirma dizin indeksi sunmadigi icin her sayfa gercek bir
// .html dosyasi. Uygulama icinde yollar eksiz tutulur, adres cubugunda .html olur.
const normalizePath = (raw) => {
  if (!raw) return '/';
  let clean = raw.split('?')[0].split('#')[0];
  if (clean.length > 1 && clean.endsWith('/')) clean = clean.replace(/\/+$/, '');
  if (clean.endsWith('/index.html')) clean = clean.slice(0, -'/index.html'.length);
  else if (clean.endsWith('.html')) clean = clean.slice(0, -'.html'.length);
  return clean || '/';
};

export const hrefFor = (path) => normalizePath(path);

export default function App({ initialPath, location = null }) {
  const [currentPath, setCurrentPath] = useState(
    normalizePath(initialPath || (typeof window !== 'undefined' ? window.location.pathname : '/'))
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesMenuOpen, setServicesMenuOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);

  const navigate = (rawPath) => {
    const path = normalizePath(rawPath);
    // Bölge sayfalarının metni sunucudan geldiği için oraya tam sayfa geçiş yapılır.
    if (isLocationPath(path) && path !== location?.path) {
      window.location.assign(path);
      return;
    }
    setCurrentPath(path);
    setMobileMenuOpen(false);
    setServicesMenuOpen(false);
    if (typeof window !== 'undefined') {
      const url = hrefFor(path);
      if (window.location.pathname !== url) {
        window.history.pushState({ path }, '', url);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onPop = () => {
      const path = normalizePath(window.location.pathname);
      if (isLocationPath(path) && path !== location?.path) window.location.reload();
      else setCurrentPath(path);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const [, setCmsTick] = useState(0);
  useEffect(() => {
    const off = onDataChange(() => setCmsTick((n) => n + 1));
    refreshFromCms();
    return off;
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const titles = {
      '/': 'Resa Tesisat | İstanbul Avrupa Yakası Su Tesisatçısı, Kameralı Kaçak Tespiti ve Petek Temizliği',
      '/hizmetler': 'Hizmetler | Resa Tesisat Avrupa Yakası',
      '/bolgeler': 'Hizmet Bölgeleri (Avrupa Yakası) | Resa Tesisat',
      '/blog': 'Blog & Pratik Tesisat Rehberleri | Resa Tesisat',
      '/hakkimizda': 'Hakkımızda | Resa Tesisat',
      '/iletisim': 'İletişim | Resa Tesisat'
    };

    if (location && currentPath === location.path) {
      document.title = location.title;
    } else if (currentPath.startsWith('/hizmet/')) {
      const slug = currentPath.replace('/hizmet/', '');
      const found = SERVICES.find((s) => s.slug === slug);
      document.title = found
        ? `${found.title} | Resa Tesisat Avrupa Yakası`
        : 'Hizmet Detayı | Resa Tesisat';
    } else if (currentPath.startsWith('/blog/')) {
      const slug = currentPath.replace('/blog/', '');
      const found = BLOG_POSTS.find((p) => p.slug === slug);
      document.title = found
        ? `${found.title} | Resa Tesisat Blog`
        : 'Blog | Resa Tesisat';
    } else {
      document.title = titles[currentPath] || titles['/'];
    }
  }, [currentPath]);



  const navLinks = [
    { label: 'Anasayfa', path: '/' },
    { label: 'Hakkımızda', path: '/hakkimizda' },
    { label: 'Hizmetler', path: '/hizmetler' },
    { label: 'Bölgeler', path: '/bolgeler' },
    { label: 'Blog', path: '/blog' },
    { label: 'İletişim', path: '/iletisim' }
  ];

  const renderPage = () => {
    if (location && currentPath === location.path) {
      return <LocationPage location={location} onNavigate={navigate} />;
    }
    if (currentPath === '/') return <HomePage onNavigate={navigate} />;
    if (currentPath === '/hizmetler') return <ServicesPage onNavigate={navigate} />;
    if (currentPath.startsWith('/hizmet/')) {
      return (
        <ServiceDetailPage
          slug={currentPath.replace('/hizmet/', '')}
          onNavigate={navigate}
        />
      );
    }
    if (currentPath === '/bolgeler') return <AreasPage onNavigate={navigate} />;
    if (currentPath === '/blog') return <BlogPage onNavigate={navigate} />;
    if (currentPath.startsWith('/blog/')) {
      return (
        <BlogDetailPage
          slug={currentPath.replace('/blog/', '')}
          onNavigate={navigate}
        />
      );
    }
    if (currentPath === '/hakkimizda') return <AboutPage onNavigate={navigate} />;
    if (currentPath === '/iletisim') return <ContactPage onNavigate={navigate} />;
    return <HomePage onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col pb-16 md:pb-0 antialiased">
      {/* Tipografi ve Minimal Animasyonlar */}


      {/* MİNİMAL YAPIŞKAN HEADER */}
      <header className="sticky top-0 z-40 bg-white/92 backdrop-blur-md border-b border-neutral-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Resa Özel Logo */}
          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-left cursor-pointer focus:outline-none"
            aria-label="Resa Tesisat Anasayfa"
          >
            <ReSaLogo />
          </button>

          {/* Masaüstü Menü */}
          <nav className="hidden lg:flex items-center gap-8" aria-label="Ana Menü">
            {navLinks.map((link) => {
              const isActive =
                link.path === '/'
                  ? currentPath === '/'
                  : currentPath.startsWith(link.path) ||
                    (link.path === '/hizmetler' && currentPath.startsWith('/hizmet/')) ||
                    (link.path === '/bolgeler' && isLocationPath(currentPath));
              const linkClass = `text-sm font-medium transition-colors cursor-pointer py-1 ${
                isActive ? 'text-[#C83228]' : 'text-neutral-600 hover:text-neutral-950'
              }`;

              if (link.path === '/hizmetler') {
                return (
                  <div
                    key={link.path}
                    className="relative"
                    onMouseEnter={() => setServicesMenuOpen(true)}
                    onMouseLeave={() => setServicesMenuOpen(false)}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget)) setServicesMenuOpen(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setServicesMenuOpen(false);
                    }}
                  >
                    <a
                      href={hrefFor(link.path)}
                      aria-haspopup="true"
                      aria-expanded={servicesMenuOpen}
                      onFocus={() => setServicesMenuOpen(true)}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(link.path);
                      }}
                      className={`${linkClass} inline-flex items-center gap-1`}
                    >
                      {link.label}
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          servicesMenuOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </a>
                    {servicesMenuOpen && (
                      <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50">
                        <ul className="w-72 bg-white rounded-2xl border border-neutral-200 shadow-xl p-2">
                          {SERVICES.map((service) => {
                            const itemPath = `/hizmet/${service.slug}`;
                            const itemActive = currentPath === itemPath;
                            return (
                              <li key={service.slug}>
                                <a
                                  href={hrefFor(itemPath)}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    navigate(itemPath);
                                  }}
                                  className={`block px-3.5 py-2.5 rounded-xl text-sm transition-colors ${
                                    itemActive
                                      ? 'bg-neutral-100 text-[#C83228] font-semibold'
                                      : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
                                  }`}
                                >
                                  {service.title}
                                </a>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <a
                  key={link.path}
                  href={hrefFor(link.path)}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(link.path);
                  }}
                  className={linkClass}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Sağ Telefon Butonu */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <a
              href={SITE_INFO.phoneHref}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-neutral-950 hover:bg-[#C83228] text-white font-semibold text-sm transition-colors"
            >
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>{SITE_INFO.phoneDisplay}</span>
            </a>
          </div>

          {/* Mobil Menü Butonu */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2.5 rounded-xl text-neutral-900 hover:bg-neutral-100 flex items-center justify-center"
            aria-label="Menüyü Aç"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobil Açılır Menü */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-neutral-200 px-4 py-4 space-y-1 shadow-lg">
            {navLinks.map((link) => {
              if (link.path === '/hizmetler') {
                return (
                  <div key={link.path}>
                    <div className="flex items-center">
                      <a
                        href={hrefFor(link.path)}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(link.path);
                        }}
                        className={`flex-1 text-left px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                          currentPath === link.path
                            ? 'bg-neutral-100 text-[#C83228]'
                            : 'text-neutral-700'
                        }`}
                      >
                        {link.label}
                      </a>
                      <button
                        type="button"
                        aria-label="Hizmetler alt menüsünü aç veya kapat"
                        aria-expanded={mobileServicesOpen}
                        onClick={() => setMobileServicesOpen(!mobileServicesOpen)}
                        className="p-2.5 rounded-xl text-neutral-700 hover:bg-neutral-100"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${
                            mobileServicesOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>
                    {mobileServicesOpen && (
                      <ul className="ml-3.5 pl-3 border-l border-neutral-200 mt-1 mb-1 space-y-0.5">
                        {SERVICES.map((service) => {
                          const itemPath = `/hizmet/${service.slug}`;
                          return (
                            <li key={service.slug}>
                              <a
                                href={hrefFor(itemPath)}
                                onClick={(e) => {
                                  e.preventDefault();
                                  navigate(itemPath);
                                }}
                                className={`block px-3 py-2 rounded-lg text-sm ${
                                  currentPath === itemPath
                                    ? 'bg-neutral-100 text-[#C83228] font-semibold'
                                    : 'text-neutral-600'
                                }`}
                              >
                                {service.title}
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              }
              return (
                <a
                  key={link.path}
                  href={hrefFor(link.path)}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(link.path);
                  }}
                  className={`block w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                    currentPath === link.path
                      ? 'bg-neutral-100 text-[#C83228]'
                      : 'text-neutral-700'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </div>
        )}
      </header>

      {/* AKTİF SAYFA */}
      <main className="flex-1">{renderPage()}</main>

      {/* SADE FOOTER */}
      <footer className="bg-white border-t border-neutral-200 text-neutral-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1.2fr_1.2fr] gap-10 pb-10 border-b border-neutral-200 items-start">
            <div className="space-y-4">
              <ReSaLogo className="h-12" />
              <p className="text-sm leading-relaxed max-w-sm">
                İstanbul Avrupa Yakası’nın 25 ilçesinde su, doğalgaz, kalorifer tesisatı ve seramik
                onarım hizmetleri.
              </p>
            </div>

            <div>
              <h3 className="font-heading font-semibold text-sm text-neutral-950 mb-4">Sayfalar</h3>
              <ul className="space-y-2.5 text-sm">
                {navLinks.map((link) => (
                  <li key={link.path}>
                    <a
                      href={hrefFor(link.path)}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(link.path);
                      }}
                      className="hover:text-neutral-950 transition-colors cursor-pointer"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-heading font-semibold text-sm text-neutral-950 mb-4">Popüler Sayfalar</h3>
              <ul className="space-y-2.5 text-sm">
                {SERVICES.map((service) => {
                  const itemPath = `/hizmet/${service.slug}`;
                  return (
                    <li key={service.slug}>
                      <a
                        href={hrefFor(itemPath)}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(itemPath);
                        }}
                        className="hover:text-neutral-950 transition-colors cursor-pointer"
                      >
                        {service.title}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="space-y-2.5 text-sm lg:justify-self-end lg:max-w-xs">
              <h3 className="font-heading font-semibold text-sm text-neutral-950 mb-4">İletişim</h3>
              <p className="leading-relaxed">{SITE_INFO.addressFull}</p>
              <p>
                <a
                  href={SITE_INFO.phoneHref}
                  className="font-heading font-bold text-base text-neutral-950 hover:text-[#C83228] transition-colors"
                >
                  {SITE_INFO.phoneDisplay}
                </a>
                <br />
                <a
                  href={PHONE2.href}
                  className="font-heading font-bold text-base text-neutral-950 hover:text-[#C83228] transition-colors"
                >
                  {PHONE2.display}
                </a>
              </p>
              <p className="text-xs text-neutral-500">{SITE_INFO.workingHours}</p>
            </div>
          </div>

          {/* İlçe blokları: üstteki dört sütunla aynı ızgarayı kullanır */}
          {LOCATION_INDEX.map((d) => (
            <nav
              key={d.path}
              aria-label={`${d.district} sayfaları`}
              className="grid grid-cols-1 lg:grid-cols-[1.3fr_0.8fr_1.2fr_1.2fr] gap-10 py-10 border-b border-neutral-200 items-start text-sm"
            >
              <div>
                <h3 className="font-heading font-semibold text-sm text-neutral-950 mb-4">
                  <a href={d.path} className="hover:text-[#C83228] transition-colors">
                    {d.district} Tesisat Hizmetleri
                  </a>
                </h3>
                <LocationLinks
                  items={d.services}
                  current={currentPath}
                  className="grid grid-cols-2 lg:grid-cols-1 gap-x-6 sm:gap-x-10 gap-y-2.5"
                />
              </div>
              <div className="lg:col-span-3">
                <h3 className="font-heading font-semibold text-sm text-neutral-950 mb-4">
                  {d.district} Mahalle ve Semtleri
                </h3>
                <LocationLinks
                  items={d.places}
                  current={currentPath}
                  className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-[0.8fr_1.2fr_1.2fr] gap-x-6 lg:gap-x-10 gap-y-2.5"
                />
              </div>
            </nav>
          ))}

          <div className="pt-6 pb-14 md:pb-0 grid grid-cols-1 md:grid-cols-3 md:gap-x-10 items-center gap-3 text-center md:text-left text-xs text-neutral-600">
            <span>&copy; 2026 {SITE_INFO.brandFullName} · İstanbul Avrupa Yakası</span>
            <p className="md:w-[7.5rem] md:mx-auto">
              Powered by{' '}
              <a
                href="https://woxide.com"
                target="_blank"
                rel="noopener"
                className="font-semibold text-[#C83228] hover:underline underline-offset-2"
              >
                Woxide
              </a>
            </p>
            <span className="md:text-right">Su, doğalgaz, ısıtma tesisatı ve seramik işleri</span>
          </div>
        </div>
      </footer>

      {/* SAĞ ALT WHATSAPP BUTONU */}
      <a
        href={buildWhatsAppLink('Merhaba, tesisat işi için bilgi almak istiyorum.')}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp ile yazın"
        className="fixed right-4 bottom-24 md:bottom-6 md:right-6 z-[60] w-14 h-14 rounded-full bg-[#1FA855] hover:bg-[#178a45] text-white shadow-lg shadow-black/25 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1FA855]"
      >
        <WhatsAppIcon className="w-8 h-8" />
      </a>

      {/* MOBİL SABİT ALT ÇUBUK */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-neutral-200 p-2.5 grid grid-cols-2 gap-2.5">
        <a
          href={SITE_INFO.phoneHref}
          className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#C83228] text-white font-semibold text-sm"
        >
          <Phone className="w-4 h-4" />
          <span>Hemen Ara</span>
        </a>
        <a
          href={buildWhatsAppLink('Merhaba, arızanın fotoğrafını göndermek istiyorum.')}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 py-3 rounded-xl bg-neutral-950 text-white font-semibold text-sm"
        >
          <Camera className="w-4 h-4 text-emerald-400" />
          <span>Fotoğraf At</span>
        </a>
      </div>
    </div>
  );
}
