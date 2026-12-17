import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Building2, Menu, Plus, UserCircle2, X } from 'lucide-react';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/landlords', label: 'Landlords' },
  { to: '/blog', label: 'Blog' },
  { to: '/contacts', label: 'Contacts' }
];

export const Navbar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-brand-primary font-semibold' : 'text-zinc-700 hover:text-brand-primary'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-zinc-100">
      <div className="page h-16 md:h-20 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg border-2 border-brand-primary flex items-center justify-center text-brand-primary">
            <Building2 className="w-5 h-5" />
          </div>
          <div className="leading-none">
            <span className="block text-sm font-bold tracking-wider text-brand-primary">FLEX LIVING</span>
            <span className="text-[10px] text-zinc-500 tracking-widest uppercase">Rentals</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={navClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/create-hause"
            aria-label="Add property"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-primary bg-brand-mint hover:bg-[#d2e9dc] h-10 min-w-10 justify-center px-2.5 sm:px-4 rounded-full transition-colors"
          >
            <Plus className="w-4 h-4 sm:hidden" />
            <span className="hidden sm:inline">+ Add Property</span>
          </Link>
          <Link
            to="/account"
            aria-label="User profile"
            className="inline-flex items-center gap-2 text-sm font-medium text-brand-primary bg-brand-mint hover:bg-[#d2e9dc] h-10 min-w-10 justify-center px-2.5 sm:px-4 rounded-full"
          >
            <UserCircle2 className="w-5 h-5" />
            <span className="hidden sm:inline">User Profile</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-full hover:bg-brand-surface"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="md:hidden border-t border-zinc-100 bg-white page py-2 flex flex-col">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={(s) => `${navClass(s)} py-3`}>
              {l.label}
            </NavLink>
          ))}
          <NavLink to="/create-hause" className={(s) => `${navClass(s)} py-3`}>
            + Add Property
          </NavLink>
        </nav>
      )}
    </header>
  );
};
