import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Calendar,
  Users,
  BedDouble,
  Bath,
  Wifi,
  Car,
  Plus,
  Minus,
  ChevronDown,
  ChevronUp,
  Database
} from 'lucide-react';
import { INITIAL_PROPERTIES, FAQ_ITEMS } from '../data/mockData';
import { getHauseById } from '../api/endpoints';
import { Hause } from '../types/models';

export const BookingPage: React.FC = () => {
  const navigate = useNavigate();
  const [properties, setProperties] = useState<Hause[]>(INITIAL_PROPERTIES);
  const [cityFilter, setCityFilter] = useState('');
  const [parkingOnly, setParkingOnly] = useState(false);
  const [guests, setGuests] = useState(1);
  const [sortBy, setSortBy] = useState<'availability' | 'price-asc' | 'price-desc'>('availability');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [lookupId, setLookupId] = useState('1');
  const [apiLoading, setApiLoading] = useState(false);
  const [apiFeedback, setApiFeedback] = useState<string | null>(null);

  const handleFetchHauseFromApi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupId.trim()) return;
    setApiLoading(true);
    setApiFeedback(null);
    try {
      const hause = await getHauseById(lookupId.trim());
      setProperties((prev) => {
        const exists = prev.some((item) => String(item.id) === String(hause.id));
        return exists
          ? prev.map((item) => (String(item.id) === String(hause.id) ? hause : item))
          : [hause, ...prev];
      });
      setApiFeedback(`Loaded Hause #${hause.id || lookupId} from GET /hause/${lookupId}`);
    } catch (err: any) {
      setApiFeedback(`API Notice: ${err.message} (Showing local catalog)`);
    } finally {
      setApiLoading(false);
    }
  };

  const filtered = properties
    .filter((p) => (!cityFilter || p.city.toLowerCase().includes(cityFilter.toLowerCase())))
    .filter((p) => (!parkingOnly || p.parking))
    .filter((p) => p.guests >= guests)
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price_per_month - b.price_per_month;
      if (sortBy === 'price-desc') return b.price_per_month - a.price_per_month;
      return 0;
    });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <div className="bg-white border-2 border-[#064749] rounded-full p-2 pl-6 flex flex-col md:flex-row items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-2 w-full md:w-1/3">
          <Search className="w-4 h-4 text-[#064749]" />
          <input
            type="text"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            placeholder="Select a city (e.g. London)"
            className="w-full text-sm outline-none bg-transparent"
          />
        </div>

        <div className="hidden md:block h-6 w-px bg-zinc-200" />

        <div className="flex items-center gap-2 text-sm text-zinc-600">
          <Calendar className="w-4 h-4 text-[#064749]" />
          <span>Move-in → Move-out</span>
        </div>

        <div className="hidden md:block h-6 w-px bg-zinc-200" />

        <div className="flex items-center gap-3">
          <Users className="w-4 h-4 text-[#064749]" />
          <span className="text-sm font-medium">Guests</span>
          <button
            type="button"
            onClick={() => setGuests(Math.max(1, guests - 1))}
            className="w-6 h-6 rounded-full bg-zinc-100 flex items-center justify-center hover:bg-zinc-200"
          >
            <Minus className="w-3 h-3" />
          </button>
          <span className="text-sm font-semibold w-4 text-center">{guests}</span>
          <button
            type="button"
            onClick={() => setGuests(guests + 1)}
            className="w-6 h-6 rounded-full bg-zinc-100 flex items-center justify-center hover:bg-zinc-200"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>

        <button type="button" className="btn-primary py-2.5 px-7 w-full md:w-auto">
          Search
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setParkingOnly(!parkingOnly)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
              parkingOnly
                ? 'bg-[#064749] text-white border-[#064749]'
                : 'bg-white text-zinc-700 border-zinc-200 hover:border-[#064749]'
            }`}
          >
            <Car className="w-4 h-4" />
            <span>Parking</span>
          </button>

          <form onSubmit={handleFetchHauseFromApi} className="flex items-center gap-2 bg-[#F4F4F4] rounded-full pl-3.5 pr-1.5 py-1">
            <Database className="w-3.5 h-3.5 text-[#064749]" />
            <span className="text-xs font-medium text-zinc-600">GET /hause/</span>
            <input
              type="text"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              className="w-12 text-xs font-semibold bg-white rounded-full px-2 py-1 text-center outline-none"
              placeholder="id"
            />
            <button
              type="submit"
              disabled={apiLoading}
              className="text-xs bg-[#064749] text-white px-3 py-1 rounded-full hover:bg-[#043638]"
            >
              {apiLoading ? '...' : 'Fetch'}
            </button>
          </form>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <span className="text-zinc-500">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="font-semibold text-zinc-800 bg-transparent outline-none cursor-pointer"
          >
            <option value="availability">Availability</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {apiFeedback && (
        <div className="mt-3 text-xs bg-[#E2F1E8] text-[#064749] px-4 py-2 rounded-xl font-medium">
          {apiFeedback}
        </div>
      )}

      <p className="mt-4 text-sm text-zinc-600">
        <span className="font-bold text-zinc-900">{filtered.length} results</span> for apartments in{' '}
        {cityFilter || 'London'}
      </p>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          {filtered.map((house) => (
            <div
              key={house.id}
              onClick={() => navigate(`/checkout/${house.id}`, { state: { house } })}
              className="group bg-[#F4F4F4] hover:bg-[#ececec] rounded-2xl overflow-hidden flex flex-col sm:flex-row cursor-pointer transition-all"
            >
              <div className="sm:w-56 h-48 sm:h-auto shrink-0 overflow-hidden">
                <img
                  src={house.image_url}
                  alt={house.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-zinc-900 text-base group-hover:text-[#064749] transition-colors">
                    {house.title}
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-zinc-600">
                    <span className="inline-flex items-center gap-1">
                      <BedDouble className="w-3.5 h-3.5" /> {house.bedrooms} bedroom
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Bath className="w-3.5 h-3.5" /> {house.bathrooms} bath
                    </span>
                    {house.wifi && (
                      <span className="inline-flex items-center gap-1">
                        <Wifi className="w-3.5 h-3.5" /> WiFi
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-zinc-500">
                    City view | {house.floor}rd floor {house.elevator ? '| Elevator' : ''}{' '}
                    {house.parking ? '| Parking' : ''}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="bg-[#064749] text-white text-xs font-medium px-3 py-1 rounded-full">
                    Available {house.available_from}
                  </span>
                  <span className="text-sm text-zinc-600">
                    from <strong className="text-zinc-900 text-base">£{house.price_per_month}</strong> /month
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-5 sticky top-24">
          <div className="relative h-[540px] rounded-2xl overflow-hidden border border-zinc-200 bg-[#E8ECEF]">
            <iframe
              title="London Apartments Map"
              className="w-full h-full grayscale contrast-75 opacity-85"
              src="https://www.openstreetmap.org/export/embed.html?bbox=-0.19%2C51.48%2C-0.06%2C51.54&layer=mapnik"
            />
            <div className="absolute top-4 left-4 bg-white/95 backdrop-blur px-3.5 py-2 rounded-xl shadow text-xs font-semibold text-[#064749] flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              <span>{filtered.length} Active Listings Pinpointed</span>
            </div>
          </div>
        </div>
      </div>

      <section className="mt-20 max-w-4xl">
        <h2 className="text-2xl font-bold text-zinc-900">Apartments for rent in London</h2>
        <p className="mt-3 text-sm text-zinc-600 leading-relaxed">
          Whether you are a digital nomad looking for a studio apartment or relocating for a multi-month project,
          Flex Living connects directly with our Go backend API to deliver verified, move-in ready homes with flexible terms.
        </p>

        <div className="mt-8 divide-y divide-zinc-200 border-t border-b border-zinc-200">
          {FAQ_ITEMS.map((item, idx) => (
            <div key={idx} className="py-4">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between text-left font-semibold text-zinc-900 text-sm py-1"
              >
                <span>{item.q}</span>
                {openFaq === idx ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {openFaq === idx && <p className="mt-2 text-sm text-zinc-600">{item.a}</p>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
