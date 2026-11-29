import type { CartItem } from '@/types/store.types';

const BASE_URL = 'http://localhost:3000';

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

  return response.json() as Promise<T>;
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

export const cartApi = {
  getCart,
  addItem: addCartItem,
  updateQuantity: updateCartItemQuantity,
  removeItem: removeCartItem,
  clearCart: clearUserCart,
};
