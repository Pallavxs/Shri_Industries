import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';

import contentReducer from '../redux/slices/contentSlice';
import About from '../pages/About';
import ContentManagement from '../admin/ContentManagement';
import { enquiryService } from '../services/enquiryService';

function createContentStore(contentData) {
  return configureStore({
    reducer: {
      content: contentReducer,
    },
    preloadedState: {
      content: {
        data: contentData,
        loading: false,
        error: null,
      },
    },
  });
}

describe('About Us CMS & Public Page Integration', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders public About Us page dynamically from aboutPage CMS content', () => {
    const store = createContentStore({
      company: {
        introduction: 'Legacy intro',
      },
      aboutPage: {
        hero: {
          badge: 'CERTIFIED EXCELLENCE',
          heading: 'Custom Dynamic Hero Heading',
          description: 'Dynamic hero description from MongoDB CMS.',
          imageUrl: '/images/manufacturing-facility.jpg',
          primaryCtaText: 'Explore Story',
          primaryCtaUrl: '#company-story',
          secondaryCtaText: 'View Setup',
          secondaryCtaUrl: '#manufacturing-commitment',
        },
        story: {
          label: 'OUR HERITAGE',
          heading: 'Built For Cleanliness',
          description: 'Multi-decade formulation expertise.',
          imageUrl: '/images/packaging-line.jpg',
          videoUrl: '',
        },
        statistics: [
          { number: '20', suffix: '+', label: 'Years Manufacturing', description: 'Consistent operations' },
        ],
        vision: {
          heading: 'Vision 2030',
          description: 'Leading national FMCG detergent partner.',
          icon: 'Target',
        },
        mission: {
          heading: 'Mission Clean',
          description: 'Affordable quality for every household.',
          icon: 'Eye',
        },
        manufacturing: {
          badge: 'PLANT OPS',
          heading: 'Precision Plant Operations',
          description: 'Automated mixing and batch QA.',
          imageUrl: '/images/quality-inspection.jpg',
          features: [
            { title: 'Automated Mixing', description: 'Uniform granulation.', icon: 'Factory' },
          ],
        },
        whyChoose: {
          heading: 'Why Retailers Trust Us',
          description: 'Reliable supply chain.',
          benefits: [
            { title: 'Direct Factory Margins', description: 'Competitive pricing.', icon: 'Award' },
          ],
        },
        distributorCta: {
          badge: 'B2B NETWORK',
          heading: 'Join Our Pan-India Network',
          description: 'Apply for regional distributorship.',
          imageUrl: '/images/fresh-towels.jpg',
          primaryText: 'Apply Today',
          primaryUrl: '/become-a-distributor',
          secondaryText: 'Call Sales',
          secondaryUrl: '/contact',
        },
      },
    });

    render(
      <Provider store={store}>
        <MemoryRouter>
          <About />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText('CERTIFIED EXCELLENCE')).toBeInTheDocument();
    expect(screen.getByText('Custom Dynamic Hero Heading')).toBeInTheDocument();
    expect(screen.getByText('Built For Cleanliness')).toBeInTheDocument();
    expect(screen.getByText('Years Manufacturing')).toBeInTheDocument();
    expect(screen.getByText('Vision 2030')).toBeInTheDocument();
    expect(screen.getByText('Mission Clean')).toBeInTheDocument();
    expect(screen.getByText('Precision Plant Operations')).toBeInTheDocument();
    expect(screen.getByText('Automated Mixing')).toBeInTheDocument();
    expect(screen.getByText('Why Retailers Trust Us')).toBeInTheDocument();
    expect(screen.getByText('Direct Factory Margins')).toBeInTheDocument();
    expect(screen.getByText('Join Our Pan-India Network')).toBeInTheDocument();
  });

  it('edits About Us tab in ContentManagement, uploads image, and saves aboutPage payload', async () => {
    const initialContent = {
      hero: { headline: 'Home Hero', subtext: 'Subtext' },
      company: { introduction: 'Intro', vision: 'Vision', mission: 'Mission', story: 'Story' },
      aboutPage: {
        hero: {
          badge: 'ABOUT SHRI INDUSTRIES',
          heading: 'Initial About Heading',
          description: 'Initial description',
          imageUrl: '',
          primaryCtaText: 'Our Journey',
          primaryCtaUrl: '#company-story',
          secondaryCtaText: 'Manufacturing Setup',
          secondaryCtaUrl: '#manufacturing-commitment',
        },
        story: { label: 'COMPANY OVERVIEW', heading: 'Our Story', description: 'Story desc', imageUrl: '', videoUrl: '' },
        statistics: [],
        vision: { heading: 'Our Vision', description: 'Vision desc', icon: 'Target' },
        mission: { heading: 'Our Mission', description: 'Mission desc', icon: 'Eye' },
        manufacturing: { badge: 'MANUFACTURING', heading: 'Manufacturing & Quality', description: 'Desc', imageUrl: '', features: [] },
        whyChoose: { heading: 'Why Choose Shri Industries?', description: '', benefits: [] },
        distributorCta: { badge: 'DISTRIBUTOR PROGRAM', heading: 'Grow Your Business', description: 'Desc', imageUrl: '', primaryText: 'Become a Distributor', primaryUrl: '/become-a-distributor', secondaryText: 'Contact Our Team', secondaryUrl: '/contact' },
      },
      contact: { email: 'test@example.com' },
      socialLinks: {},
      statistics: [],
      testimonials: [],
      homepageConfig: {},
    };

    vi.spyOn(enquiryService, 'getSiteContent').mockResolvedValue({
      data: { content: initialContent },
    });
    const uploadSpy = vi.spyOn(enquiryService, 'uploadContentImage').mockResolvedValue({
      data: {
        image: {
          url: 'https://res.cloudinary.com/demo/image/upload/v1/shri-industries/cms/hero.png',
          publicId: 'shri-industries/cms/hero',
        },
      },
    });
    const updateSpy = vi.spyOn(enquiryService, 'updateSiteContent').mockResolvedValue({
      data: { content: initialContent },
    });

    const store = createContentStore(initialContent);
    const user = userEvent.setup();

    render(
      <Provider store={store}>
        <MemoryRouter>
          <ContentManagement />
        </MemoryRouter>
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /about us/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /about us/i }));

    const headingInput = await screen.findByDisplayValue('Initial About Heading');
    await user.clear(headingInput);
    await user.type(headingInput, 'Updated About Heading');

    // Upload Hero Image
    const fileInput = document.querySelector('input[type="file"]');
    expect(fileInput).not.toBeNull();
    const fakeFile = new File(['pngbytes'], 'hero.png', { type: 'image/png' });
    fireEvent.change(fileInput, { target: { files: [fakeFile] } });

    await waitFor(() => {
      expect(uploadSpy).toHaveBeenCalledTimes(1);
    });

    // Save Changes globally
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledTimes(1);
    });

    const savedPayload = updateSpy.mock.calls[0][0];
    expect(savedPayload.aboutPage.hero.heading).toBe('Updated About Heading');
    expect(savedPayload.aboutPage.hero.imageUrl).toBe('https://res.cloudinary.com/demo/image/upload/v1/shri-industries/cms/hero.png');
  });
});
