import type { Product } from './product.types';

export type CartItem = {
  product: Product;
  quantity: number;
};

export type User = {
  id?: number;
  username: string;
  email?: string;
  firstName?: string;
  token: string;
};

export type AppState = {
  cart: CartItem[];
  favorites: number[];
  user: User | null;
  activeCategory: string | null;
  searchQuery: string;
};
