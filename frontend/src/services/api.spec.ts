import { fetchProducts } from './api';

describe('api service', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('fetchProducts returns parsed products when response is ok', async () => {
    const mockProducts = [
      {
        id: 'prod-1',
        name: 'Teclado',
        description: 'Mecánico',
        price: 389000,
        stock: 5,
        imageUrl: '/images/products/keyboard.svg',
        createdAt: '2026-12-16T00:00:00.000Z',
      },
    ];

    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockProducts,
    } as Response);

    const result = await fetchProducts();
    expect(result).toEqual(mockProducts);
  });

  it('fetchProducts throws error when response is not ok', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: false,
    } as Response);

    await expect(fetchProducts()).rejects.toThrow(
      'No pudimos cargar los productos de la tienda.',
    );
  });
});
