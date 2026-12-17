import { getApiBaseUrl } from '../config/env';
import { type Product } from '../types/checkout.types';

export async function fetchProducts(): Promise<Product[]> {
  const response = await fetch(`${getApiBaseUrl()}/products`);
  if (!response.ok) {
    throw new Error('No pudimos cargar los productos de la tienda.');
  }
  return (await response.json()) as Product[];
}
