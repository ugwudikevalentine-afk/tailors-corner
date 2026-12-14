import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import CartDrawer from './CartDrawer';
import { getConfigCached } from '../lib/api';
import type { AppConfig } from '../lib/api';
import { classNames } from '../lib/format';

export default function Layout() {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    getConfigCached().then(setConfig).catch(() => {});
  }, []);

  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      {config?.announcement && (
        <div className={classNames('bg-pine-800 text-cream')}>
          <p className="mx-auto max-w-7xl px-4 py-2 text-center text-xs sm:text-sm">{config.announcement}</p>
        </div>
      )}
      <Navbar />
      <main className="flex-1"><Outlet /></main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
