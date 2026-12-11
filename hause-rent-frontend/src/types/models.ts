export interface User {
  id?: number | string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  password?: string;
  role?: 'guest' | 'landlord';
  employer?: string;
}

export interface Hause {
  id?: number | string;
  title: string;
  description: string;
  city: string;
  address: string;
  price_per_month: number;
  utilities_price: number;
  cleaning_fee: number;
  deposit: number;
  bedrooms: number;
  bathrooms: number;
  guests: number;
  floor: number;
  wifi: boolean;
  elevator: boolean;
  parking: boolean;
  available_from: string;
  image_url: string;
  owner_id?: number | string;
}

export interface BlogPost {
  id: number;
  title: string;
  excerpt: string;
  category: 'Destination guide' | 'Remote working' | 'Property investing' | 'Property insights';
  readTime: string;
  image: string;
  featured?: boolean;
}
