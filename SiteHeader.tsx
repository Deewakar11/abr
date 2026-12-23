import React, { useState } from 'react';
import { ChevronDown, Lock, Mail, MapPin, Menu, Phone, X } from 'lucide-react';
import type { NavMenuItem, SiteSettings } from '../../types/school.ts';
import { SchoolCrest } from '../SchoolCrest.tsx';

interface SiteHeaderProps {
  settings: SiteSettings;
  menus: NavMenuItem[];
  currentRoute: string;
  onNavigate: (route: string) => void;
  onOpenAdmin: () => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  settings,
  menus,
  currentRoute,
  onNavigate,
  onOpenAdmin,
}) => {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleMenus = menus.filter((m) => m.visible);

  const handleLinkClick = (slug: string) => {
    setOpenDropdown(null);
    setMobileOpen(false);
    onNavigate(slug);
  };

  const isMenuActive = (menu: NavMenuItem) => {
    const base = currentRoute.split('/')[0].split('#')[0];
    return base === menu.slug || (menu.slug === 'home' && (currentRoute === '' || currentRoute === 'home'));
  };

  return (
    <div className="w-full">
      {/* Slim Non-Sticky Top Institutional Utility Bar */}
      <div className="bg-[#7A1120] text-white/95 text-xs border-b border-[#C89B3C]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#E7C675] shrink-0" />
              <span className="truncate max-w-[260px] sm:max-w-none">{settings.locationLine}</span>
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 tabular-nums">
              <Phone className="w-3.5 h-3.5 text-[#E7C675] shrink-0" />
              <span>{settings.phonePrimary}</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#E7C675] shrink-0" />
              <span>{settings.emailPrimary}</span>
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 text-[#E7C675] hover:text-white font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Admin Portal</span>
          </button>
        </div>
      </div>

      {/* Non-Sticky Masthead Banner */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="flex items-center gap-3.5 text-left cursor-pointer group"
          >
            <SchoolCrest className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 transition-transform duration-200 group-hover:scale-[1.03]" />
            <div>
              <span className="block font-serif text-lg sm:text-2xl font-bold tracking-tight text-[#0E1F3D] leading-tight">
                {settings.schoolName}
              </span>
              <span className="block text-xs sm:text-sm font-medium text-[#7A1120] mt-0.5">
                {settings.locationLine} · {settings.domain}
              </span>
            </div>
          </button>

          <div className="hidden lg:flex items-center gap-6 text-xs text-slate-600">
            <div className="px-4 py-2 rounded-lg border border-slate-200 bg-slate-50">
              <p className="font-semibold text-[#0E1F3D]">{settings.affiliatedBoard}</p>
              <p className="text-slate-500 mt-0.5 font-mono tabular-nums">
                Affiliation: {settings.affiliationNo} · Code: {settings.schoolCode}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleLinkClick('mandatory-disclosure')}
              className="px-3.5 py-2 rounded-lg border border-[#7A1120]/25 text-[#7A1120] font-semibold hover:bg-[#7A1120]/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              CBSE Public Disclosure
            </button>
          </div>
        </div>
      </div>

      {/* Single-Row Sticky Primary Navigation */}
      <header className="sticky top-0 z-40 bg-[#0E1F3D] text-white border-b border-[#C89B3C]/40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-13 flex items-center justify-between gap-4">
          {/* Compact Mobile Wordmark */}
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="lg:hidden font-serif font-bold text-sm tracking-wide text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            {settings.shortName}
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2" aria-label="Main Navigation">
            {visibleMenus.map((menu) => {
              const active = isMenuActive(menu);
              const visibleSubs = menu.subItems.filter((s) => s.visible);
              const hasSubs = visibleSubs.length > 0;

              return (
                <div
                  key={menu.id}
                  className="relative"
                  onMouseEnter={() => hasSubs && setOpenDropdown(menu.id)}
                  onMouseLeave={() => hasSubs && setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    onClick={() => handleLinkClick(menu.slug)}
                    aria-expanded={openDropdown === menu.id}
                    className={`px-2.5 xl:px-3 py-2 text-[13px] font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-md transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#7A1120] text-white'
                        : 'text-slate-100 hover:text-[#E7C675] hover:bg-white/5'
                    }`}
                  >
                    <span>{menu.label}</span>
                    {hasSubs && <ChevronDown className="w-3.5 h-3.5 opacity-80" />}
                  </button>

                  {hasSubs && openDropdown === menu.id && (
                    <div className="absolute left-0 top-full pt-1 w-64 z-50">
                      <div className="bg-white text-slate-900 rounded-lg border border-slate-200 shadow-lg py-1.5">
                        {visibleSubs.map((sub) => (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => handleLinkClick(sub.slug)}
                            className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#7A1120] transition-colors cursor-pointer"
                          >
                            {sub.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Right Primary CTA + Mobile Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleLinkClick('admission/enquiry')}
              className="px-4 py-2 text-xs font-semibold bg-[#7A1120] hover:bg-[#931729] text-white border border-[#C89B3C]/60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Admission Enquiry
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#0E1F3D] border-t border-white/10 px-4 py-4 max-h-[75vh] overflow-y-auto">
            <div className="space-y-1">
              {visibleMenus.map((menu) => {
                const visibleSubs = menu.subItems.filter((s) => s.visible);
                return (
                  <div key={menu.id} className="border-b border-white/10 pb-2">
                    <button
                      type="button"
                      onClick={() => handleLinkClick(menu.slug)}
                      className="w-full text-left py-2.5 px-2 text-sm font-semibold text-white hover:text-[#E7C675]"
                    >
                      {menu.label}
                    </button>
                    {visibleSubs.length > 0 && (
                      <div className="pl-4 space-y-1">
                        {visibleSubs.map((sub) => (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => handleLinkClick(sub.slug)}
                            className="block w-full text-left py-1.5 px-2 text-xs text-slate-300 hover:text-white"
                          >
                            {sub.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </header>
    </div>
  );
};
