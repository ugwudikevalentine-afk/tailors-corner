import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, ShoppingBag, Search } from 'lucide-react';
import Logo from './Logo';
import { useCart } from '../contexts/CartContext';
import { getCategories, getConfigCached } from '../lib/api';
import type { Category, AppConfig } from '../lib/api';
import { classNames } from '../lib/format';

export default function Navbar() {
  const { count, setDrawerOpen } = useCart();
  const [cats, setCats] = useState<Category[]>([]);
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    getCategories().then(setCats).catch(() => {});
    getConfigCached().then(setConfig).catch(() => {});
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim()) {
      navigate(`/shop?q=${encodeURIComponent(q.trim())}`);
      setOpen(false);
    }
  };

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    classNames(
      'text-sm font-medium transition-colors',
      isActive ? 'text-brand-900 font-semibold' : 'text-muted hover:text-brand-800'
    );

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-white/95 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <button
          className="lg:hidden -ml-1 p-1 text-ink"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
        >
          <Menu className="h-6 w-6" />
        </button>

        <Link to="/" className="shrink-0" onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        <div className="ml-4 hidden lg:flex items-center gap-6">
          <NavLink to="/" end className={linkCls}>
            Home
          </NavLink>
          <NavLink to="/shop" className={linkCls}>
            Shop All
          </NavLink>
          {cats.map((c) => (
            <NavLink key={c.id} to={`/shop?category=${c.slug}`} className={linkCls}>
              {c.name}
            </NavLink>
          ))}
          <NavLink to="/track" className={linkCls}>
            Track Order
          </NavLink>
          <NavLink to="/contact" className={linkCls}>
            Contact
          </NavLink>
        </div>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <form onSubmit={submitSearch} className="hidden md:flex items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search trousers…"
                aria-label="Search products"
                className="w-40 rounded-full border border-border-subtle bg-surface py-1.5 pl-8 pr-3 text-sm placeholder:text-muted/70 focus:w-52 focus:border-brand-500 focus:outline-none transition-all"
              />
            </div>
          </form>

          <button
            onClick={() => setDrawerOpen(true)}
            className="relative rounded-full p-2 text-ink hover:bg-brand-50 transition"
            aria-label={`Cart with ${count} items`}
          >
            <ShoppingBag className="h-5 w-5 text-brand-900" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-500 px-1 text-[11px] font-bold text-white shadow-xs">
                {count}
              </span>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer Navigation */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-brand-950/50 backdrop-blur-xs" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-80 max-w-[85%] bg-white p-5 shadow-2xl border-r border-border-subtle">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <Logo compact />
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="p-1 text-muted hover:text-ink">
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={submitSearch} className="mt-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search trousers…"
                  className="w-full rounded-full border border-border-subtle bg-surface py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>
            </form>

            <nav className="mt-5 flex flex-col gap-1" onClick={() => setOpen(false)}>
              <MobileLink to="/">Home</MobileLink>
              <MobileLink to="/shop">Shop All</MobileLink>
              {cats.map((c) => (
                <MobileLink key={c.id} to={`/shop?category=${c.slug}`}>
                  {c.name}
                </MobileLink>
              ))}
              <MobileLink to="/track">Track Order</MobileLink>
              <MobileLink to="/contact">Contact</MobileLink>
              <MobileLink to="/policies">Policies</MobileLink>
            </nav>

            {config?.announcement && (
              <p className="mt-6 rounded-lg bg-brand-900 p-3 text-xs text-white">
                {config.announcement}
              </p>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function MobileLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        classNames(
          'rounded-lg px-3 py-2.5 text-sm font-medium transition',
          isActive ? 'bg-brand-100 text-brand-900 font-semibold' : 'text-ink hover:bg-surface'
        )
      }
    >
      {children}
    </NavLink>
  );
}
