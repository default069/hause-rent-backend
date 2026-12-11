import { apiClient } from './client';
import { User, Hause } from '../types/models';

// 1. GET /user/:id
export const getUserById = async (id: string | number): Promise<User> => {
  const { data } = await apiClient.get(`/user/${id}`);
  return data.data ?? data.user ?? data;
};

// 2. POST /user-create
export const createUser = async (payload: User): Promise<User> => {
  const { data } = await apiClient.post('/user-create', payload);
  return data.data ?? data.user ?? data;
};

// 3. PUT /user-update/:id
export const updateUser = async (id: string | number, payload: Partial<User>): Promise<User> => {
  const { data } = await apiClient.put(`/user-update/${id}`, payload);
  return data.data ?? data.user ?? data;
};

// 4. POST /hause-create
export const createHause = async (payload: Hause): Promise<Hause> => {
  const { data } = await apiClient.post('/hause-create', payload);
  return data.data ?? data.hause ?? data;
};

// 5. PUT /hause-update/:id
export const updateHause = async (id: string | number, payload: Partial<Hause>): Promise<Hause> => {
  const { data } = await apiClient.put(`/hause-update/${id}`, payload);
  return data.data ?? data.hause ?? data;
};

// 6. GET /hause/:id
export const getHauseById = async (id: string | number): Promise<Hause> => {
  const { data } = await apiClient.get(`/hause/${id}`);
  return data.data ?? data.hause ?? data;
};
