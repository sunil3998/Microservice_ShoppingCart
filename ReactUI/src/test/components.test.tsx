import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { CartSummary, Input, ProductCard } from '@/components';
import type { Product } from '@/shared/types/contracts';

describe('Reusable UI components', () => {
  it('renders ProductCard and triggers cart & wishlist callbacks', async () => {
    const user = userEvent.setup();
    const onAddToCart = vi.fn<(product: Product) => void>();
    const onToggleWishlist = vi.fn<(product: Product) => void>();
    const product: Product = {
      id: 10,
      name: 'Wireless Noise-Cancelling Headphones',
      categoryName: 'Electronics',
      description: 'Studio sound quality',
      price: 2999,
      originalPrice: 4999,
      rating: 4.6,
    };

    render(
      <MemoryRouter>
        <ProductCard
          product={product}
          isWishlisted={false}
          onAddToCart={onAddToCart}
          onToggleWishlist={onToggleWishlist}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('Wireless Noise-Cancelling Headphones')).toBeInTheDocument();
    expect(screen.getByText('40% off')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /add to cart/i }));
    expect(onAddToCart).toHaveBeenCalledWith(product);

    await user.click(screen.getByRole('button', { name: /add to wishlist/i }));
    expect(onToggleWishlist).toHaveBeenCalledWith(product);
  });

  it('renders CartSummary totals and applied coupon', () => {
    render(
      <CartSummary itemCount={2} cartTotal={1800} discount={200} couponCode="SAVE200" />,
    );

    expect(screen.getByText(/Price \(2 items\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Discount \(SAVE200\)/i)).toBeInTheDocument();
    expect(screen.getByText('FREE')).toBeInTheDocument();
  });

  it('renders accessible Input label and validation error', () => {
    render(
      <Input
        name="email"
        label="Email Address"
        required
        error="Email is required."
      />,
    );

    const input = screen.getByLabelText(/Email Address/i);
    expect(input).toHaveClass('is-invalid');
    expect(screen.getByRole('alert')).toHaveTextContent('Email is required.');
  });
});
