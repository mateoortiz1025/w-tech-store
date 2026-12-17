import { createTransaction, fetchProducts, payTransaction } from './api';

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

  it('createTransaction posts payload and returns transaction and delivery', async () => {
    const mockResponse = {
      transaction: { id: 'tx-1', status: 'PENDING' },
      delivery: { id: 'deliv-1', status: 'PENDING' },
    };

    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockResponse,
    } as Response);

    const result = await createTransaction({
      productId: 'prod-1',
      quantity: 1,
      customer: {
        fullName: 'Mateo Ortiz',
        email: 'mateo@example.com',
        phone: '3001234567',
      },
      delivery: {
        address: 'Calle 100 # 15-20',
        city: 'Bogotá',
        department: 'Cundinamarca',
        postalCode: '',
      },
    });

    expect(result).toEqual(mockResponse);
  });

  it('createTransaction throws backend error message on failure', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'Insufficient stock available' }),
    } as Response);

    await expect(
      createTransaction({
        productId: 'prod-1',
        quantity: 99,
        customer: {
          fullName: 'Mateo Ortiz',
          email: 'mateo@example.com',
          phone: '3001234567',
        },
        delivery: {
          address: 'Calle 100 # 15-20',
          city: 'Bogotá',
          department: 'Cundinamarca',
        },
      }),
    ).rejects.toThrow('Insufficient stock available');
  });

  it('payTransaction posts card payload and returns updated outcome', async () => {
    const mockResponse = {
      transaction: { id: 'tx-1', status: 'APPROVED' },
      delivery: { id: 'deliv-1', status: 'ASSIGNED' },
      product: { id: 'prod-1', stock: 4 },
    };

    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockResponse,
    } as Response);

    const result = await payTransaction('tx-1', {
      card: {
        number: '4242424242424242',
        cvc: '123',
        expMonth: '12',
        expYear: '30',
        cardHolder: 'MATEO ORTIZ',
      },
      installments: 1,
    });

    expect(result).toEqual(mockResponse);
  });
});
