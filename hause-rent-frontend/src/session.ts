// The backend has no login endpoint yet. We only remember which profile was created or opened here.
const KEY = 'flex_user_id';

export const getSavedUserId = (): number | null => {
  try {
    return Number(localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
};

export const saveUserId = (id: number | null) => {
  try {
    if (id) localStorage.setItem(KEY, String(id));
    else localStorage.removeItem(KEY);
  } catch {
    /* storage blocked: the profile just won't be remembered */
  }
};

// The backend requires an avatar, so build a small initials image when none is given.
export const initialsAvatar = (name: string) => {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#064749"/><text x="32" y="41" font-family="sans-serif" font-size="24" text-anchor="middle" fill="#E2F1E8">${initials.replace(/[<>&]/g, '')}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};
