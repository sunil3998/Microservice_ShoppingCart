import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ProtectedRoute } from '@/components';
import type { AuthState } from '@/shared/types/contracts';
import { createAppStore } from '@/store/store';

function renderWithAuth(
  authState: AuthState,
  initialEntry = '/protected',
  requiredRoles: readonly string[] = [],
) {
  const store = createAppStore({ auth: authState });
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/" element={<div>Home Public</div>} />
          <Route path="/login" element={<div>Login Screen</div>} />
          <Route element={<ProtectedRoute requiredRoles={requiredRoles} />}>
            <Route path="/protected" element={<div>Protected Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
}

describe('ProtectedRoute access control', () => {
  it('redirects unauthenticated users to login', () => {
    renderWithAuth({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      resetEmail: '',
      isOtpVerified: false,
    });

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
  });

  it('blocks non-admin users from admin-only routes', () => {
    renderWithAuth(
      {
        user: { id: 'u1', email: 'buyer@test.com', name: 'Buyer', roles: ['CUSTOMER'] },
        token: 'tok',
        isAuthenticated: true,
        isLoading: false,
        error: null,
        resetEmail: '',
        isOtpVerified: false,
      },
      '/protected',
      ['ADMIN'],
    );

    expect(screen.getByText('Home Public')).toBeInTheDocument();
  });

  it('allows authorized users into protected route', () => {
    renderWithAuth(
      {
        user: { id: 'u2', email: 'admin@test.com', name: 'Admin', roles: ['ADMIN'] },
        token: 'tok',
        isAuthenticated: true,
        isLoading: false,
        error: null,
        resetEmail: '',
        isOtpVerified: false,
      },
      '/protected',
      ['ADMIN'],
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });
});
