import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';

import authReducer from '../redux/slices/authSlice';
import contentReducer from '../redux/slices/contentSlice';
import Profile from '../pages/Profile';
import { userService } from '../services/userService';

function createStore(role = 'customer') {
  return configureStore({
    reducer: { auth: authReducer, content: contentReducer },
    preloadedState: {
      auth: {
        user: {
          id: 'u1',
          name: role === 'admin' ? 'Admin User' : 'Priya Sharma',
          email: role === 'admin' ? 'admin@shriindustries.com' : 'priya@example.com',
          phone: '9876543210',
          role,
          isActive: true,
          businessName: 'Sharma Store',
          notificationPreferences: {
            enquiryUpdates: true,
            productAnnouncements: false,
            newsletter: false,
            businessUpdates: false,
          },
          createdAt: new Date().toISOString(),
        },
        initialized: true,
        loading: false,
        error: null,
      },
      content: {
        data: { contact: { phone: '+91 98765 43210', email: 'info@shriindustries.com' } },
        loading: false,
        error: null,
      },
    },
  });
}

describe('Profile Account Portal', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders customer sections, updates personal info, views enquiries, and saves preferences', async () => {
    vi.spyOn(userService, 'getMyActivity').mockResolvedValue({
      data: {
        activities: [
          {
            id: 'a1',
            title: 'Account Registered',
            description: 'Registered as customer account',
            date: new Date().toISOString(),
          },
        ],
      },
    });
    vi.spyOn(userService, 'getMyEnquiries').mockResolvedValue({
      data: {
        enquiries: [
          {
            _id: 'e1',
            referenceId: 'CNT-123456',
            type: 'Contact Enquiry',
            typeKey: 'contact',
            title: 'Product Enquiry: LimeLight',
            message: 'Need bulk rates',
            status: 'New',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
        pagination: { total: 1, page: 1, pages: 1 },
      },
    });
    const updateSpy = vi.spyOn(userService, 'updateMyProfile').mockResolvedValue({
      data: {
        message: 'Profile updated successfully.',
        user: {
          id: 'u1',
          name: 'Priya Updated',
          email: 'priya@example.com',
          phone: '9876543210',
          role: 'customer',
        },
      },
    });
    const prefSpy = vi.spyOn(userService, 'updateMyPreferences').mockResolvedValue({
      data: {
        message: 'Notification preferences saved.',
        user: { id: 'u1', notificationPreferences: { newsletter: true } },
      },
    });

    const user = userEvent.setup();
    render(
      <Provider store={createStore('customer')}>
        <MemoryRouter>
          <Profile />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText('Priya Sharma')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('Account Registered')).toBeInTheDocument();
    });

    // Personal Information tab
    await user.click(screen.getAllByRole('button', { name: /personal information/i })[0]);
    const nameInput = screen.getByDisplayValue('Priya Sharma');
    await user.clear(nameInput);
    await user.type(nameInput, 'Priya Updated');
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalled();
    });

    // My Enquiries tab
    await user.click(screen.getAllByRole('button', { name: /my enquiries/i })[0]);
    expect(screen.getByText('CNT-123456')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /view details/i }));
    expect(screen.getByText('Need bulk rates')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /close enquiry details/i }));

    // Notifications tab
    await user.click(screen.getAllByRole('button', { name: /notifications/i })[0]);
    await user.click(screen.getByRole('button', { name: /save preferences/i }));
    await waitFor(() => {
      expect(prefSpy).toHaveBeenCalled();
    });
  });

  it('renders role-specific Admin view with Admin Dashboard shortcut and hides customer-only tabs', async () => {
    vi.spyOn(userService, 'getMyActivity').mockResolvedValue({
      data: { activities: [] },
    });

    render(
      <Provider store={createStore('admin')}>
        <MemoryRouter>
          <Profile />
        </MemoryRouter>
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: /admin dashboard/i })[0]).toHaveAttribute(
        'href',
        '/admin'
      );
    });
    expect(screen.queryByRole('button', { name: /my enquiries/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /notifications/i })).not.toBeInTheDocument();
  });
});
