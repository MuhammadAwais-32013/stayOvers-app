"use client";

import React from 'react';
import { Snowflake, Facebook, Instagram, Twitter, Mail, Phone, MapPin } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

const Footer = () => {
  const handleLinkClick = (section) => {
    toast({
      title: "🚧 This feature isn't implemented yet—but don't worry! You can request it in your next prompt! 🚀"
    });
  };

  return (
    <footer className="bg-gradient-to-b from-slate-900 to-slate-950 text-white">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Snowflake className="h-8 w-8 text-emerald-400" />
              <span className="text-2xl font-bold">Stayovers</span>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed">
              Discover curated stays across Pakistan's most breathtaking destinations. From mountain retreats to waterfront escapes, find your perfect getaway.
            </p>
            <div className="flex space-x-4">
              <button
                onClick={() => handleLinkClick('facebook')}
                className="bg-slate-800 hover:bg-emerald-600 p-2 rounded-full transition-colors duration-300"
                aria-label="Visit our Facebook page"
              >
                <Facebook className="h-5 w-5" />
              </button>
              <button
                onClick={() => handleLinkClick('instagram')}
                className="bg-slate-800 hover:bg-emerald-600 p-2 rounded-full transition-colors duration-300"
                aria-label="Visit our Instagram page"
              >
                <Instagram className="h-5 w-5" />
              </button>
              <button
                onClick={() => handleLinkClick('twitter')}
                className="bg-slate-800 hover:bg-emerald-600 p-2 rounded-full transition-colors duration-300"
                aria-label="Visit our Twitter page"
              >
                <Twitter className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Quick Links */}
          <nav className="space-y-4">
            <span className="text-lg font-semibold text-emerald-400">Quick Links</span>
            <ul className="space-y-3">
              <li>
                <button onClick={() => handleLinkClick('about')} className="text-slate-300 hover:text-emerald-400 transition-colors text-sm">
                  About Us
                </button>
              </li>
              <li>
                <button onClick={() => handleLinkClick('blog')} className="text-slate-300 hover:text-emerald-400 transition-colors text-sm">
                  Blog
                </button>
              </li>
              <li>
                <button onClick={() => handleLinkClick('contact')} className="text-slate-300 hover:text-emerald-400 transition-colors text-sm">
                  Contact
                </button>
              </li>
              <li>
                <button onClick={() => handleLinkClick('careers')} className="text-slate-300 hover:text-emerald-400 transition-colors text-sm">
                  Careers
                </button>
              </li>
              <li>
                <button onClick={() => handleLinkClick('list-property')} className="text-slate-300 hover:text-emerald-400 transition-colors text-sm">
                  List Your Property
                </button>
              </li>
            </ul>
          </nav>

          {/* Legal */}
          <nav className="space-y-4">
            <span className="text-lg font-semibold text-emerald-400">Legal</span>
            <ul className="space-y-3">
              <li>
                <button onClick={() => handleLinkClick('terms')} className="text-slate-300 hover:text-emerald-400 transition-colors text-sm">
                  Terms of Service
                </button>
              </li>
              <li>
                <button onClick={() => handleLinkClick('privacy')} className="text-slate-300 hover:text-emerald-400 transition-colors text-sm">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => handleLinkClick('cancellation')} className="text-slate-300 hover:text-emerald-400 transition-colors text-sm">
                  Cancellation Policy
                </button>
              </li>
              <li>
                <button onClick={() => handleLinkClick('refund')} className="text-slate-300 hover:text-emerald-400 transition-colors text-sm">
                  Refund Policy
                </button>
              </li>
            </ul>
          </nav>

          {/* Contact */}
          <div className="space-y-4">
            <span className="text-lg font-semibold text-emerald-400">Get in Touch</span>
            <ul className="space-y-3">
              <li className="flex items-start space-x-3 text-slate-300 text-sm">
                <MapPin className="h-5 w-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>Islamabad, Pakistan</span>
              </li>
              <li className="flex items-center space-x-3 text-slate-300 text-sm">
                <Phone className="h-5 w-5 text-emerald-400 flex-shrink-0" />
                <span>+92 300 1234567</span>
              </li>
              <li className="flex items-center space-x-3 text-slate-300 text-sm">
                <Mail className="h-5 w-5 text-emerald-400 flex-shrink-0" />
                <span>hello@stayovers.pk</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-12 pt-8 text-center">
          <p className="text-slate-400 text-sm">
            © 2024 Stayovers. All rights reserved. Discover your perfect escape across Pakistan.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;