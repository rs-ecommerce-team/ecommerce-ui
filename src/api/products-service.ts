const BASE_URL = 'https://dummyjson.com';
import type { Category, ProductsResponse } from '@/types/product.types';

export async function getProducts(limit = 20, skip = 0): Promise<ProductsResponse> {
  const res = await fetch(`${BASE_URL}/products?limit=${limit}&skip=${skip}`);
  return res.json();
}

export async function searchProducts(query: string): Promise<ProductsResponse> {
  const res = await fetch(`${BASE_URL}/products/search?q=${encodeURIComponent(query)}`);
  return res.json();
}

export async function getProductsByCategory(slug: string): Promise<ProductsResponse> {
  const res = await fetch(`${BASE_URL}/products/category/${slug}`);
  return res.json();
}

export async function getCategories(): Promise<Category[]> {
  const res = await fetch(`${BASE_URL}/products/categories`);
  return res.json();
}
