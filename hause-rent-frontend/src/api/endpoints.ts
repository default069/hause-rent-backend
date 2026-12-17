import { apiClient, ApiError } from './client';
import { CreateHauseInput, CreateUserInput, Hause, UpdateHauseInput, UpdateUserInput, User } from '../types/models';

type RawHause = Hause & { descriptions?: string };

const normalizeHause = (raw: RawHause): Hause => ({
  ...raw,
  description: raw.description ?? raw.descriptions ?? ''
});

// GET /hauses
export const getHauses = async (): Promise<Hause[]> => {
  const { data } = await apiClient.get('/hauses');
  const list: RawHause[] = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
  return list.map(normalizeHause);
};

// GET /hause/{id}  (the backend wraps the result in "date")
export const getHauseById = async (id: string | number): Promise<Hause> => {
  const { data } = await apiClient.get(`/hause/${id}`);
  return normalizeHause(data.date ?? data.data ?? data);
};

export const getHause = getHauseById;

// POST /hause-create
export const createHause = async (input: CreateHauseInput): Promise<Hause> => {
  const { data } = await apiClient.post('/hause-create', input);
  return normalizeHause(data.date ?? data.data ?? data);
};

// POST /hause-create (multipart/form-data helper for local image uploads)
export const createHauseWithImages = async (formData: FormData): Promise<Hause> => {
  const { data } = await apiClient.post('/hause-create', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 30000
  });
  return normalizeHause(data.date ?? data.data ?? data);
};

// POST /hause-update/{id}
export const updateHause = async (id: string | number, patch: UpdateHauseInput): Promise<Hause> => {
  await apiClient.post(`/hause-update/${id}`, patch);
  return confirmSaved(await getHauseById(id), patch);
};

// DELETE /hause/{id}
export const deleteHause = async (id: string | number): Promise<void> => {
  await apiClient.delete(`/hause/${id}`);
};

// POST /image-import  (copies the photo into storage and returns its filename or path)
export const importImageByUrl = async (url: string): Promise<string> => {
  const { data } = await apiClient.post('/image-import', { url }, { timeout: 30000 });
  if (typeof data === 'string') return data;
  return data.url ?? data.name ?? data.filename ?? data.path ?? '';
};

export const importImage = importImageByUrl;

// GET /images/{name}
export const getImageUrl = (name: string): string => {
  const trimmed = name.trim();
  if (!trimmed) return '';
  if (/^(https?:|data:|blob:)/i.test(trimmed)) return trimmed;

  const baseURL = (apiClient.defaults.baseURL || import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/+$/, '');
  const imagesMarker = '/images/';
  const markerIdx = trimmed.indexOf(imagesMarker);
  const cleanName =
    markerIdx !== -1
      ? trimmed.slice(markerIdx + imagesMarker.length)
      : trimmed.replace(/^\/+/, '').replace(/^images\//, '');

  return `${baseURL}/images/${cleanName}`;
};

// GET /user/{id}
export const getUserById = async (id: string | number): Promise<User> => {
  const { data } = await apiClient.get(`/user/${id}`);
  return data.data ?? data;
};

export const getUser = getUserById;

// POST /user-create
export const createUser = async (input: CreateUserInput): Promise<User> => {
  const { data } = await apiClient.post('/user-create', input);
  return data;
};

// POST /user-update/{id}
export const updateUser = async (id: string | number, patch: UpdateUserInput): Promise<User> => {
  await apiClient.post(`/user-update/${id}`, patch);
  return confirmSaved(await getUserById(id), patch);
};

// The update handlers can answer 200 even when the database write failed,
// so read the record back and compare before telling the person it was saved.
function confirmSaved<T extends object>(fresh: T, patch: object): T {
  const lost = Object.entries(patch).filter(([key, value]) => fresh[key as keyof T] !== value);
  if (lost.length) {
    throw new ApiError(
      `The server replied "success", but these fields did not change: ${lost.map(([k]) => k).join(', ')}. Check the backend log.`
    );
  }
  return fresh;
}
