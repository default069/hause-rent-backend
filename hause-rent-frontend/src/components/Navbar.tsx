import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Building2, UserCircle2 } from 'lucide-react';

export const Navbar: React.FC = () => {
  const navClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-[#064749] font-semibold' : 'text-zinc-700 hover:text-[#064749]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-zinc-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg border-2 border-[#064749] flex items-center justify-center text-[#064749]">
            <Building2 className="w-5 h-5" />
          </div>
          <div className="leading-none">
            <span className="block text-sm font-bold tracking-wider text-[#064749]">FLEX LIVING</span>
            <span className="text-[10px] text-zinc-400 tracking-widest uppercase">Rentals</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <NavLink to="/" className={navClass}>
            Home
          </NavLink>
          <NavLink to="/landlords" className={navClass}>
            Landlords
          </NavLink>
          <NavLink to="/blog" className={navClass}>
            Blog
          </NavLink>
          <NavLink to="/contacts" className={navClass}>
            Contacts
          </NavLink>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/account"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#064749] bg-[#E2F1E8] hover:bg-[#d2e9dc] px-4 py-2 rounded-full transition-colors"
          >
            <UserCircle2 className="w-4 h-4" />
            <span>User Profile</span>
          </Link>
        </div>
      </div>
    </header>
  );
};
