import React from 'react';
import { Lock, Mail, MapPin, Phone } from 'lucide-react';
import type { SiteSettings } from '../../types/school.ts';
import { SchoolCrest } from '../SchoolCrest.tsx';

interface SiteFooterProps {
  settings: SiteSettings;
  onNavigate: (route: string) => void;
  onOpenAdmin: () => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ settings, onNavigate, onOpenAdmin }) => {
  return (
    <footer className="bg-[#0E1F3D] text-slate-200 border-t-4 border-[#C89B3C]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Summary */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <SchoolCrest className="w-12 h-12 shrink-0" />
              <div>
                <h3 className="font-serif text-lg font-bold text-white leading-snug">
                  {settings.schoolName}
                </h3>
                <p className="text-xs text-[#E7C675]">{settings.locationLine}</p>
              </div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed max-w-md">
              {settings.aboutSummary}
            </p>
            <div className="text-xs text-slate-400 font-mono tabular-nums">
              {settings.affiliatedBoard} · Affiliation No: {settings.affiliationNo} · School Code: {settings.schoolCode}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-3 pb-2 border-b border-white/10">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm text-slate-300">
              {[
                { label: 'Home', route: 'home' },
                { label: 'About School', route: 'about' },
                { label: 'Academics', route: 'academics' },
                { label: 'Co-curricular Activities', route: 'cocurricular' },
                { label: 'Admission Process', route: 'admission' },
              ].map((link) => (
                <li key={link.route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.route)}
                    className="hover:text-[#E7C675] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Compliance & Portal Links */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-3 pb-2 border-b border-white/10">
              Governance & Records
            </h4>
            <ul className="space-y-2 text-sm text-slate-300">
              {[
                { label: 'Mandatory Public Disclosure', route: 'mandatory-disclosure' },
                { label: 'School Management Committee', route: 'about/smc' },
                { label: 'Parent-Teacher Association', route: 'about/pta' },
                { label: 'News & Circulars', route: 'news' },
                { label: 'Photo & Video Gallery', route: 'gallery' },
              ].map((link) => (
                <li key={link.route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.route)}
                    className="hover:text-[#E7C675] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-1.5 text-[#E7C675] hover:text-white transition-colors cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Admin Dashboard</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Contact & Campus Location */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-3 pb-2 border-b border-white/10">
              Contact Campus
            </h4>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#E7C675] shrink-0 mt-0.5" />
                <span className="text-xs leading-relaxed">{settings.fullAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#E7C675] shrink-0" />
                <span className="text-xs tabular-nums">{settings.phonePrimary}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#E7C675] shrink-0" />
                <span className="text-xs break-all">{settings.emailPrimary}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {settings.schoolName}, Renukoot. All rights reserved. · Official Portal: {settings.domain}
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Contact Office
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigate('mandatory-disclosure')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              CBSE Appendix IX
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
