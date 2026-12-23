import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

import authReducer from '../redux/slices/authSlice';
import contentReducer from '../redux/slices/contentSlice';
import ProtectedRoute from '../routes/ProtectedRoute';
import Login from '../pages/Login';
import { authService } from '../services/authService';

function createTestStore(preloadedAuth = { user: null, initialized: true, loading: false, error: null }) {
  return configureStore({
    reducer: { auth: authReducer, content: contentReducer },
    preloadedState: {
      auth: preloadedAuth,
      content: { data: null, loading: false, error: null },
    },
  });
}

describe('Frontend Auth & ProtectedRoute Workflows', () => {
  it('redirects unauthenticated users from /profile to /login', () => {
    const store = createTestStore();
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/profile']}>
          <Routes>
            <Route path="/login" element={<div>Login Page</div>} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <div>Private Profile</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText('Login Page')).toBeInTheDocument();
    expect(screen.queryByText('Private Profile')).not.toBeInTheDocument();
  });

  it('blocks customer users from admin-only routes', () => {
    const store = createTestStore({
      user: { id: '1', name: 'Customer', email: 'c@test.com', role: 'customer' },
      initialized: true,
      loading: false,
      error: null,
    });

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route path="/" element={<div>Public Home</div>} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute adminOnly>
                  <div>Admin Secret</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText('Public Home')).toBeInTheDocument();
    expect(screen.queryByText('Admin Secret')).not.toBeInTheDocument();
  });

  it('allows admin users into admin-only routes and handles Login submission', async () => {
    const spy = vi.spyOn(authService, 'login').mockResolvedValueOnce({
      data: { user: { id: '99', name: 'Shri Admin', email: 'admin@shriindustries.com', role: 'admin' } },
    });

    const store = createTestStore();
    const user = userEvent.setup();

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute adminOnly>
                  <div>Admin Dashboard Ready</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    await user.type(screen.getByPlaceholderText('you@example.com'), 'admin@shriindustries.com');
    await user.type(screen.getByPlaceholderText('Enter your password'), 'AdminPass@123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText('Admin Dashboard Ready')).toBeInTheDocument();
    });
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });
});
