import { configureStore } from '@reduxjs/toolkit';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import * as api from '../../services/api';
import checkoutReducer from '../../store/checkoutSlice';
import { type Product } from '../../types/checkout.types';
import { ProductCatalog } from './ProductCatalog';

describe('ProductCatalog', () => {
  const sampleProducts: Product[] = [
    {
      id: 'prod-1',
      name: 'Teclado Mecánico',
      description: 'Teclado 75%',
      price: 389000,
      stock: 5,
      imageUrl: '/images/products/keyboard.svg',
      createdAt: '2026-12-16T00:00:00.000Z',
    },
  ];

  afterEach(() => {
    jest.restoreAllMocks();
  });

  function renderWithStore() {
    const testStore = configureStore({
      reducer: { checkout: checkoutReducer },
    });
    return {
      testStore,
      ...render(
        <Provider store={testStore}>
          <ProductCatalog />
        </Provider>,
      ),
    };
  }

  it('loads and displays products from API', async () => {
    jest.spyOn(api, 'fetchProducts').mockResolvedValue(sampleProducts);

    renderWithStore();

    expect(await screen.findByText('Teclado Mecánico')).toBeInTheDocument();
  });

  it('shows error banner and retries when API fails', async () => {
    const spy = jest
      .spyOn(api, 'fetchProducts')
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce(sampleProducts);

    renderWithStore();

    expect(await screen.findByText('Network error')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reintentar/i }));

    await waitFor(() => {
      expect(screen.getByText('Teclado Mecánico')).toBeInTheDocument();
    });
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('sorts products by price and filters out-of-stock items', async () => {
    const multiProducts: Product[] = [
      ...sampleProducts,
      {
        id: 'prod-2',
        name: 'Hub USB-C',
        description: 'Hub 7 en 1',
        price: 185000,
        stock: 0,
        imageUrl: '/images/products/usb-hub.svg',
        createdAt: '2026-12-16T00:00:00.000Z',
      },
      {
        id: 'prod-3',
        name: 'Audífonos Studio',
        description: 'ANC',
        price: 1290000,
        stock: 10,
        imageUrl: '/images/products/headphones.svg',
        createdAt: '2026-12-16T00:00:00.000Z',
      },
    ];
    jest.spyOn(api, 'fetchProducts').mockResolvedValue(multiProducts);

    renderWithStore();

    expect(await screen.findByText('Teclado Mecánico')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Ordenar productos/i), {
      target: { value: 'price-desc' },
    });
    const headingsDesc = screen.getAllByRole('heading', { level: 2 });
    expect(headingsDesc.map((h) => h.textContent)).toEqual([
      'Audífonos Studio',
      'Teclado Mecánico',
      'Hub USB-C',
    ]);

    fireEvent.click(screen.getByRole('button', { name: /Solo disponibles/i }));
    expect(screen.queryByText('Hub USB-C')).not.toBeInTheDocument();
    expect(screen.getByText('2 productos')).toBeInTheDocument();
  });
});
