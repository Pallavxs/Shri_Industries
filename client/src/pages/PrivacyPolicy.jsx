import React from 'react';
import { useSelector } from 'react-redux';
import PageBanner from '../components/common/PageBanner';
import usePageTitle from '../hooks/usePageTitle';

export default function PrivacyPolicy() {
  usePageTitle('Privacy Policy', 'Privacy Policy for Shri Industries website and customer enquiries.');
  const contact = useSelector((state) => state.content.data?.contact) || {};

  return (
    <div className="pb-20">
      <PageBanner
        breadcrumbs={[{ label: 'Privacy Policy' }]}
        title="Privacy Policy"
        subtitle="How Shri Industries collects, uses, and protects your enquiry and account information."
      />

      <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="card-surface space-y-6 p-6 sm:p-10 text-sm leading-relaxed text-[#64748B]">
          <section>
            <h2 className="font-heading text-lg font-extrabold text-[#082C59]">
              1. Information We Collect
            </h2>
            <p className="mt-2">
              When you register an account, subscribe to our newsletter, or submit a contact or
              distributor enquiry, we collect the details you provide such as your name, business
              name, email address, phone number, city, state, and message.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-extrabold text-[#082C59]">
              2. How We Use Information
            </h2>
            <p className="mt-2">
              We use your information strictly to respond to product or distributorship enquiries,
              manage your customer account, and share product updates if you have subscribed.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-extrabold text-[#082C59]">
              3. Data Security &amp; Cookies
            </h2>
            <p className="mt-2">
              Account passwords are encrypted using bcrypt hashing. Authenticated sessions use
              signed HTTP-only cookies to protect your account credentials.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-extrabold text-[#082C59]">
              4. Contact Us
            </h2>
            <p className="mt-2">
              For privacy-related questions, contact us at{' '}
              <a
                href={`mailto:${contact.email || 'info@shriindustries.com'}`}
                className="font-semibold text-[#0755A0] hover:underline"
              >
                {contact.email || 'info@shriindustries.com'}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
