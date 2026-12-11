import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CheckCircle2 } from 'lucide-react';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-white border-t border-zinc-200 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg border-2 border-[#064749] flex items-center justify-center text-[#064749]">
              <Building2 className="w-5 h-5" />
            </div>
            <span className="text-sm font-bold tracking-wider text-[#064749]">FLEX LIVING</span>
          </div>
          <p className="text-sm text-zinc-500">Contact number: 02033074477</p>
          <div className="flex items-center gap-4 text-sm font-semibold text-[#064749]">
            <a href="#linkedin" onClick={(e) => e.preventDefault()}>in</a>
            <a href="#facebook" onClick={(e) => e.preventDefault()}>f</a>
            <a href="#twitter" onClick={(e) => e.preventDefault()}>tw</a>
          </div>
          <p className="text-xs text-zinc-400">© 2026 Flex Living. Connected to Hause Rent Go API.</p>
        </div>

        <div>
          <h4 className="text-sm font-bold text-zinc-900 mb-3">Company</h4>
          <ul className="space-y-2 text-sm text-zinc-600">
            <li><Link to="/" className="hover:text-[#064749]">Home</Link></li>
            <li><Link to="/landlords" className="hover:text-[#064749]">Landlords</Link></li>
            <li><Link to="/account" className="hover:text-[#064749]">User API</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-zinc-900 mb-3">Guests</h4>
          <ul className="space-y-2 text-sm text-zinc-600">
            <li><Link to="/blog" className="hover:text-[#064749]">Blog</Link></li>
            <li><Link to="/contacts" className="hover:text-[#064749]">Contacts</Link></li>
            <li><Link to="/checkout/1" className="hover:text-[#064749]">Checkout Demo</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-zinc-900 mb-2">Stay up to date</h4>
          <p className="text-xs text-zinc-500 mb-3">Be the first to know about our newest apartments</p>
          {subscribed ? (
            <div className="flex items-center gap-2 text-sm text-[#064749] font-medium bg-[#E2F1E8] p-3 rounded-xl">
              <CheckCircle2 className="w-4 h-4" />
              <span>Subscribed!</span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="space-y-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="input-pill"
              />
              <button type="submit" className="btn-primary text-sm py-2.5 px-6">
                Subscribe
              </button>
            </form>
          )}
        </div>
      </div>
    </footer>
  );
};
