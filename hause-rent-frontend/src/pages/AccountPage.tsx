import React, { useEffect, useState } from 'react';
import { createUser, getUser, importImageByUrl, updateUser } from '../api/endpoints';
import { ApiError } from '../api/client';
import { Field, HouseImage, Notice, Status } from '../components/ui';
import { getSavedUserId, initialsAvatar, saveUserId } from '../session';
import { UpdateUserInput, User } from '../types/models';

const EMPTY = { full_name: '', phone: '', login: '', password: '', avatar: '' };

export const AccountPage: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [lookup, setLookup] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  const show = (u: User) => {
    setUser(u);
    saveUserId(u.id);
    setForm({ ...EMPTY, full_name: u.full_name, phone: u.phone, avatar: u.avatar.startsWith('data:') ? '' : u.avatar });
  };

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setStatus(null);
    try {
      await task();
    } catch (e) {
      setStatus({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const open = (id: number) =>
    run(async () => {
      try {
        show(await getUser(id));
      } catch (e) {
        if ((e as ApiError).status !== 404) throw e;
        if (getSavedUserId() === id) saveUserId(null);
        setStatus({ ok: false, text: `User #${id} does not exist.` });
      }
    });

  useEffect(() => {
    const saved = getSavedUserId();
    if (saved) open(saved);
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      let avatar = form.avatar.trim();
      if (/^https?:\/\//i.test(avatar) && avatar !== user?.avatar) {
        avatar = await importImageByUrl(avatar);
      }
      if (!user) {
        show(await createUser({ ...form, avatar: avatar || initialsAvatar(form.full_name) }));
        setStatus({ ok: true, text: 'Profile created.' });
        return;
      }
      const patch: UpdateUserInput = {};
      (['full_name', 'phone'] as const).forEach((key) => {
        if (form[key] !== user[key]) patch[key] = form[key];
      });
      // An empty avatar field means "use my initials".
      const usesInitials = user.avatar.startsWith('data:');
      if (avatar) {
        if (avatar !== user.avatar) patch.avatar = avatar;
      } else if (!usesInitials || patch.full_name) {
        patch.avatar = initialsAvatar(form.full_name);
      }
      if (!Object.keys(patch).length) {
        setStatus({ ok: false, text: 'Change a field before saving.' });
        return;
      }
      show(await updateUser(user.id, patch));
      setStatus({ ok: true, text: 'Changes saved.' });
    });
  };

  const close = () => {
    saveUserId(null);
    setUser(null);
    setForm(EMPTY);
    setStatus(null);
  };

  const bind = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value }),
    className: 'input-pill'
  });

  return (
    <div className="page !max-w-3xl pt-6 sm:pt-10">
      <h1 className="text-2xl sm:text-3xl font-bold">{user ? 'Your profile' : 'Create a profile'}</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (Number(lookup) > 0) open(Number(lookup));
        }}
        className="mt-5 p-4 bg-brand-surface rounded-2xl flex flex-wrap items-center gap-3"
      >
        <label htmlFor="user-id" className="text-xs font-semibold text-zinc-700 w-full sm:w-auto">Open a profile by ID</label>
        <input id="user-id" type="number" min={1} value={lookup} onChange={(e) => setLookup(e.target.value)} className="input-pill !bg-white !w-28 !py-2" />
        <button type="submit" disabled={busy} className="btn-outline !py-1.5 !px-5 text-sm">Open</button>
      </form>

      <form onSubmit={submit} className="mt-5 border border-zinc-200 rounded-3xl p-4 sm:p-8 space-y-4">
        {user && (
          <div className="flex items-center gap-4">
            <HouseImage src={user.avatar} alt={user.full_name} className="w-16 h-16 rounded-full shrink-0" />
            <div className="min-w-0">
              <p className="font-bold break-words">{user.full_name}</p>
              <p className="text-sm text-zinc-500">ID {user.id}, role: {user.role}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Full name"><input required maxLength={255} autoComplete="name" {...bind('full_name')} /></Field>
          <Field label="Phone number"><input required type="tel" maxLength={20} autoComplete="tel" {...bind('phone')} /></Field>
          {!user && (
            <>
              <Field label="Login"><input required maxLength={96} autoComplete="username" {...bind('login')} /></Field>
              <Field label="Password"><input required type="password" minLength={6} maxLength={72} autoComplete="new-password" {...bind('password')} /></Field>
            </>
          )}
        </div>
        <Field label="Avatar image link" hint="Optional. Your initials are used if empty.">
          <input {...bind('avatar')} />
        </Field>

        <Notice status={status} />

        <div className="flex flex-col sm:flex-row gap-3">
          <button type="submit" disabled={busy} className="btn-primary">
            {busy ? 'Please wait…' : user ? 'Save changes' : 'Create profile'}
          </button>
          {user && <button type="button" onClick={close} className="btn-outline">Close profile</button>}
        </div>
      </form>
    </div>
  );
};
