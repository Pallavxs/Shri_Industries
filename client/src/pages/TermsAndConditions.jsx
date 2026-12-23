import React from 'react';
import PageBanner from '../components/common/PageBanner';
import usePageTitle from '../hooks/usePageTitle';

export default function TermsAndConditions() {
  usePageTitle('Terms and Conditions', 'Terms and Conditions for Shri Industries website usage.');

  return (
    <div className="pb-20">
      <PageBanner
        breadcrumbs={[{ label: 'Terms and Conditions' }]}
        title="Terms and Conditions"
        subtitle="Terms governing the use of the Shri Industries website and enquiry services."
      />

      <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="card-surface space-y-6 p-6 sm:p-10 text-sm leading-relaxed text-[#64748B]">
          <section>
            <h2 className="font-heading text-lg font-extrabold text-[#082C59]">
              1. Use of Website
            </h2>
            <p className="mt-2">
              This website provides product information, company details, and enquiry channels for
              Shri Industries. All product specifications and packaging sizes are subject to trade
              confirmation.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-extrabold text-[#082C59]">
              2. Enquiries &amp; Distributorship Applications
            </h2>
            <p className="mt-2">
              Submitting a contact or distributor enquiry form does not constitute a binding
              commercial contract. Trade terms, pricing, and territory arrangements are finalized
              directly with Shri Industries.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-extrabold text-[#082C59]">
              3. Intellectual Property
            </h2>
            <p className="mt-2">
              The Shri Industries name, LimeLight branding, product imagery, and website content are
              the property of Shri Industries and may not be reproduced without permission.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
