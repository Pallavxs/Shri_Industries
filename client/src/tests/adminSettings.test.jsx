import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';

import authReducer from '../redux/slices/authSlice';
import contentReducer from '../redux/slices/contentSlice';
import AdminSettings from '../admin/AdminSettings';
import { authService } from '../services/authService';
import { userService } from '../services/userService';

function createAdminStore(overrides = {}) {
  return configureStore({
    reducer: { auth: authReducer, content: contentReducer },
    preloadedState: {
      auth: {
        user: {
          id: 'a1',
          name: 'Admin Shri',
          email: 'admin@shriindustries.com',
          phone: '9000000001',
          role: 'admin',
          isActive: true,
          profilePicture: { url: '', publicId: '' },
          notificationPreferences: { enquiryUpdates: true, businessUpdates: false },
          createdAt: new Date().toISOString(),
          ...overrides,
        },
        initialized: true,
        loading: false,
        error: null,
      },
      content: { data: {}, loading: false, error: null },
    },
  });
}

describe('AdminSettings Page', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    global.URL.createObjectURL = vi.fn(() => 'blob:admin-preview');
    global.URL.revokeObjectURL = vi.fn();
  });

  it('loads admin info, disables Save when unchanged, updates profile, and saves preferences', async () => {
    const store = createAdminStore();
    const updateSpy = vi.spyOn(userService, 'updateMyProfile').mockResolvedValueOnce({
      data: {
        message: 'Profile updated successfully.',
        user: {
          ...store.getState().auth.user,
          name: 'Admin Updated',
          phone: '9888888888',
        },
      },
    });
    const prefSpy = vi.spyOn(userService, 'updateMyPreferences').mockResolvedValueOnce({
      data: {
        message: 'Notification preferences saved.',
        user: {
          ...store.getState().auth.user,
          notificationPreferences: { enquiryUpdates: true, businessUpdates: true },
        },
      },
    });

    const user = userEvent.setup();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <AdminSettings />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText('Admin Shri')).toBeInTheDocument();
    expect(screen.getByText('HTTP-only JWT Cookie')).toBeInTheDocument();

    const saveBtn = screen.getByRole('button', { name: /save admin profile/i });
    expect(saveBtn).toBeDisabled();

    const nameInput = screen.getByLabelText(/full name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Admin Updated');
    expect(saveBtn).not.toBeDisabled();
    await user.click(saveBtn);

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith({
        name: 'Admin Updated',
        phone: '9000000001',
      });
    });

    await user.click(screen.getByRole('button', { name: /save preferences/i }));
    await waitFor(() => {
      expect(prefSpy).toHaveBeenCalled();
    });
  });

  it('uploads admin profile picture and validates/submits password change', async () => {
    const store = createAdminStore();
    vi.spyOn(userService, 'uploadProfilePicture').mockResolvedValueOnce({
      data: {
        message: 'Profile picture updated successfully.',
        user: {
          ...store.getState().auth.user,
          profilePicture: { url: 'https://res.cloudinary.com/mock/admin.png', publicId: 'adm-1' },
        },
      },
    });
    const pwdSpy = vi.spyOn(authService, 'changePassword').mockResolvedValueOnce({
      data: { message: 'Password updated.' },
    });

    const user = userEvent.setup();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <AdminSettings />
        </MemoryRouter>
      </Provider>
    );

    // Upload PFP
    const fileInput = screen.getByLabelText(/select profile picture/i);
    const file = new File(['png-bytes'], 'admin.png', { type: 'image/png' });
    fireEvent.change(fileInput, { target: { files: [file] } });
    await user.click(screen.getByRole('button', { name: /save picture/i }));

    await waitFor(() => {
      expect(store.getState().auth.user.profilePicture.url).toBe(
        'https://res.cloudinary.com/mock/admin.png'
      );
    });

    // Password mismatch validation
    await user.type(screen.getByLabelText('Current Password'), 'OldPassword@123');
    await user.type(screen.getByLabelText('New Password'), 'NewPassword@123');
    await user.type(screen.getByLabelText('Confirm New Password'), 'Different@123');
    await user.click(screen.getByRole('button', { name: /update password/i }));

    expect(
      screen.getByText('New password and confirm password do not match.')
    ).toBeInTheDocument();

    // Fix confirm password and submit
    const confirmInput = screen.getByLabelText('Confirm New Password');
    await user.clear(confirmInput);
    await user.type(confirmInput, 'NewPassword@123');
    await user.click(screen.getByRole('button', { name: /update password/i }));

    await waitFor(() => {
      expect(pwdSpy).toHaveBeenCalledWith({
        currentPassword: 'OldPassword@123',
        newPassword: 'NewPassword@123',
        confirmPassword: 'NewPassword@123',
      });
    });
  });
});
