import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Ruler, Truck, ShieldCheck, Clock, Scissors, CheckCircle2 } from 'lucide-react';
import SEO from '../components/SEO';
import Reveal from '../components/Reveal';
import Spinner from '../components/Spinner';
import ProductCard from '../components/ProductCard';
import { getProducts, getCategories } from '../lib/api';
import type { Product, Category } from '../lib/api';
import { BRAND } from '../lib/constants';

const CATEGORY_INFO: Record<string, { img: string; blurb: string }> = {
  'corporate-pants': { img: '/images/corporate-pants.jpg', blurb: 'Sharp, structured trousers designed for the boardroom.' },
  'jorts': { img: '/images/jorts.jpg', blurb: 'Denim and structured jorts cut with refined proportions.' },
  'joggers': { img: '/images/joggers.jpg', blurb: 'Premium joggers engineered with an elegant tailored taper.' },
  'tailored-shorts': { img: '/images/tailored-shorts.jpg', blurb: 'Pleated and Bermuda shorts crafted for effortless style.' },
};

export default function Home() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getProducts({ featured: 'true', limit: '8' }).catch(() => []),
      getCategories().catch(() => []),
    ])
      .then(([f, c]) => {
        setFeatured(f as Product[]);
        setCats(c as Category[]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SEO
        title="The Tailors' Corner — Perfectly Fitting Trousers for the Tall & All"
        description="The Tailors' Corner, Ota, Ogun State. Corporate pants, jorts, joggers and tailored shorts. Ready-to-wear and custom-made trousers with a perfect fit — especially for tall customers."
        image="/images/hero-tailor.jpg"
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-brand-950">
        <div className="absolute inset-0">
          <img
            src="/images/hero-tailor.jpg"
            alt="Tailor measuring fabric for a perfect fit"
            className="h-full w-full object-cover opacity-35"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-950 via-brand-950/85 to-brand-950/40" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8 lg:py-38">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold-400">
              Ota · Ogun State · Nigeria
            </p>
            <h1 className="mt-4 max-w-2xl font-display text-4xl font-semibold leading-[1.08] text-white sm:text-5xl lg:text-6xl">
              Everybody deserves a perfect fit.{' '}
              <span className="text-gold-400 italic">Especially the tall ones.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              Corporate pants, jorts, joggers and tailored shorts — ready-to-wear or custom-made to your exact measurements. Designed for professionals who are tired of trousers that stop short.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-gold-500 px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-brand-950 shadow-lg hover:bg-gold-400 transition"
              >
                Shop the Collection <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/shop?custom=true"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-xs hover:bg-white/20 transition"
              >
                <Ruler className="h-4 w-4 text-gold-400" /> Custom-Made Fits
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="border-b border-border-subtle bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px overflow-hidden sm:grid-cols-4">
          {[
            { icon: Ruler, title: 'Dedicated Tall Sizing', text: 'Extra length & proportioned cuts' },
            { icon: Scissors, title: 'Bespoke Measurements', text: 'Waist, hips, lap & trouser length' },
            { icon: Clock, title: '5–7 Day Tailoring', text: 'Handcrafted after owner approval' },
            { icon: ShieldCheck, title: 'Secure Checkout', text: '100% verified payments' },
          ].map((v) => (
            <div key={v.title} className="flex flex-col items-center gap-1.5 px-4 py-7 text-center">
              <v.icon className="h-6 w-6 text-gold-500" />
              <p className="font-display text-sm font-bold text-brand-900">{v.title}</p>
              <p className="text-xs text-muted">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal className="flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">Browse by category</p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-brand-900 sm:text-4xl">
              Engineered Fits
            </h2>
          </div>
          <Link
            to="/shop"
            className="hidden items-center gap-1 text-xs font-bold uppercase tracking-wider text-brand-800 hover:text-gold-600 sm:inline-flex transition"
          >
            View all categories <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cats.map((c, i) => {
            const info = CATEGORY_INFO[c.slug] || {
              img: '/images/lifestyle-tall.jpg',
              blurb: c.description || 'Custom and ready-to-wear garments tailored to perfection.',
            };
            return (
              <Reveal key={c.id} delay={i * 0.05}>
                <Link
                  to={`/shop?category=${c.slug}`}
                  className="group block overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-2xs hover:shadow-md transition duration-300"
                >
                  <div className="aspect-[4/5] overflow-hidden bg-brand-50">
                    <img
                      src={info.img}
                      alt={c.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-base font-bold text-brand-900">{c.name}</h3>
                    <p className="mt-1 text-xs text-muted leading-relaxed">{info.blurb}</p>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-gold-600">
                      Explore {c.name} <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Featured Collection */}
      <section className="bg-brand-50/70 py-16 border-y border-brand-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">Curated pieces</p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-brand-900 sm:text-4xl">
              Popular Right Now
            </h2>
          </Reveal>

          {loading ? (
            <Spinner label="Loading featured collection…" />
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {featured.slice(0, 4).map((p, i) => (
                <Reveal key={p.id} delay={i * 0.05}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* The Tall Fit Story */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <div className="overflow-hidden rounded-3xl border border-border-subtle bg-brand-50 shadow-sm">
              <img
                src="/images/lifestyle-tall.jpg"
                alt="A customer experiencing a tailored fitting"
                loading="lazy"
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">Why we exist</p>
            <h2 className="mt-2 font-display text-3xl font-semibold leading-tight text-brand-900 sm:text-4xl">
              Trousers that finally reach the shoes.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              If you are tall, you know the frustration: trousers that fit around the waist but fall short at the ankle. We built The Tailors' Corner around solving that problem. Every pair offers generous length choices, and our bespoke measurement workflow ensures your waist, hips, lap, and inseam align with your proportions.
            </p>

            <ul className="mt-6 space-y-3">
              {[
                'Option A: Choose a standard size (6–22) and enter your desired length',
                'Option B: Enter full custom measurements (Waist, Hips, Lap, Length)',
                'Owner review gate: Every custom specification is verified before production',
                'Home delivery nationwide across Nigeria',
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5 text-xs text-brand-900 font-medium">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" /> {t}
                </li>
              ))}
            </ul>

            <Link
              to="/shop?custom=true"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand-900 px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-brand-950 transition"
            >
              Order Custom Fit <ArrowRight className="h-4 w-4 text-gold-400" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Production Lifecycle */}
      <section className="bg-brand-950 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">Our Crafting Process</p>
            <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
              From Checkout to Your Doorstep
            </h2>
          </Reveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { n: '01', t: 'Order & Sizing', d: 'Select ready-to-wear size or enter your custom measurements. Full payment completed securely.' },
              { n: '02', t: 'Owner Review', d: 'The owner personally verifies your sizing specifications and approves the order before cutting begins.' },
              { n: '03', t: 'Tailoring Window', d: `Handcrafted with precision in ${BRAND.productionDaysMin}–${BRAND.productionDaysMax} business days following owner approval.` },
              { n: '04', t: 'Home Delivery', d: 'Dispatched for home delivery across Nigeria. Track your progress anytime with your order number.' },
            ].map((s, i) => (
              <Reveal key={s.n} delay={i * 0.05}>
                <div className="rounded-2xl border border-brand-800 bg-brand-900/40 p-6 h-full flex flex-col justify-between">
                  <div>
                    <span className="font-display text-2xl font-bold text-gold-400">{s.n}</span>
                    <h3 className="mt-2 font-display text-base font-bold text-white">{s.t}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-white/70">{s.d}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-10 flex flex-wrap items-center justify-center gap-2 text-xs text-white/60">
            <Truck className="h-4 w-4 text-gold-400" /> Home Delivery Only · Nationwide in Nigeria · Delivery fee calculated at checkout
          </Reveal>
        </div>
      </section>

      {/* CTA Strip */}
      <section className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <Reveal>
          <h2 className="font-display text-3xl font-semibold text-brand-900 sm:text-4xl">
            Ready for trousers that actually fit?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted">
            {BRAND.slogan}
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-900 px-8 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-brand-950 transition"
          >
            Explore the Collection <ArrowRight className="h-4 w-4 text-gold-400" />
          </Link>
        </Reveal>
      </section>
    </>
  );
}
