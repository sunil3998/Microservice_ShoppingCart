import { useCallback } from 'react';
import type { CouponRequest } from '@/shared/types/contracts';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  createCoupon,
  deleteCoupon,
  fetchCoupons,
  selectCoupons,
  selectCouponsLoading,
  updateCoupon,
} from '../store/couponSlice';

export function useCoupons() {
  const dispatch = useAppDispatch();
  const coupons = useAppSelector(selectCoupons);
  const isLoading = useAppSelector(selectCouponsLoading);

  const loadCoupons = useCallback(() => dispatch(fetchCoupons()), [dispatch]);

  const saveCoupon = useCallback(
    (coupon: CouponRequest) =>
      coupon.id
        ? dispatch(updateCoupon(coupon)).unwrap()
        : dispatch(createCoupon(coupon)).unwrap(),
    [dispatch],
  );

  const removeCoupon = useCallback(
    (id: number) => dispatch(deleteCoupon(id)).unwrap(),
    [dispatch],
  );

  return {
    coupons,
    isLoading,
    loadCoupons,
    saveCoupon,
    removeCoupon,
  };
}
