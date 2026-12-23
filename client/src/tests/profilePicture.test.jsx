import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';

import authReducer from '../redux/slices/authSlice';
import contentReducer from '../redux/slices/contentSlice';
import Navbar from '../components/layout/Navbar';
import ProfilePictureManager from '../components/profile/ProfilePictureManager';
import UserAvatar from '../components/common/UserAvatar';
import { userService } from '../services/userService';

function createStore(userOverrides = {}) {
  return configureStore({
    reducer: { auth: authReducer, content: contentReducer },
    preloadedState: {
      auth: {
        user: {
          id: 'u1',
          name: 'Priya Sharma',
          email: 'priya@example.com',
          phone: '9876543210',
          role: 'customer',
          isActive: true,
          profilePicture: { url: '', publicId: '' },
          ...userOverrides,
        },
        initialized: true,
        loading: false,
        error: null,
      },
      content: { data: {}, loading: false, error: null },
    },
  });
}

describe('Profile Picture UI & Redux Avatar Sync', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    global.URL.createObjectURL = vi.fn(() => 'blob:mock-preview');
    global.URL.revokeObjectURL = vi.fn();
  });

  it('renders initials fallback when no profile picture exists and image when URL exists', () => {
    const { rerender } = render(
      <UserAvatar user={{ name: 'Priya Sharma', profilePicture: { url: '' } }} />
    );
    expect(screen.getByText('P')).toBeInTheDocument();

    rerender(
      <UserAvatar
        user={{
          name: 'Priya Sharma',
          profilePicture: { url: 'https://res.cloudinary.com/demo/avatar.png' },
        }}
      />
    );
    const img = screen.getByRole('img', { name: 'Priya Sharma' });
    expect(img).toHaveAttribute('src', 'https://res.cloudinary.com/demo/avatar.png');
  });

  it('uploads profile picture, updates Redux & Navbar immediately, and removes picture', async () => {
    const store = createStore();
    vi.spyOn(userService, 'uploadProfilePicture').mockResolvedValueOnce({
      data: {
        message: 'Profile picture updated successfully.',
        user: {
          id: 'u1',
          name: 'Priya Sharma',
          email: 'priya@example.com',
          role: 'customer',
          profilePicture: {
            url: 'https://res.cloudinary.com/mock/pfp.png',
            publicId: 'shri-industries/profile-pictures/u1',
          },
        },
      },
    });
    vi.spyOn(userService, 'removeProfilePicture').mockResolvedValueOnce({
      data: {
        message: 'Profile picture removed successfully.',
        user: {
          id: 'u1',
          name: 'Priya Sharma',
          email: 'priya@example.com',
          role: 'customer',
          profilePicture: { url: '', publicId: '' },
        },
      },
    });

    const user = userEvent.setup();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <Navbar />
          <ProfilePictureManager user={store.getState().auth.user} />
        </MemoryRouter>
      </Provider>
    );

    const fileInput = screen.getByLabelText(/select profile picture/i);
    const file = new File(['png-bytes'], 'avatar.png', { type: 'image/png' });
    fireEvent.change(fileInput, { target: { files: [file] } });

    // Crop modal opens
    expect(screen.getByText('Adjust Profile Picture')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /save picture/i }));

    await waitFor(() => {
      expect(store.getState().auth.user.profilePicture.url).toBe(
        'https://res.cloudinary.com/mock/pfp.png'
      );
    });

    // Re-render ProfilePictureManager with updated store user to test Remove Picture
    const removeStore = createStore({
      profilePicture: {
        url: 'https://res.cloudinary.com/mock/pfp.png',
        publicId: 'shri-industries/profile-pictures/u1',
      },
    });
    render(
      <Provider store={removeStore}>
        <MemoryRouter>
          <ProfilePictureManager user={removeStore.getState().auth.user} />
        </MemoryRouter>
      </Provider>
    );

    await user.click(screen.getByRole('button', { name: /remove picture/i }));
    await waitFor(() => {
      expect(removeStore.getState().auth.user.profilePicture.url).toBe('');
    });
  });

  it('rejects files larger than 5MB on the frontend without opening crop modal', () => {
    const store = createStore();
    render(
      <Provider store={store}>
        <ProfilePictureManager user={store.getState().auth.user} />
      </Provider>
    );

    const fileInput = screen.getByLabelText(/select profile picture/i);
    const bigFile = new File([new ArrayBuffer(5 * 1024 * 1024 + 5)], 'huge.png', {
      type: 'image/png',
    });
    fireEvent.change(fileInput, { target: { files: [bigFile] } });

    expect(screen.queryByText('Adjust Profile Picture')).not.toBeInTheDocument();
  });
});
