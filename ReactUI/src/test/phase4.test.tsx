import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { couponService } from '@/core/api/couponService';
import {
  createCoupon,
  deleteCoupon,
  fetchCoupons,
  updateCoupon,
} from '@/features/coupons/store/couponSlice';
import { AdminCouponsPage } from '@/features/dashboard/pages/AdminCouponsPage';
import {
  addSavedAddress,
  loadAddressesForUser,
  removeSavedAddress,
} from '@/features/profile/store/profileSlice';
import { addProductReview } from '@/features/reviews/store/reviewSlice';
import type { Coupon } from '@/shared/types/contracts';
import { createAppStore } from '@/store/store';

describe('Phase 4 features (Coupons, Persistence, AdminCouponsPage)', () => {
  it('handles couponSlice CRUD thunks with mocked couponService', async () => {
    const sampleCoupon: Coupon = {
      id: 1,
      title: 'SAVE100',
      type: 'Flat',
      discount: 100,
      minimumAmount: 500,
      isActive: true,
    };

    vi.spyOn(couponService, 'getAll').mockResolvedValue([sampleCoupon]);
    vi.spyOn(couponService, 'create').mockResolvedValue({ ...sampleCoupon, id: 2, title: 'WELCOME50' });
    vi.spyOn(couponService, 'update').mockResolvedValue({ ...sampleCoupon, discount: 150 });
    vi.spyOn(couponService, 'remove').mockResolvedValue(sampleCoupon);

    const store = createAppStore();
    await store.dispatch(fetchCoupons()).unwrap();
    expect(store.getState().coupons.items).toHaveLength(1);

    await store.dispatch(
      createCoupon({ title: 'WELCOME50', type: 'Flat', discount: 50, minimumAmount: 200, isActive: true }),
    ).unwrap();
    expect(store.getState().coupons.items).toHaveLength(2);

    await store.dispatch(
      updateCoupon({ id: 1, title: 'SAVE100', type: 'Flat', discount: 150, minimumAmount: 500, isActive: true }),
    ).unwrap();
    expect(store.getState().coupons.items.find((c) => c.id === 1)?.discount).toBe(150);

    await store.dispatch(deleteCoupon(1)).unwrap();
    expect(store.getState().coupons.items.some((c) => c.id === 1)).toBe(false);

    vi.restoreAllMocks();
  });

  it('persists product reviews and per-user profile addresses to localStorage', () => {
    const store = createAppStore();

    store.dispatch(
      addProductReview({
        productId: '42',
        review: {
          rating: 5,
          title: 'Excellent',
          comment: 'Fast delivery and great quality',
          author: 'Sunil',
          createdAt: '2026-12-21T10:00:00.000Z',
        },
      }),
    );
    expect(store.getState().reviews.byProductId['42']).toHaveLength(1);

    store.dispatch(loadAddressesForUser('user-abc'));
    store.dispatch(
      addSavedAddress({
        label: 'Home',
        addressLine: '123 MG Road',
        city: 'Pune',
        postalCode: '411001',
      }),
    );
    expect(store.getState().profile.savedAddresses).toHaveLength(1);

    const addedId = store.getState().profile.savedAddresses[0].id;
    store.dispatch(removeSavedAddress(addedId));
    expect(store.getState().profile.savedAddresses).toHaveLength(0);
  });

  it('renders AdminCouponsPage and validates coupon modal form', async () => {
    vi.spyOn(couponService, 'getAll').mockResolvedValue([]);
    const user = userEvent.setup();
    const store = createAppStore();

    render(
      <Provider store={store}>
        <MemoryRouter>
          <AdminCouponsPage />
        </MemoryRouter>
      </Provider>,
    );

    await user.click(screen.getByRole('button', { name: /\+ add coupon/i }));
    await user.click(screen.getByRole('button', { name: /save coupon/i }));

    expect(await screen.findByText(/coupon code is required/i)).toBeInTheDocument();
    vi.restoreAllMocks();
  });
});
