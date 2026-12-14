import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Lock } from 'lucide-react';
import { Emblem } from './Logo';
import { BRAND } from '../lib/constants';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-brand-800 bg-brand-950 text-white/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-1">
          <div className="flex items-center gap-2.5">
            <Emblem className="h-10 w-10" />
            <div>
              <p className="font-display text-base font-semibold text-white">The Tailors' Corner</p>
              <p className="text-[11px] uppercase tracking-[0.16em] text-gold-400">Perfect Fit · Tall &amp; All</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-white/70">{BRAND.slogan}</p>
          <p className="mt-3 text-xs text-white/50">
            Fashion for everybody — with a special focus on perfectly fitting trousers for tall corporate professionals.
          </p>
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-gold-400">Shop</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="hover:text-gold-300 transition" to="/shop">All Products</Link></li>
            <li><Link className="hover:text-gold-300 transition" to="/shop?category=corporate-pants">Corporate Pants</Link></li>
            <li><Link className="hover:text-gold-300 transition" to="/shop?category=jorts">Jorts</Link></li>
            <li><Link className="hover:text-gold-300 transition" to="/shop?category=joggers">Joggers</Link></li>
            <li><Link className="hover:text-gold-300 transition" to="/shop?category=tailored-shorts">Tailored Shorts</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-gold-400">Help &amp; Info</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="hover:text-gold-300 transition" to="/track">Track Your Order</Link></li>
            <li><Link className="hover:text-gold-300 transition" to="/policies/returns">Returns &amp; Exchanges</Link></li>
            <li><Link className="hover:text-gold-300 transition" to="/policies/shipping">Delivery Policy</Link></li>
            <li><Link className="hover:text-gold-300 transition" to="/policies/privacy">Privacy Policy</Link></li>
            <li><Link className="hover:text-gold-300 transition" to="/contact">Contact Us</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-gold-400">Reach Us</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 text-gold-400 shrink-0" />
              <a href={`tel:${BRAND.phone}`} className="hover:text-gold-300">{BRAND.phone}</a>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 text-gold-400 shrink-0" />
              <a href={`mailto:${BRAND.email}`} className="hover:text-gold-300 break-all">{BRAND.email}</a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 text-gold-400 shrink-0" />
              <span>{BRAND.address}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 h-4 w-4 text-gold-400 font-bold shrink-0">♪</span>
              <span>TikTok: {BRAND.tiktokDisplay} <span className="text-white/40">(link pending)</span></span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-brand-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-white/55 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} The Tailors' Corner. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><Lock className="h-3.5 w-3.5" /> Secure checkout</span>
            <Link to="/admin/login" className="hover:text-gold-300 text-white/40">Owner Login</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
