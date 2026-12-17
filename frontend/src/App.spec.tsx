import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import App from './App';
import * as api from './services/api';
import { store } from './store/store';

describe('App', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders store header and loads product catalog', async () => {
    jest.spyOn(api, 'fetchProducts').mockResolvedValue([
      {
        id: 'prod-1',
        name: 'Teclado Mecánico',
        description: 'Teclado 75%',
        price: 389000,
        stock: 5,
        imageUrl: '/images/products/keyboard.svg',
        createdAt: '2026-12-16T00:00:00.000Z',
      },
    ]);

    render(
      <Provider store={store}>
        <App />
      </Provider>,
    );

    expect(screen.getByText('W Tech Store')).toBeInTheDocument();
    expect(await screen.findByText('Teclado Mecánico')).toBeInTheDocument();
  });
});
