import type { CartItem } from '@/types/store.types';

const API_URL = import.meta.env.VITE_API_URL;
const BASE_URL = `${API_URL}/cart`;

async function cartRequest<T>(endpoint = '', options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('rsshop_token');

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`Cart API error: ${response.status}`);
  }

  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export function getCart(): Promise<CartItem[]> {
  return cartRequest<CartItem[]>();
}

export function addCartItem(productId: number, quantity = 1): Promise<CartItem[]> {
  return cartRequest<CartItem[]>('', {
    method: 'POST',
    body: JSON.stringify({ productId, quantity }),
  });
}

export function updateCartItemQuantity(productId: number, quantity: number): Promise<CartItem[]> {
  return cartRequest<CartItem[]>(`/${productId}`, {
    method: 'PATCH',
    body: JSON.stringify({ quantity }),
  });
}

export function removeCartItem(productId: number): Promise<CartItem[]> {
  return cartRequest<CartItem[]>(`/${productId}`, {
    method: 'DELETE',
  });
}

export function clearUserCart(): Promise<void> {
  return cartRequest<void>('', {
    method: 'DELETE',
  });
}
