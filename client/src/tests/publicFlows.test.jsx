import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';

import authReducer from '../redux/slices/authSlice';
import contentReducer from '../redux/slices/contentSlice';
import Home from '../pages/Home';
import Products from '../pages/Products';
import Contact from '../pages/Contact';
import Distributor from '../pages/Distributor';
import { productService } from '../services/productService';
import { enquiryService } from '../services/enquiryService';
import { testimonialService } from '../services/testimonialService';
import { faqService } from '../services/faqService';

function createStore() {
  return configureStore({
    reducer: { auth: authReducer, content: contentReducer },
    preloadedState: {
      auth: { user: null, initialized: true, loading: false, error: null },
      content: {
        data: {
          hero: {
            headline: 'Powerful Cleaning. Trusted Quality.',
            subtext: 'Delivering innovative cleaning solutions for a cleaner, brighter tomorrow.',
          },
          contact: {
            email: 'info@shriindustries.com',
            phone: '+91 98765 43210',
            address: 'Industrial Area, Phase II',
          },
        },
        loading: false,
        error: null,
      },
    },
  });
}

describe('Public Pages & Form Integration Tests', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders Home headline, CTAs, featured products, and submits newsletter', async () => {
    vi.spyOn(productService, 'getCategories').mockResolvedValueOnce({
      data: { categories: [] },
    });
    vi.spyOn(testimonialService, 'getPublicTestimonials').mockResolvedValueOnce({
      data: { testimonials: [] },
    });
    vi.spyOn(faqService, 'getPublicFaqs').mockResolvedValueOnce({
      data: { faqs: [] },
    });
    vi.spyOn(productService, 'getProducts').mockResolvedValueOnce({
      data: {
        products: [
          {
            _id: 'p1',
            name: 'Shri Active Clean Powder',
            slug: 'shri-active-clean-powder',
            shortDescription: 'Deep stain removal powder',
            category: { name: 'Detergent Powders' },
            sizes: ['1kg'],
            isFeatured: true,
          },
        ],
      },
    });
    const newsSpy = vi.spyOn(enquiryService, 'subscribeNewsletter').mockResolvedValueOnce({
      data: { message: 'Subscribed!' },
    });

    const user = userEvent.setup();
    render(
      <Provider store={createStore()}>
        <MemoryRouter>
          <Home />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText(/Powerful Cleaning\. Trusted Quality\./i)).toBeInTheDocument();
    expect(screen.getByText('Our Best-Selling Products')).toBeInTheDocument();
    expect(screen.getByText('What Our Customers Say')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /explore products/i })).toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: /become a distributor/i }).length
    ).toBeGreaterThanOrEqual(1);

    await waitFor(() => {
      expect(screen.getAllByText('Shri Active Clean Powder').length).toBeGreaterThanOrEqual(1);
    });

    await user.type(screen.getByPlaceholderText('Enter your email address'), 'user@test.com');
    await user.click(screen.getByRole('button', { name: /subscribe/i }));

    await waitFor(() => {
      expect(newsSpy).toHaveBeenCalledWith('user@test.com');
    });
  });

  it('loads Products page with categories and filters', async () => {
    vi.spyOn(productService, 'getCategories').mockResolvedValueOnce({
      data: { categories: [{ _id: 'c1', name: 'Liquid Detergents', slug: 'liquid-detergents' }] },
    });
    vi.spyOn(productService, 'getProducts').mockResolvedValue({
      data: {
        products: [
          {
            _id: 'p2',
            name: 'Shri Matic Pro Liquid',
            slug: 'shri-matic-pro-liquid',
            shortDescription: 'Low foam liquid',
            category: { name: 'Liquid Detergents' },
            sizes: ['1L'],
          },
        ],
        pagination: { total: 1, page: 1, pages: 1 },
      },
    });

    render(
      <Provider store={createStore()}>
        <MemoryRouter>
          <Products />
        </MemoryRouter>
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('Shri Matic Pro Liquid')).toBeInTheDocument();
    });
    expect(screen.getAllByRole('button', { name: 'Liquid Detergents' }).length).toBeGreaterThanOrEqual(1);
  });

  it('submits Contact and Distributor forms via enquiryService', async () => {
    const contactSpy = vi.spyOn(enquiryService, 'submitContact').mockResolvedValueOnce({
      data: { message: 'Contact saved!' },
    });
    const distSpy = vi.spyOn(enquiryService, 'submitDistributor').mockResolvedValueOnce({
      data: { message: 'Distributor saved!' },
    });

    const user = userEvent.setup();
    render(
      <Provider store={createStore()}>
        <MemoryRouter>
          <Contact />
          <Distributor />
        </MemoryRouter>
      </Provider>
    );

    await user.type(screen.getByPlaceholderText('Your full name'), 'Amit Shah');
    await user.type(screen.getByPlaceholderText('you@example.com'), 'amit@example.com');
    await user.type(screen.getAllByPlaceholderText('+91 98765 43210')[0], '9876543210');
    await user.type(screen.getByPlaceholderText('Product or bulk order enquiry'), 'Bulk quote');
    await user.type(screen.getByPlaceholderText('Tell us how we can help you...'), 'Need 100kg');
    await user.click(screen.getByRole('button', { name: /send message/i }));

    await waitFor(() => {
      expect(contactSpy).toHaveBeenCalledTimes(1);
    });

    await user.type(screen.getByPlaceholderText('Applicant full name'), 'Suresh');
    await user.type(screen.getByPlaceholderText('Enterprise or agency name'), 'Suresh Traders');
    await user.type(screen.getAllByPlaceholderText('+91 98765 43210')[1], '9123456789');
    await user.type(screen.getByPlaceholderText('business@example.com'), 'suresh@traders.com');
    await user.type(screen.getByPlaceholderText('City'), 'Pune');
    await user.type(screen.getByPlaceholderText('State'), 'Maharashtra');
    await user.selectOptions(screen.getByRole('combobox'), 'Regional Distributor');
    await user.click(screen.getByRole('button', { name: /submit application/i }));

    await waitFor(() => {
      expect(distSpy).toHaveBeenCalledTimes(1);
    });
  });
});
