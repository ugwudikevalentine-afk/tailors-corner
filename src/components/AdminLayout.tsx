import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Truck,
  Ruler,
  Settings,
  LogOut,
  ExternalLink,
  Scissors,
} from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../contexts/AuthContext';
import { classNames } from '../lib/format';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders & Production', icon: ShoppingBag },
  { to: '/admin/products', label: 'Products & Colors', icon: Package },
  { to: '/admin/delivery', label: 'Delivery Zones & Fees', icon: Truck },
  { to: '/admin/size-chart', label: 'Size Chart (6–22)', icon: Ruler },
  { to: '/admin/settings', label: 'Store Settings', icon: Settings },
];

export default function AdminLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-brand-50 flex flex-col md:flex-row text-ink">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-brand-950 text-white flex flex-col shrink-0 border-r border-brand-900">
        <div className="p-5 border-b border-brand-900 flex items-center justify-between">
          <Logo compact light />
          <span className="rounded-full bg-gold-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-400 border border-gold-500/30">
            Owner Portal
          </span>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                classNames(
                  'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition',
                  isActive
                    ? 'bg-brand-900 text-gold-400 font-bold shadow-xs'
                    : 'text-white/70 hover:bg-white/5 hover:text-white'
                )
              }
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-brand-900 space-y-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-xl px-3 py-2 text-xs text-white/70 hover:bg-white/5 hover:text-white transition"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="h-3.5 w-3.5" /> View Live Store
            </span>
            <span className="text-[10px] text-gold-400 font-semibold">Live ↗</span>
          </a>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/10 transition"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-8">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
