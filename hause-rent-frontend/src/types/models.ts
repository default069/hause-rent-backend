// These shapes mirror internal/dto in the Go backend.

export interface Hause {
  id: number;
  title: string;
  price: number;
  img: string;
  room: number;
  description: string;
}

export type CreateHauseInput = Omit<Hause, 'id'>;

// The backend's update request has no "room" field.
export type UpdateHauseInput = Partial<Omit<CreateHauseInput, 'room'>>;

export interface User {
  id: number;
  full_name: string;
  phone: string;
  role: string;
  login: string;
  avatar: string;
}

export interface CreateUserInput {
  full_name: string;
  phone: string;
  login: string;
  password: string;
  avatar: string;
}

// "role" and "password" are left out on purpose, see README.
export type UpdateUserInput = Partial<Pick<User, 'full_name' | 'phone' | 'avatar'>>;

export interface BlogPost {
  id: number;
  title: string;
  excerpt: string;
  category: 'Destination guide' | 'Remote working' | 'Property investing' | 'Property insights';
  readTime: string;
  image: string;
  featured?: boolean;
}
