import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';

import contentReducer from '../redux/slices/contentSlice';
import Dashboard from '../admin/Dashboard';
import UsersManagement from '../admin/UsersManagement';
import TestimonialsManagement from '../admin/TestimonialsManagement';
import FaqManagement from '../admin/FaqManagement';
import NewsletterManagement from '../admin/NewsletterManagement';

import { userService } from '../services/userService';
import { testimonialService } from '../services/testimonialService';
import { faqService } from '../services/faqService';
import { newsletterService } from '../services/newsletterService';
import { enquiryService } from '../services/enquiryService';

describe('Admin Management Pages Integration', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders UsersManagement stats, filters, and toggles user status with confirmation', async () => {
    vi.spyOn(userService, 'getUsers').mockResolvedValue({
      data: {
        users: [
          {
            _id: 'u1',
            name: 'Priya Sharma',
            email: 'priya@example.com',
            phone: '9876543210',
            role: 'customer',
            isActive: true,
            createdAt: new Date().toISOString(),
          },
        ],
        pagination: { total: 1, page: 1, pages: 1 },
      },
    });
    vi.spyOn(userService, 'getUserStats').mockResolvedValue({
      data: { stats: { total: 5, active: 4, inactive: 1, admins: 1, customers: 4 } },
    });
    const toggleSpy = vi.spyOn(userService, 'toggleUserStatus').mockResolvedValue({
      data: { message: 'User deactivated successfully.', user: { _id: 'u1', isActive: false } },
    });

    const user = userEvent.setup();
    render(<UsersManagement />);

    await waitFor(() => {
      expect(screen.getAllByText('Priya Sharma').length).toBeGreaterThanOrEqual(1);
    });
    expect(screen.getByText('Total Users')).toBeInTheDocument();

    const deactivateButtons = screen.getAllByRole('button', { name: /deactivate/i });
    await user.click(deactivateButtons[0]);

    expect(screen.getByText('Deactivate User Account?')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /confirm deactivate/i }));

    await waitFor(() => {
      expect(toggleSpy).toHaveBeenCalledWith('u1', false);
    });
  });

  it('renders TestimonialsManagement and creates a testimonial', async () => {
    vi.spyOn(testimonialService, 'getAdminTestimonials').mockResolvedValue({
      data: {
        testimonials: [],
        stats: { total: 0, published: 0, draft: 0, featured: 0 },
      },
    });
    const createSpy = vi.spyOn(testimonialService, 'createTestimonial').mockResolvedValue({
      data: { testimonial: { _id: 't1', name: 'Ramesh' } },
    });

    const user = userEvent.setup();
    render(<TestimonialsManagement />);

    await waitFor(() => {
      expect(screen.getByText('No testimonials found')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /add testimonial/i }));
    const textboxes = screen.getAllByRole('textbox');
    await user.type(textboxes[0], 'Ramesh');
    await user.type(textboxes[textboxes.length - 1], 'Great cleaning powder!');
    await user.click(screen.getByRole('button', { name: /save testimonial/i }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalled();
    });
  });

  it('renders FaqManagement and toggles FAQ publish status', async () => {
    vi.spyOn(faqService, 'getAdminFaqs').mockResolvedValue({
      data: {
        faqs: [
          {
            _id: 'f1',
            question: 'What sizes are available?',
            answer: '1kg and 2kg packs.',
            category: 'Products',
            displayOrder: 1,
            isPublished: true,
          },
        ],
        categories: ['Products'],
        stats: { total: 1, published: 1, draft: 0 },
      },
    });
    const toggleSpy = vi.spyOn(faqService, 'toggleStatus').mockResolvedValue({
      data: { faq: { _id: 'f1', isPublished: false } },
    });

    const user = userEvent.setup();
    render(<FaqManagement />);

    await waitFor(() => {
      expect(screen.getByText('What sizes are available?')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /toggle publish/i }));

    await waitFor(() => {
      expect(toggleSpy).toHaveBeenCalledWith('f1', false);
    });
  });

  it('renders NewsletterManagement stats, search, and status toggle', async () => {
    vi.spyOn(newsletterService, 'getSubscribers').mockResolvedValue({
      data: {
        subscribers: [
          {
            _id: 'n1',
            email: 'buyer@example.com',
            status: 'subscribed',
            source: 'website',
            subscribedAt: new Date().toISOString(),
          },
        ],
        pagination: { total: 1, page: 1, pages: 1 },
      },
    });
    const searchSpy = vi.spyOn(newsletterService, 'searchSubscribers').mockResolvedValue({
      data: { subscribers: [], pagination: { total: 0, page: 1, pages: 1 } },
    });
    vi.spyOn(newsletterService, 'getStats').mockResolvedValue({
      data: { stats: { total: 1, subscribed: 1, unsubscribed: 0, newThisMonth: 1 } },
    });
    const toggleContentSpy = vi.spyOn(enquiryService, 'updateSiteContent').mockResolvedValue({
      data: {
        content: {
          homepageConfig: { sectionVisibility: { newsletter: false } },
        },
      },
    });

    const store = configureStore({
      reducer: { content: contentReducer },
      preloadedState: {
        content: {
          data: { homepageConfig: { sectionVisibility: { newsletter: true } } },
          loading: false,
          error: null,
        },
      },
    });

    const user = userEvent.setup();
    render(
      <Provider store={store}>
        <NewsletterManagement />
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getAllByText('buyer@example.com').length).toBeGreaterThanOrEqual(1);
    });

    await user.click(screen.getByRole('button', { name: /disable newsletter/i }));
    await waitFor(() => {
      expect(toggleContentSpy).toHaveBeenCalledWith({
        homepageConfig: { sectionVisibility: { newsletter: false } },
      });
    });

    await user.type(screen.getByPlaceholderText(/search by email/i), 'buyer');

    await waitFor(() => {
      expect(searchSpy).toHaveBeenCalled();
    });
  });

  it('renders Admin Dashboard live stats, recent contact enquiry link, and refreshes data', async () => {
    const dashSpy = vi.spyOn(enquiryService, 'getDashboardStats').mockResolvedValue({
      data: {
        stats: {
          totalProducts: 3,
          totalUsers: 2,
          totalContacts: 1,
          totalDistributors: 0,
        },
        recentContacts: [
          {
            _id: 'c1',
            name: 'Pallav Shrivastava',
            subject: 'Product Bulk Order',
            status: 'New',
            createdAt: '2026-12-28T08:00:00.000Z',
          },
        ],
        recentDistributors: [],
      },
    });

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Pallav Shrivastava')).toBeInTheDocument();
    });

    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('1 (100%)')).toBeInTheDocument();
    expect(screen.getByText('No distributor applications yet.')).toBeInTheDocument();

    const enquiryLink = screen.getByRole('link', { name: /pallav shrivastava/i });
    expect(enquiryLink).toHaveAttribute('href', '/admin/enquiries/contact?id=c1');

    await user.click(screen.getByRole('button', { name: /refresh/i }));
    await waitFor(() => {
      expect(dashSpy).toHaveBeenCalledTimes(2);
    });
  });
});
