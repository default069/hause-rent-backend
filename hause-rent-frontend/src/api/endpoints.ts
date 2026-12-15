import { apiClient, ApiError } from './client';
import { CreateHauseInput, CreateUserInput, Hause, UpdateHauseInput, UpdateUserInput, User } from '../types/models';

// GET /hause/:id  (the backend wraps the result in "date")
export const getHause = async (id: number): Promise<Hause> => {
  const { data } = await apiClient.get(`/hause/${id}`);
  return data.date ?? data.data;
};

// POST /hause-create
export const createHause = async (input: CreateHauseInput): Promise<Hause> => {
  const { data } = await apiClient.post('/hause-create', input);
  return data;
};

// POST /hause-update/:id
export const updateHause = async (id: number, patch: UpdateHauseInput): Promise<Hause> => {
  await apiClient.post(`/hause-update/${id}`, patch);
  return confirmSaved(await getHause(id), patch);
};

// GET /user/:id
export const getUser = async (id: number): Promise<User> => {
  const { data } = await apiClient.get(`/user/${id}`);
  return data.data;
};

// POST /image-import  (copies the photo into Garage and returns our own link)
export const importImage = async (url: string): Promise<string> => {
  const { data } = await apiClient.post('/image-import', { url }, { timeout: 30000 });
  return data.url;
};
// POST /user-create
export const createUser = async (input: CreateUserInput): Promise<User> => {
  const { data } = await apiClient.post('/user-create', input);
  return data;
};

// POST /user-update/:id
export const updateUser = async (id: number, patch: UpdateUserInput): Promise<User> => {
  await apiClient.post(`/user-update/${id}`, patch);
  return confirmSaved(await getUser(id), patch);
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
