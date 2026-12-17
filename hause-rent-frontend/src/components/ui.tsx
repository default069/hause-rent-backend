import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, ImageOff } from 'lucide-react';
import { getImageUrl } from '../api/endpoints';

export type Status = { ok: boolean; text: string } | null;

export const Notice: React.FC<{ status: Status; children?: React.ReactNode }> = ({ status, children }) =>
  status ? (
    <div
      role={status.ok ? 'status' : 'alert'}
      className={`p-4 rounded-2xl text-sm font-medium flex items-start gap-2 ${
        status.ok ? 'bg-brand-mint text-brand-primary' : 'bg-red-50 text-red-700'
      }`}
    >
      {status.ok ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
      <div className="min-w-0 break-words">
        {status.text} {children}
      </div>
    </div>
  ) : null;

export const Field: React.FC<{ label: string; hint?: string; children: React.ReactNode }> = ({ label, hint, children }) => (
  <label className="block min-w-0">
    <span className="block text-xs font-semibold text-zinc-600 mb-1">{label}</span>
    {children}
    {hint && <span className="block text-xs text-zinc-500 mt-1">{hint}</span>}
  </label>
);

export const HouseImage: React.FC<{ src: string; alt: string; className?: string }> = ({ src, alt, className = '' }) => {
  const [broken, setBroken] = useState(false);
  const resolvedSrc = getImageUrl(src);
  useEffect(() => setBroken(false), [resolvedSrc]);

  return !resolvedSrc || broken ? (
    <div className={`flex items-center justify-center bg-zinc-200 text-zinc-500 ${className}`} role="img" aria-label={alt}>
      <ImageOff className="w-8 h-8" />
    </div>
  ) : (
    <img src={resolvedSrc} alt={alt} loading="lazy" onError={() => setBroken(true)} className={`object-cover ${className}`} />
  );
};
