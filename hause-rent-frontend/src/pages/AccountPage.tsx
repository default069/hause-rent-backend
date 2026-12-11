import React, { useState } from 'react';
import { UserPlus, UserCheck, Search, CheckCircle2, AlertCircle } from 'lucide-react';
import { getUserById, createUser, updateUser } from '../api/endpoints';
import { User } from '../types/models';

export const AccountPage: React.FC = () => {
  const [userId, setUserId] = useState('1');
  const [user, setUser] = useState<User>({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    role: 'guest'
  });
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleGetUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId.trim()) return;
    setLoading(true);
    setFeedback(null);
    try {
      const data = await getUserById(userId.trim());
      setUser({
        first_name: data.first_name || '',
        last_name: data.last_name || '',
        email: data.email || '',
        phone: data.phone || '',
        role: data.role || 'guest'
      });
      setFeedback({ ok: true, text: `Fetched User #${userId} via GET /user/${userId}` });
    } catch (err: any) {
      setFeedback({ ok: false, text: `GET /user/${userId} failed: ${err.message}` });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const created = await createUser(user);
      if (created.id) setUserId(String(created.id));
      setFeedback({ ok: true, text: `User created via POST /user-create (ID: ${created.id ?? 'OK'})` });
    } catch (err: any) {
      setFeedback({ ok: false, text: `POST /user-create failed: ${err.message}` });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUser = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      await updateUser(userId, user);
      setFeedback({ ok: true, text: `User #${userId} updated via PUT /user-update/${userId}` });
    } catch (err: any) {
      setFeedback({ ok: false, text: `PUT /user-update/${userId} failed: ${err.message}` });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
      <span className="inline-block bg-[#E2F1E8] text-[#064749] text-xs font-semibold px-3 py-1 rounded-full">
        User API Integration
      </span>
      <h1 className="mt-2 text-3xl font-bold text-zinc-900">User Account &amp; Profile</h1>
      <p className="text-sm text-zinc-500 mt-1">
        Connected to <code className="text-[#064749]">GET /user/:id</code>,{' '}
        <code className="text-[#064749]">POST /user-create</code>, and{' '}
        <code className="text-[#064749]">PUT /user-update/:id</code>
      </p>

      <form onSubmit={handleGetUser} className="mt-6 p-4 bg-[#F4F4F4] rounded-2xl flex flex-wrap items-center gap-3">
        <span className="text-xs font-semibold text-zinc-700">Lookup User ID:</span>
        <input
          type="text"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          className="w-24 bg-white rounded-xl px-3 py-2 text-sm font-semibold outline-none"
          placeholder="1"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-1.5 bg-[#064749] text-white text-xs font-semibold px-4 py-2 rounded-full hover:bg-[#043638]"
        >
          <Search className="w-3.5 h-3.5" /> GET /user/{userId || ':id'}
        </button>
      </form>

      <div className="mt-6 bg-white border border-zinc-200 rounded-3xl p-6 sm:p-8 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="First name"
            value={user.first_name}
            onChange={(e) => setUser({ ...user, first_name: e.target.value })}
            className="input-pill"
          />
          <input
            type="text"
            placeholder="Last name"
            value={user.last_name}
            onChange={(e) => setUser({ ...user, last_name: e.target.value })}
            className="input-pill"
          />
        </div>

        <input
          type="email"
          placeholder="Email address"
          value={user.email}
          onChange={(e) => setUser({ ...user, email: e.target.value })}
          className="input-pill"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="tel"
            placeholder="Phone number"
            value={user.phone}
            onChange={(e) => setUser({ ...user, phone: e.target.value })}
            className="input-pill"
          />
          <input
            type="password"
            placeholder="Password (for user-create)"
            value={user.password || ''}
            onChange={(e) => setUser({ ...user, password: e.target.value })}
            className="input-pill"
          />
        </div>

        <select
          value={user.role}
          onChange={(e) => setUser({ ...user, role: e.target.value as 'guest' | 'landlord' })}
          className="input-pill"
        >
          <option value="guest">Role: Guest / Tenant</option>
          <option value="landlord">Role: Landlord / Owner</option>
        </select>

        {feedback && (
          <div
            className={`p-4 rounded-2xl text-sm font-medium flex items-center gap-2 ${
              feedback.ok ? 'bg-[#E2F1E8] text-[#064749]' : 'bg-red-50 text-red-700'
            }`}
          >
            {feedback.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="pt-2 flex flex-wrap gap-3">
          <button type="button" onClick={handleCreateUser} disabled={loading} className="btn-primary">
            <UserPlus className="w-4 h-4" />
            <span>Create (POST /user-create)</span>
          </button>
          <button
            type="button"
            onClick={handleUpdateUser}
            disabled={loading}
            className="inline-flex items-center gap-2 border-2 border-[#064749] text-[#064749] hover:bg-[#E2F1E8] font-medium rounded-full px-6 py-3 transition-colors"
          >
            <UserCheck className="w-4 h-4" />
            <span>Update (PUT /user-update/{userId || ':id'})</span>
          </button>
        </div>
      </div>
    </div>
  );
};
