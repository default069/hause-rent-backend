import React from 'react';
import { Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';

export const Footer: React.FC = () => (
  <footer className="bg-white border-t border-zinc-200 mt-16 sm:mt-20">
    <div className="page py-10 sm:py-14 grid grid-cols-2 md:grid-cols-4 gap-8">
      <div className="col-span-2 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg border-2 border-brand-primary flex items-center justify-center text-brand-primary">
            <Building2 className="w-5 h-5" />
          </div>
          <span className="text-sm font-bold tracking-wider text-brand-primary">FLEX LIVING</span>
        </div>
        <a href="tel:02033074477" className="block text-sm text-zinc-600 hover:text-brand-primary">
          Contact number: 02033074477
        </a>
        <p className="text-xs text-zinc-500">© {new Date().getFullYear()} Flex Living</p>
      </div>

      <div>
        <h4 className="text-sm font-bold text-zinc-900 mb-3">Company</h4>
        <ul className="space-y-2 text-sm text-zinc-600">
          <li><Link to="/" className="hover:text-brand-primary">Home</Link></li>
          <li><Link to="/landlords" className="hover:text-brand-primary">Landlords</Link></li>
          <li><Link to="/account" className="hover:text-brand-primary">User Profile</Link></li>
        </ul>
      </div>

      <div>
        <h4 className="text-sm font-bold text-zinc-900 mb-3">Guests</h4>
        <ul className="space-y-2 text-sm text-zinc-600">
          <li><Link to="/blog" className="hover:text-brand-primary">Blog</Link></li>
          <li><Link to="/contacts" className="hover:text-brand-primary">Contacts</Link></li>
        </ul>
      </div>
    </div>
  </footer>
);
