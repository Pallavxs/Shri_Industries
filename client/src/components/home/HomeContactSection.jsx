import React from 'react';
import { useSelector } from 'react-redux';
import { MapPin, Phone, Mail, Clock, MessageCircle } from 'lucide-react';
import ContactForm from '../forms/ContactForm';

export default function HomeContactSection() {
  const contact = useSelector((state) => state.content.data?.contact) || {};

  const phoneHref = contact.phone ? `tel:${contact.phone.replace(/\s+/g, '')}` : '';
  const emailHref = contact.email ? `mailto:${contact.email}` : '';
  const whatsappNumber = contact.whatsapp ? contact.whatsapp.replace(/[^\d]/g, '') : '';
  const whatsappHref = whatsappNumber ? `https://wa.me/${whatsappNumber}` : '';

  return (
    <section id="home-contact" className="border-t border-slate-200/80 bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-10 lg:grid-cols-12">
          {/* Left Column — Contact Information */}
          <div className="space-y-6 lg:col-span-5">
            <div>
              <span className="inline-block rounded-lg bg-[#E6F4FC] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#087FC1]">
                CONTACT US
              </span>
              <h2 className="mt-3 font-heading text-2xl font-extrabold tracking-tight text-[#103765] sm:text-3xl">
                Let&apos;s Talk About Your Requirements
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#64748B] sm:text-base">
                Connect with our team for product specifications, bulk trade pricing, or regional
                distribution enquiries.
              </p>
            </div>

            <div className="space-y-3.5">
              {contact.address && (
                <div className="flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-[#F5F8FC] p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F4FC] text-[#087FC1]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-[#64748B]">
                      Address
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#103765]">
                      {contact.address}
                    </p>
                  </div>
                </div>
              )}

              {contact.phone && (
                <a
                  href={phoneHref}
                  className="flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-[#F5F8FC] p-4 transition-colors hover:border-[#087FC1]/40 hover:bg-white"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F4FC] text-[#087FC1]">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-[#64748B]">
                      Phone
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#103765]">{contact.phone}</p>
                  </div>
                </a>
              )}

              {contact.email && (
                <a
                  href={emailHref}
                  className="flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-[#F5F8FC] p-4 transition-colors hover:border-[#087FC1]/40 hover:bg-white"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F4FC] text-[#087FC1]">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-[#64748B]">
                      Email
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#103765]">{contact.email}</p>
                  </div>
                </a>
              )}

              {contact.businessHours && (
                <div className="flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-[#F5F8FC] p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F4FC] text-[#087FC1]">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-[#64748B]">
                      Business Hours
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#103765]">
                      {contact.businessHours}
                    </p>
                  </div>
                </div>
              )}

              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#43B76A] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#369b57]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp
                </a>
              )}
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F5F8FC] shadow-sm">
              <img
                src="/images/manufacturing-facility.jpg"
                alt="Shri Industries manufacturing facility"
                loading="lazy"
                decoding="async"
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
          </div>

          {/* Right Column — Contact Form */}
          <div className="rounded-2xl border border-slate-200/80 bg-[#F5F8FC] p-6 shadow-sm sm:p-8 lg:col-span-7">
            <h3 className="font-heading text-xl font-extrabold text-[#103765] sm:text-2xl">
              Send Us an Enquiry
            </h3>
            <p className="mb-6 mt-1 text-sm text-[#64748B]">
              Fill out the form below and our trade desk will respond promptly.
            </p>
            <div className="rounded-2xl border border-slate-200/70 bg-white p-5 sm:p-6">
              <ContactForm />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

