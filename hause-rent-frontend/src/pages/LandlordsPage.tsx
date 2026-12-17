import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { createHause, deleteHause, getHauseById, importImageByUrl, updateHause } from '../api/endpoints';
import { ApiError } from '../api/client';
import { Field, HouseImage, Notice, Status } from '../components/ui';
import { Hause, UpdateHauseInput } from '../types/models';

const EMPTY = { title: '', price: '', room: '', img: '', description: '' };
const toForm = (h: Hause) => ({ title: h.title, price: String(h.price), room: String(h.room), img: h.img, description: h.description });

export const LandlordsPage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const editParam = params.get('edit'); // null = create mode
  const editing = editParam !== null;

  const [targetId, setTargetId] = useState(editParam ?? '');
  const [original, setOriginal] = useState<Hause | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const [createdId, setCreatedId] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setOriginal(null);
    setForm(EMPTY);
    setStatus(null);
    setCreatedId(null);
    setConfirmDelete(false);
    setTargetId(editParam ?? '');
    const id = Number(editParam);
    if (id > 0) {
      setBusy(true);
      getHauseById(id)
        .then((h) => {
          if (cancelled) return;
          setOriginal(h);
          setForm(toForm(h));
        })
        .catch((e: ApiError) => !cancelled && setStatus({ ok: false, text: e.status === 404 ? `Listing #${id} does not exist.` : e.message }))
        .finally(() => !cancelled && setBusy(false));
    } else {
      setBusy(false);
    }
    return () => {
      cancelled = true;
    };
  }, [editParam]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setCreatedId(null);
    const values = {
      title: form.title.trim(),
      price: Number(form.price),
      img: form.img.trim(),
      description: form.description.trim()
    };
    if (!values.title || !values.description || !values.img) {
      setStatus({ ok: false, text: 'Fields cannot be only spaces.' });
      return;
    }
    setBusy(true);
    try {
      if (/^https?:\/\//i.test(values.img) && values.img !== original?.img) {
        values.img = await importImageByUrl(values.img);
      }
      if (!editing) {
        const created = await createHause({ ...values, room: Number(form.room) });
        setCreatedId(created.id);
        setForm(EMPTY);
        setStatus({ ok: true, text: `Listing #${created.id} published.` });
      } else if (original) {
        const patch: UpdateHauseInput = Object.fromEntries(
          Object.entries(values).filter(([key, value]) => original[key as keyof Hause] !== value)
        );
        if (!Object.keys(patch).length) {
          setStatus({ ok: false, text: 'Change a field before saving.' });
          return;
        }
        const saved = await updateHause(original.id, patch);
        setOriginal(saved);
        setForm(toForm(saved));
        setCreatedId(saved.id);
        setStatus({ ok: true, text: 'Changes saved.' });
      }
    } catch (err) {
      setStatus({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!original) return;
    setBusy(true);
    setStatus(null);
    setCreatedId(null);
    try {
      const deletedId = original.id;
      await deleteHause(deletedId);
      setOriginal(null);
      setForm(EMPTY);
      setTargetId('');
      setConfirmDelete(false);
      setStatus({ ok: true, text: `Listing #${deletedId} deleted.` });
    } catch (err) {
      setStatus({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const bind = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [key]: e.target.value }),
    required: true,
    className: 'input-pill'
  });

  const tab = (active: boolean) =>
    `flex-1 sm:flex-none px-4 py-2.5 rounded-full text-sm font-semibold ${active ? 'bg-brand-primary text-white' : 'text-zinc-600'}`;

  return (
    <div className="page !max-w-4xl pt-6 sm:pt-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold">Landlord Property Portal</h1>
        <div className="flex bg-brand-surface p-1 rounded-full">
          <button type="button" aria-pressed={!editing} onClick={() => setParams({})} className={tab(!editing)}>New listing</button>
          <button type="button" aria-pressed={editing} onClick={() => setParams({ edit: '' })} className={tab(editing)}>Edit listing</button>
        </div>
      </div>

      {editing && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (Number(targetId) > 0) setParams({ edit: String(Number(targetId)) });
          }}
          className="mt-5 p-4 bg-brand-surface rounded-2xl flex flex-wrap items-center gap-3"
        >
          <label htmlFor="house-id" className="text-xs font-semibold text-zinc-700 w-full sm:w-auto">Listing ID</label>
          <input id="house-id" type="number" min={1} value={targetId} onChange={(e) => setTargetId(e.target.value)} className="input-pill !bg-white !w-28 !py-2" />
          <button type="submit" disabled={busy} className="btn-outline !py-1.5 !px-5 text-sm">Load</button>
        </form>
      )}

      <form onSubmit={submit} className="mt-5 space-y-4 border border-zinc-200 rounded-3xl p-4 sm:p-8">
        <Field label="Property title">
          <input maxLength={300} placeholder="Modern suite in West London" {...bind('title')} />
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Rent per month (£)">
            <input type="number" min={1} step={1} inputMode="numeric" {...bind('price')} />
          </Field>
          <Field label="Rooms" hint={editing ? 'The server does not allow changing rooms yet.' : undefined}>
            <input type="number" min={1} step={1} inputMode="numeric" disabled={editing} {...bind('room')} />
          </Field>
        </div>
        <Field label="Image link">
          <input type="text" maxLength={2000} placeholder="https://…" {...bind('img')} />
        </Field>
        {form.img && <HouseImage src={form.img} alt="Image preview" className="w-full sm:w-72 aspect-[4/3] rounded-2xl" />}
        <Field label="Description" hint={`${form.description.length}/1500`}>
          <textarea rows={5} maxLength={1500} {...bind('description')} />
        </Field>

        <Notice status={status}>
          {createdId && <Link to={`/checkout/${createdId}`} className="underline font-semibold">View listing</Link>}
        </Notice>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <button type="submit" disabled={busy || (editing && !original)} className="btn-primary w-full sm:w-auto">
            {busy ? 'Please wait…' : editing ? 'Save changes' : 'Publish listing'}
          </button>

          {editing && original && !confirmDelete && (
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmDelete(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium border-2 border-red-200 text-red-700 hover:bg-red-50 transition-colors disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
              Delete House
            </button>
          )}
        </div>

        {editing && original && confirmDelete && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm font-medium text-red-800">
              Delete listing #{original.id}? This action cannot be undone.
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmDelete(false)}
                className="px-4 py-2 rounded-full text-sm font-medium bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleDelete}
                className="px-4 py-2 rounded-full text-sm font-semibold bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
              >
                {busy ? 'Deleting…' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
