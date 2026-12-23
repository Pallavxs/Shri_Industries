import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Mail, Phone, MapPin, Facebook, Instagram, Linkedin, Youtube } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';

export default function Footer() {
  const content = useSelector((state) => state.content.data);
  const contact = content?.contact || {};
  const social = content?.socialLinks || {};

  const socialItems = [
    { href: social.facebook, icon: Facebook, label: 'Facebook' },
    { href: social.instagram, icon: Instagram, label: 'Instagram' },
    { href: social.linkedin, icon: Linkedin, label: 'LinkedIn' },
    { href: social.youtube, icon: Youtube, label: 'YouTube' },
  ].filter((item) => item.href);

  return (
    <footer className="relative overflow-hidden bg-gradient-to-b from-[#0755A0] to-[#082C59] text-slate-200">
      {/* Subtle Orange-Yellow Top Accent Strip */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#D71920] via-[#FF7900] to-[#FFCC00]" />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {/* Top Brand & Social Row */}
        <div className="mb-10 flex flex-col items-start justify-between gap-4 border-b border-white/15 pb-8 sm:flex-row sm:items-center">
          <div>
            <BrandLogo light />
            <p className="mt-2 max-w-md text-sm text-slate-200/85">
              Delivering innovative detergent and cleaning solutions for a brighter, cleaner, and
              fresher home.
            </p>
          </div>
          {socialItems.length > 0 && (
            <div className="flex items-center gap-3">
              {socialItems.map(({ href, icon: Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-[#FF7900]"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          )}
        </div>

        {/* 4-Column Footer Grid */}
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Company */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#FFCC00]">Company</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="transition-colors hover:text-[#FFCC00]">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/about#manufacturing" className="transition-colors hover:text-[#FFCC00]">
                  Manufacturing
                </Link>
              </li>
              <li>
                <Link to="/distributor" className="transition-colors hover:text-[#FFCC00]">
                  Become a Distributor
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition-colors hover:text-[#FFCC00]">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Products */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#FFCC00]">Products</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/products" className="transition-colors hover:text-[#FFCC00]">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/#categories" className="transition-colors hover:text-[#FFCC00]">
                  Product Categories
                </Link>
              </li>
              <li>
                <Link to="/products?featured=true" className="transition-colors hover:text-[#FFCC00]">
                  Featured Products
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#FFCC00]">
              Customer Support
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/login" className="transition-colors hover:text-[#FFCC00]">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition-colors hover:text-[#FFCC00]">
                  Register
                </Link>
              </li>
              <li>
                <Link to="/profile" className="transition-colors hover:text-[#FFCC00]">
                  My Profile
                </Link>
              </li>
              <li>
                <Link to="/#faq" className="transition-colors hover:text-[#FFCC00]">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#FFCC00]">Contact</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FFCC00]" />
                <span>{contact.address || 'Shri Industries Manufacturing Unit'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#FFCC00]" />
                <a href={`tel:${contact.phone || ''}`} className="hover:text-[#FFCC00]">
                  {contact.phone || '+91 98765 43210'}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#FFCC00]" />
                <a href={`mailto:${contact.email || ''}`} className="hover:text-[#FFCC00]">
                  {contact.email || 'info@shriindustries.com'}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-slate-300 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Shri Industries. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/privacy-policy" className="transition-colors hover:text-[#FFCC00]">
              Privacy Policy
            </Link>
            <Link to="/terms-and-conditions" className="transition-colors hover:text-[#FFCC00]">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
