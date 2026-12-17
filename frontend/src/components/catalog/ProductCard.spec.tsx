import { fireEvent, render, screen } from '@testing-library/react';
import { type Product } from '../../types/checkout.types';
import { ProductCard } from './ProductCard';

describe('ProductCard', () => {
  const sampleProduct: Product = {
    id: 'prod-1',
    name: 'Teclado Mecánico Inalámbrico Keychron K2 Pro',
    description: 'Teclado mecánico compacto 75%',
    price: 389000,
    stock: 3,
    imageUrl: '/images/products/keyboard.svg',
    createdAt: '2026-12-16T00:00:00.000Z',
  };

  it('renders product details, stock and allows adjusting quantity', () => {
    const onPayClick = jest.fn();
    render(<ProductCard product={sampleProduct} onPayClick={onPayClick} />);

    expect(screen.getByText(sampleProduct.name)).toBeInTheDocument();
    expect(screen.getByText('3 disponibles')).toBeInTheDocument();
    expect(screen.getByTestId('total-price-prod-1')).toHaveTextContent(
      '389.000',
    );

    const increaseBtn = screen.getByRole('button', {
      name: /Aumentar cantidad/i,
    });
    fireEvent.click(increaseBtn);
    expect(screen.getByTestId('quantity-prod-1')).toHaveTextContent('2');
    expect(screen.getByTestId('total-price-prod-1')).toHaveTextContent(
      '778.000',
    );
    expect(screen.getByText(/389\.000 c\/u/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Pay with credit card/i }));
    expect(onPayClick).toHaveBeenCalledWith(sampleProduct, 2);
  });

  it('disables payment button when product is out of stock', () => {
    const outOfStock = { ...sampleProduct, stock: 0 };
    render(<ProductCard product={outOfStock} onPayClick={jest.fn()} />);

    expect(screen.getByText('Agotado')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Pay with credit card/i }),
    ).toBeDisabled();
  });
});
