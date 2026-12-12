import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BedDouble, ChevronDown, Minus, Plus, Search } from 'lucide-react';
import { useCatalog } from '../hooks/useCatalog';
import { HouseImage, Notice } from '../components/ui';
import { FAQ_ITEMS } from '../data/mockData';

export const BookingPage: React.FC = () => {
  const navigate = useNavigate();
  const { houses, loading, error, hasMore, loadMore } = useCatalog();
  const [query, setQuery] = useState('');
  const [rooms, setRooms] = useState(1);
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc'>('newest');
  const [openId, setOpenId] = useState('');

  const q = query.trim().toLowerCase();
  const filtered = houses
    .filter((h) => !q || `${h.title} ${h.description}`.toLowerCase().includes(q))
    .filter((h) => h.room >= rooms)
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      return b.id - a.id;
    });

  const stepBtn = 'w-9 h-9 rounded-full bg-zinc-100 flex items-center justify-center hover:bg-zinc-200 disabled:opacity-40';

  return (
    <div className="page pt-4 sm:pt-6">
      <div className="bg-white border-2 border-brand-primary rounded-3xl md:rounded-full p-3 md:p-2 md:pl-6 flex flex-col md:flex-row md:items-center gap-3 shadow-sm">
        <div className="flex items-center gap-2 flex-1 min-w-0 px-1 py-1">
          <Search className="w-4 h-4 text-brand-primary shrink-0" />
          <input
            type="search"
            aria-label="Search listings"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title or description"
            className="w-full min-w-0 text-base sm:text-sm outline-none bg-transparent"
          />
        </div>

        <div className="flex items-center justify-between gap-3 border-t md:border-t-0 md:border-l border-zinc-200 pt-3 md:pt-0 md:pl-5 md:pr-3 px-1">
          <span className="text-sm font-medium">Min. rooms</span>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Fewer rooms" disabled={rooms === 1} onClick={() => setRooms(rooms - 1)} className={stepBtn}>
              <Minus className="w-4 h-4" />
            </button>
            <span className="text-sm font-semibold w-5 text-center">{rooms}</span>
            <button type="button" aria-label="More rooms" onClick={() => setRooms(rooms + 1)} className={stepBtn}>
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (Number(openId) > 0) navigate(`/checkout/${Number(openId)}`);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="number"
            min={1}
            aria-label="Listing ID"
            value={openId}
            onChange={(e) => setOpenId(e.target.value)}
            placeholder="Listing ID"
            className="input-pill !w-32 !py-2"
          />
          <button type="submit" className="btn-outline !py-1.5 !px-5 text-sm">Open</button>
        </form>

        <label className="flex items-center gap-2 text-sm">
          <span className="text-zinc-500">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="font-semibold text-zinc-800 bg-transparent py-2 cursor-pointer"
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </label>
      </div>

      {error && (
        <div className="mt-4">
          <Notice status={{ ok: false, text: error }}>
            <button type="button" onClick={loadMore} className="underline font-semibold">Try again</button>
          </Notice>
        </div>
      )}

      <p className="mt-4 text-sm text-zinc-600" aria-live="polite">
        {loading ? 'Loading listings…' : <><strong className="text-zinc-900">{filtered.length} {filtered.length === 1 ? 'result' : 'results'}</strong> in the loaded listings</>}
      </p>

      {!loading && !error && filtered.length === 0 && (
        <div className="mt-4 bg-brand-surface rounded-2xl p-8 text-center">
          <p className="font-semibold">{houses.length ? 'No listings match your search.' : 'There are no listings yet.'}</p>
          {houses.length === 0 && <Link to="/landlords" className="btn-primary mt-4">Add the first listing</Link>}
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((h) => (
          <Link
            key={h.id}
            to={`/checkout/${h.id}`}
            className="group min-w-0 bg-brand-surface hover:bg-[#ececec] rounded-2xl overflow-hidden flex flex-col"
          >
            <HouseImage src={h.img} alt={h.title} className="w-full aspect-[4/3]" />
            <div className="p-4 sm:p-5 flex-1 flex flex-col">
              <h3 className="font-bold break-words group-hover:text-brand-primary">{h.title}</h3>
              <span className="mt-2 inline-flex items-center gap-1.5 text-xs text-zinc-600">
                <BedDouble className="w-4 h-4" /> {h.room} {h.room === 1 ? 'room' : 'rooms'}
              </span>
              <p className="mt-2 text-xs text-zinc-500 line-clamp-2 break-words">{h.description}</p>
              <p className="mt-auto pt-4 text-sm text-zinc-600">
                <strong className="text-zinc-900 text-lg">£{h.price.toLocaleString('en-GB')}</strong> /month
              </p>
            </div>
          </Link>
        ))}
      </div>

      {hasMore && !error && houses.length > 0 && (
        <div className="mt-6 text-center">
          <button type="button" onClick={loadMore} disabled={loading} className="btn-outline">
            {loading ? 'Loading…' : 'Load more'}
          </button>
        </div>
      )}

      <section className="mt-16 sm:mt-20 max-w-4xl">
        <h2 className="text-2xl font-bold">Apartments for rent in London</h2>
        <p className="mt-3 text-sm text-zinc-600 leading-relaxed">
          Whether you are a digital nomad looking for a studio or relocating for a multi-month project,
          Flex Living helps you find a move-in ready home.
        </p>
        <div className="mt-8 divide-y divide-zinc-200 border-y border-zinc-200">
          {FAQ_ITEMS.map((item) => (
            <details key={item.q} className="group py-4">
              <summary className="list-none flex items-center justify-between gap-3 font-semibold text-sm cursor-pointer">
                {item.q}
                <ChevronDown className="w-4 h-4 shrink-0 group-open:rotate-180" />
              </summary>
              <p className="mt-2 text-sm text-zinc-600">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
};
