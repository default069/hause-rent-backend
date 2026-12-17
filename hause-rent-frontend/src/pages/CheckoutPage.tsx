import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BedDouble } from 'lucide-react';
import { createUser, getHause } from '../api/endpoints';
import { ApiError } from '../api/client';
import { HouseImage, Notice, Status } from '../components/ui';
import { getSavedUserId, initialsAvatar, saveUserId } from '../session';
import { Hause } from '../types/models';

export const CheckoutPage: React.FC = () => {
  const id = Number(useParams().id);
  const [house, setHouse] = useState<Hause | null>(null);
  const [error, setError] = useState('');
  const [userId, setUserId] = useState(getSavedUserId);
  const [form, setForm] = useState({ full_name: '', phone: '', login: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  useEffect(() => {
    let cancelled = false;
    setHouse(null);
    setError('');
    if (!Number.isInteger(id) || id < 1) {
      setError('This listing address is not valid.');
      return;
    }
    getHause(id)
      .then((h) => !cancelled && setHouse(h))
      .catch((e: ApiError) => !cancelled && setError(e.status === 404 ? `Listing #${id} does not exist.` : e.message));
    return () => {
      cancelled = true;
    };
  }, [id]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      const user = await createUser({ ...form, avatar: initialsAvatar(form.full_name) });
      saveUserId(user.id);
      setUserId(user.id);
    } catch (err) {
      setStatus({ ok: false, text: (err as Error).message });
    } finally {
      setSubmitting(false);
    }
  };

  const bind = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value }),
    required: true,
    className: 'input-pill'
  });

  if (!house) {
    return (
      <div className="page py-16 text-center">
        {error ? <Notice status={{ ok: false, text: error }} /> : <p className="text-zinc-500">Loading listing…</p>}
        <Link to="/" className="btn-outline mt-6">Back to listings</Link>
      </div>
    );
  }

  return (
    <div className="page pt-5 sm:pt-8">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-primary py-2">
        <ArrowLeft className="w-4 h-4" /> Back to listings
      </Link>

      <div className="mt-3 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <article className="lg:col-span-7 min-w-0">
          <HouseImage src={house.img} alt={house.title} className="w-full aspect-[4/3] sm:aspect-[16/10] rounded-3xl" />
          {house.images && house.images.length > 1 && (
            <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-3">
              {house.images.slice(1).map((src) => (
                <HouseImage key={src} src={src} alt={house.title} className="w-full aspect-[4/3] rounded-2xl" />
              ))}
            </div>
          )}
          <h1 className="mt-5 text-2xl sm:text-3xl font-bold break-words">{house.title}</h1>
          <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-zinc-600">
            <BedDouble className="w-4 h-4" /> {house.room} {house.room === 1 ? 'room' : 'rooms'}
          </p>
          <p className="mt-4 text-sm text-zinc-700 leading-relaxed whitespace-pre-line break-words">{house.description}</p>
          <Link to={`/landlords?edit=${house.id}`} className="inline-block mt-4 text-sm font-medium text-brand-primary underline">
            Edit this listing
          </Link>
        </article>

        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-brand-surface rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-sm text-zinc-600">Rent per month</span>
            <strong className="text-2xl">£{house.price.toLocaleString('en-GB')}</strong>
          </div>

          {userId ? (
            <Notice status={{ ok: true, text: `Your guest profile #${userId} is ready. Online booking is not available yet.` }}>
              <span className="block mt-2 space-x-4">
                <Link to="/account" className="underline">View profile</Link>
                <Link to="/contacts" className="underline">Contact us to book</Link>
              </span>
            </Notice>
          ) : (
            <form onSubmit={submit} className="space-y-3 border-t border-zinc-200 pt-5">
              <h2 className="font-bold">Create your guest profile</h2>
              <input placeholder="Full name" aria-label="Full name" autoComplete="name" maxLength={255} {...bind('full_name')} />
              <input placeholder="Phone number" aria-label="Phone number" type="tel" autoComplete="tel" maxLength={20} {...bind('phone')} />
              <input placeholder="Login" aria-label="Login" autoComplete="username" maxLength={96} {...bind('login')} />
              <input placeholder="Password" aria-label="Password" type="password" autoComplete="new-password" minLength={6} maxLength={72} {...bind('password')} />
              <Notice status={status} />
              <button type="submit" disabled={submitting} className="btn-primary w-full">
                {submitting ? 'Creating profile…' : 'Create profile'}
              </button>
              <p className="text-xs text-zinc-500">This creates a profile only. Nothing is booked or charged.</p>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
};
