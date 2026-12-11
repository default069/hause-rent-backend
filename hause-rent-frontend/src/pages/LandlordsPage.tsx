import React, { useState } from 'react';
import { Home, PlusCircle, Edit3, Search, CheckCircle2, AlertCircle } from 'lucide-react';
import { createHause, updateHause, getHauseById } from '../api/endpoints';
import { Hause } from '../types/models';

const EMPTY_HAUSE: Hause = {
  title: '',
  description: '',
  city: 'London',
  address: '',
  price_per_month: 2990,
  utilities_price: 250,
  cleaning_fee: 200,
  deposit: 400,
  bedrooms: 1,
  bathrooms: 1,
  guests: 2,
  floor: 2,
  wifi: true,
  elevator: true,
  parking: true,
  available_from: '2026-12-15',
  image_url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80'
};

export const LandlordsPage: React.FC = () => {
  const [mode, setMode] = useState<'create' | 'update'>('create');
  const [targetId, setTargetId] = useState('1');
  const [form, setForm] = useState<Hause>(EMPTY_HAUSE);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleLoadExisting = async () => {
    if (!targetId.trim()) return;
    setLoading(true);
    setStatus(null);
    try {
      const data = await getHauseById(targetId.trim());
      setForm({ ...EMPTY_HAUSE, ...data });
      setStatus({ type: 'ok', text: `Loaded Hause #${targetId} via GET /hause/${targetId}` });
    } catch (err: any) {
      setStatus({ type: 'err', text: `GET /hause/${targetId} failed: ${err.message}` });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      if (mode === 'create') {
        const res = await createHause(form);
        setStatus({
          type: 'ok',
          text: `Created property via POST /hause-create (ID: ${res.id ?? 'created'})`
        });
      } else {
        const res = await updateHause(targetId, form);
        setStatus({
          type: 'ok',
          text: `Updated property via PUT /hause-update/${targetId} (${res.title || form.title})`
        });
      }
    } catch (err: any) {
      setStatus({
        type: 'err',
        text: `${mode === 'create' ? 'POST /hause-create' : `PUT /hause-update/${targetId}`} error: ${err.message}`
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-block bg-[#E2F1E8] text-[#064749] text-xs font-semibold px-3 py-1 rounded-full">
            Hause API Management
          </span>
          <h1 className="mt-2 text-3xl font-bold text-zinc-900">Landlord Property Portal</h1>
          <p className="text-sm text-zinc-500 mt-1">
            Connected to <code className="text-[#064749]">/hause-create</code>,{' '}
            <code className="text-[#064749]">/hause-update/:id</code>, and{' '}
            <code className="text-[#064749]">/hause/:id</code>
          </p>
        </div>

        <div className="flex bg-[#F4F4F4] p-1 rounded-full">
          <button
            type="button"
            onClick={() => {
              setMode('create');
              setStatus(null);
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
              mode === 'create' ? 'bg-[#064749] text-white' : 'text-zinc-600'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5" /> Create Hause
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('update');
              setStatus(null);
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
              mode === 'update' ? 'bg-[#064749] text-white' : 'text-zinc-600'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" /> Update Hause
          </button>
        </div>
      </div>

      {mode === 'update' && (
        <div className="mt-6 p-4 bg-[#F4F4F4] rounded-2xl flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-zinc-700">Target Hause ID:</span>
          <input
            type="text"
            value={targetId}
            onChange={(e) => setTargetId(e.target.value)}
            className="w-24 bg-white rounded-xl px-3 py-2 text-sm font-semibold outline-none"
            placeholder="1"
          />
          <button
            type="button"
            onClick={handleLoadExisting}
            disabled={loading}
            className="inline-flex items-center gap-1.5 bg-white border border-zinc-200 hover:border-[#064749] text-xs font-semibold px-4 py-2 rounded-full"
          >
            <Search className="w-3.5 h-3.5" /> Load via GET /hause/:id
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-5 bg-white border border-zinc-200 rounded-3xl p-6 sm:p-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Property Title</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Modern Suite in West London"
              className="input-pill"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">City</label>
            <input
              type="text"
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="input-pill"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-600 mb-1">Street Address</label>
          <input
            type="text"
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="221B Baker Street"
            className="input-pill"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-600 mb-1">Description</label>
          <textarea
            rows={3}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Furnished apartment with high-speed WiFi and city views..."
            className="input-pill"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Rent / Month (£)</label>
            <input
              type="number"
              required
              value={form.price_per_month}
              onChange={(e) => setForm({ ...form, price_per_month: Number(e.target.value) })}
              className="input-pill"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Utilities (£)</label>
            <input
              type="number"
              value={form.utilities_price}
              onChange={(e) => setForm({ ...form, utilities_price: Number(e.target.value) })}
              className="input-pill"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Cleaning Fee (£)</label>
            <input
              type="number"
              value={form.cleaning_fee}
              onChange={(e) => setForm({ ...form, cleaning_fee: Number(e.target.value) })}
              className="input-pill"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Deposit (£)</label>
            <input
              type="number"
              value={form.deposit}
              onChange={(e) => setForm({ ...form, deposit: Number(e.target.value) })}
              className="input-pill"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Bedrooms</label>
            <input
              type="number"
              min={1}
              value={form.bedrooms}
              onChange={(e) => setForm({ ...form, bedrooms: Number(e.target.value) })}
              className="input-pill"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Bathrooms</label>
            <input
              type="number"
              min={1}
              value={form.bathrooms}
              onChange={(e) => setForm({ ...form, bathrooms: Number(e.target.value) })}
              className="input-pill"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Max Guests</label>
            <input
              type="number"
              min={1}
              value={form.guests}
              onChange={(e) => setForm({ ...form, guests: Number(e.target.value) })}
              className="input-pill"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Floor</label>
            <input
              type="number"
              value={form.floor}
              onChange={(e) => setForm({ ...form, floor: Number(e.target.value) })}
              className="input-pill"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 text-sm text-zinc-700">
          {(['wifi', 'elevator', 'parking'] as const).map((amenity) => (
            <label key={amenity} className="flex items-center gap-2 capitalize cursor-pointer">
              <input
                type="checkbox"
                checked={form[amenity]}
                onChange={(e) => setForm({ ...form, [amenity]: e.target.checked })}
                className="accent-[#064749] w-4 h-4"
              />
              <span>{amenity}</span>
            </label>
          ))}
        </div>

        {status && (
          <div
            className={`p-4 rounded-2xl text-sm font-medium flex items-center gap-2 ${
              status.type === 'ok' ? 'bg-[#E2F1E8] text-[#064749]' : 'bg-red-50 text-red-700'
            }`}
          >
            {status.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>{status.text}</span>
          </div>
        )}

        <button type="submit" disabled={loading} className="btn-primary">
          <Home className="w-4 h-4" />
          <span>
            {loading
              ? 'Sending...'
              : mode === 'create'
              ? 'Submit to POST /hause-create'
              : `Save via PUT /hause-update/${targetId}`}
          </span>
        </button>
      </form>
    </div>
  );
};
