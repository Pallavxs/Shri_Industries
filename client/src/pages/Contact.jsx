import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Mail, Phone, MapPin, Clock, MessageSquare, ExternalLink, MessageCircle } from 'lucide-react';
import PageBanner from '../components/common/PageBanner';
import ContactForm from '../components/forms/ContactForm';
import { productService } from '../services/productService';
import usePageTitle from '../hooks/usePageTitle';

export default function Contact() {
  usePageTitle(
    'Contact Us',
    'Contact Shri Industries for product enquiries, wholesale supply, and manufacturing support.'
  );

  const [searchParams] = useSearchParams();
  const productParam = searchParams.get('product') || '';
  const subjectParam = searchParams.get('subject') || '';
  const [prefilledProduct, setPrefilledProduct] = useState('');
  const [prefilledSubject, setPrefilledSubject] = useState(subjectParam);

  useEffect(() => {
    setPrefilledSubject(subjectParam);
  }, [subjectParam]);

  useEffect(() => {
    if (!productParam) {
      setPrefilledProduct('');
      return;
    }
    let cancelled = false;
    productService
      .getProductBySlug(productParam)
      .then(({ data }) => {
        if (!cancelled && data?.product?.name) {
          setPrefilledProduct(data.product.name);
          if (!subjectParam) {
            setPrefilledSubject(`Product Enquiry: ${data.product.name}`);
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPrefilledProduct(productParam);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [productParam, subjectParam]);

  const content = useSelector((state) => state.content.data);
  const contactInfo = content?.contact || {};

  const phoneRaw = contactInfo.phone || '';
  const digitsOnly = phoneRaw.replace(/\D/g, '');
  const whatsappUrl =
    digitsOnly.length >= 10
      ? `https://wa.me/${digitsOnly.length === 10 ? `91${digitsOnly}` : digitsOnly}`
      : '';

  const addressText = contactInfo.address || 'Shri Industries Manufacturing Unit';
  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    addressText
  )}`;
  const isVerifiedEmbed =
    typeof contactInfo.mapEmbedUrl === 'string' &&
    contactInfo.mapEmbedUrl.includes('google.com/maps/embed');

  return (
    <div className="pb-20">
      <PageBanner
        breadcrumbs={[{ label: 'Contact Us' }]}
        badge="Get in Touch"
        title="Contact Shri Industries"
        subtitle="Have a question, product enquiry, or business requirement? Reach out to our team."
      />

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Contact Information Cards */}
          <div className="space-y-4">
            <div className="card-surface flex items-start gap-4 p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#D71920]">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-heading text-base font-extrabold text-[#082C59]">Our Address</h2>
                <p className="mt-1 text-sm text-[#64748B]">{addressText}</p>
                <a
                  href={mapsSearchUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#0755A0] hover:underline"
                >
                  Open in Google Maps
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            <div className="card-surface flex items-start gap-4 p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F2FCEB] text-[#72C832]">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-heading text-base font-extrabold text-[#082C59]">Call Us</h2>
                <a
                  href={`tel:${phoneRaw}`}
                  className="mt-1 block text-sm font-bold text-[#17243A] hover:text-[#D71920]"
                >
                  {phoneRaw || '+91 98765 43210'}
                </a>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  {contactInfo.businessHours || 'Mon - Sat: 9:00 AM - 6:00 PM'}
                </p>
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#F2FCEB] px-3 py-1 text-xs font-bold text-[#17243A] hover:bg-[#72C832] hover:text-white transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp Us
                  </a>
                )}
              </div>
            </div>

            <div className="card-surface flex items-start gap-4 p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF5EC] text-[#FF7900]">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-heading text-base font-extrabold text-[#082C59]">Email Us</h2>
                <a
                  href={`mailto:${contactInfo.email || 'info@shriindustries.com'}`}
                  className="mt-1 block text-sm font-bold text-[#17243A] hover:text-[#D71920]"
                >
                  {contactInfo.email || 'info@shriindustries.com'}
                </a>
                <p className="mt-0.5 text-xs text-[#64748B]">We typically respond within 24 hours.</p>
              </div>
            </div>

            <div className="card-surface flex items-start gap-4 p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0755A0]">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-heading text-base font-extrabold text-[#082C59]">
                  Business Hours
                </h2>
                <p className="mt-1 text-sm text-[#64748B]">
                  {contactInfo.businessHours || 'Mon - Sat: 9:00 AM - 6:00 PM'}
                </p>
              </div>
            </div>
          </div>

          {/* Contact Form Card */}
          <div className="card-surface p-6 sm:p-8 lg:col-span-2">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[#D71920]">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-heading text-2xl font-extrabold text-[#D71920]">
                  Send Us a Message
                </h2>
                <p className="text-xs text-[#64748B]">
                  Fill out the form below and our team will get back to you.
                </p>
              </div>
            </div>

            <ContactForm defaultSubject={prefilledSubject} defaultProduct={prefilledProduct} />
          </div>
        </div>

        {/* Location Section (Verified Embed or Direct Google Maps Link Card) */}
        <div className="mt-12 overflow-hidden rounded-3xl bg-[#0755A0] text-white shadow-card">
          {isVerifiedEmbed ? (
            <div className="grid lg:grid-cols-3">
              <div className="h-72 lg:col-span-2">
                <iframe
                  title="Shri Industries Location"
                  src={contactInfo.mapEmbedUrl}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <div className="flex flex-col justify-center p-8">
                <div className="flex items-center gap-2 text-[#FFCC00]">
                  <MapPin className="h-5 w-5" />
                  <span className="font-heading text-xl font-extrabold">Find Us</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-200">{addressText}</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-start justify-between gap-4 p-8 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2 text-[#FFCC00]">
                  <MapPin className="h-5 w-5" />
                  <span className="font-heading text-xl font-extrabold">Find Us</span>
                </div>
                <p className="mt-2 text-sm text-slate-200">{addressText}</p>
              </div>
              <a
                href={mapsSearchUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-gradient shrink-0"
              >
                View on Google Maps
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
