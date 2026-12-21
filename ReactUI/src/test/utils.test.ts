import { describe, expect, it } from 'vitest';
import { calculateDiscountPercent, formatCurrency } from '@/core/utils/formatUtils';
import { extractUserFromToken, isTokenExpired } from '@/core/utils/jwtUtils';
import { normalizeApiResponse } from '@/shared/models/apiModels';

function createFakeJwt(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.signature`;
}

describe('Core utilities', () => {
  it('formats INR currency and discount percentage', () => {
    expect(formatCurrency(1299)).toContain('1,299');
    expect(calculateDiscountPercent(1000, 750)).toBe(25);
    expect(calculateDiscountPercent(0, 500)).toBe(0);
  });

  it('extracts user claims and checks expiration from JWT', () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const token = createFakeJwt({
      sub: 'user-123',
      email: 'alice@shopkart.test',
      name: 'Alice',
      role: 'ADMIN',
      exp: futureExp,
    });

    const user = extractUserFromToken(token);
    expect(user).toEqual({
      id: 'user-123',
      email: 'alice@shopkart.test',
      name: 'Alice',
      roles: ['ADMIN'],
      exp: futureExp,
    });
    expect(isTokenExpired(token)).toBe(false);

    const expiredToken = createFakeJwt({ sub: 'u1', exp: 1000 });
    expect(isTokenExpired(expiredToken)).toBe(true);
  });

  it('normalizes ResponseDto payloads from ASP.NET Core', () => {
    expect(
      normalizeApiResponse<number[]>({ IsSuccess: true, Result: [1, 2], Message: 'OK' }),
    ).toEqual({ isSuccess: true, result: [1, 2], message: 'OK' });

    expect(
      normalizeApiResponse<null>({ isSuccess: false, result: null, message: 'Bad request' }),
    ).toEqual({ isSuccess: false, result: null, message: 'Bad request' });
  });
});
