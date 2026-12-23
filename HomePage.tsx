import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Calendar,
  Compass,
  Eye,
  FileText,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import type { PublicSiteData } from '../../types/school.ts';
import {
  CampusBuildingIllustration,
  getFacilityIcon,
  HeroVisualPanel,
} from '../CampusArtwork.tsx';

interface HomePageProps {
  data: PublicSiteData;
  onNavigate: (route: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ data, onNavigate }) => {
  const { settings, facilities, academics, toppers, newsEvents, gallery } = data;
  const [lightboxUrl, setLightboxUrl] = useState<{ title: string; caption: string; url: string } | null>(null);

  const statIcons = [GraduationCap, Users, Award, ShieldCheck];

  return (
    <div className="bg-white">
      {/* 1. HERO SPLIT SECTION */}
      <section className="relative bg-gradient-to-b from-slate-50 to-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#7A1120]">
                {settings.heroTagline} · {settings.locationLine}
              </p>

              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0E1F3D] leading-[1.15]">
                {settings.heroTitle}{' '}
                <span className="text-[#7A1120]">{settings.heroHighlight}</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                {settings.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('admission/enquiry')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#7A1120] hover:bg-[#5C0B17] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Apply for Admission</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#0E1F3D]/25 text-[#0E1F3D] hover:bg-slate-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Know More</span>
                </button>
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
                <span>Affiliation: {settings.affiliationNo}</span>
                <span aria-hidden="true">·</span>
                <span>School Code: {settings.schoolCode}</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onNavigate('mandatory-disclosure')}
                  className="text-[#7A1120] font-semibold hover:underline cursor-pointer"
                >
                  View CBSE Mandatory Disclosure
                </button>
              </div>
            </div>

            {/* Right Visual Panel */}
            <div className="lg:col-span-6">
              <HeroVisualPanel
                schoolName={settings.schoolName}
                session={settings.currentSession}
                board={settings.affiliatedBoard}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. FULL-WIDTH 4-COLUMN INSTITUTIONAL STRIP */}
      <section className="bg-[#0E1F3D] text-white border-b border-[#C89B3C]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
            {settings.stats.map((stat, idx) => {
              const Icon = statIcons[idx % statIcons.length];
              return (
                <div key={stat.id} className="flex items-center gap-4 pt-4 sm:pt-0 sm:pl-6 first:pl-0 first:pt-0">
                  <div className="w-11 h-11 rounded-lg bg-[#7A1120] border border-[#C89B3C]/50 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-[#E7C675]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-lg font-bold tracking-tight tabular-nums text-white truncate">
                      {stat.value}
                    </p>
                    <p className="text-xs text-slate-300 truncate">
                      {stat.label}
                      {stat.isPlaceholder ? ' · Placeholder' : ''}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. ABOUT OUR SCHOOL SPLIT SECTION */}
      <section className="py-14 lg:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5">
              <CampusBuildingIllustration
                schoolName={settings.schoolName}
                location={settings.locationLine}
              />
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#7A1120]">
                  About Our School
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0E1F3D] mt-1.5">
                  {settings.aboutHeading}
                </h2>
              </div>

              <p className="text-slate-600 leading-relaxed text-[15px]">
                {settings.aboutSummary}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2 border-t border-slate-200">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0E1F3D]">
                    <Eye className="w-4 h-4 text-[#7A1120]" />
                    <span>Our Vision</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {settings.visionText}
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0E1F3D]">
                    <Compass className="w-4 h-4 text-[#7A1120]" />
                    <span>Our Mission</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {settings.missionText}
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0E1F3D]">
                    <Sparkles className="w-4 h-4 text-[#7A1120]" />
                    <span>Core Values</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {settings.valuesText}
                  </p>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#7A1120] hover:bg-[#5C0B17] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>Read School Profile</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CAMPUS INFRASTRUCTURE & FACILITIES */}
      <section className="py-14 lg:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#7A1120]">
              Our Facilities
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0E1F3D] mt-1.5">
              Purpose-Built Infrastructure for Active Learning
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {facilities.slice(0, 6).map((facility) => {
              const Icon = getFacilityIcon(facility.iconKey);
              return (
                <div
                  key={facility.id}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                >
                  {facility.imageUrl ? (
                    <img
                      src={facility.imageUrl}
                      alt={facility.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-44 object-cover border-b border-slate-200"
                    />
                  ) : (
                    <div className="h-36 bg-gradient-to-br from-[#0E1F3D] to-[#16305C] px-6 flex items-center justify-between border-b border-[#C89B3C]/40">
                      <div className="w-12 h-12 rounded-lg bg-[#7A1120] border border-[#C89B3C]/60 flex items-center justify-center">
                        <Icon className="w-6 h-6 text-[#E7C675]" />
                      </div>
                      <span className="text-xs font-mono text-slate-300 text-right max-w-[170px] truncate">
                        {facility.capacityOrSpecs}
                      </span>
                    </div>
                  )}

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h3 className="text-base font-bold text-[#0E1F3D]">{facility.title}</h3>
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                        {facility.description}
                      </p>
                    </div>
                    <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                      {facility.capacityOrSpecs}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. ACADEMICS OVERVIEW BAND */}
      <section className="py-14 lg:py-20 bg-[#0E1F3D] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#E7C675]">
                Academics
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white leading-snug">
                A Structured CBSE Curriculum from Pre-Primary to Class XII
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Our academic wings follow the Central Board of Secondary Education framework with an emphasis on conceptual clarity, laboratory experimentation, and continuous mentoring.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('academics')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C89B3C] hover:bg-[#b58a30] text-[#0E1F3D] text-sm font-bold transition-colors cursor-pointer"
              >
                <span>Explore Academics</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-7 space-y-3">
              {academics.map((wing, index) => (
                <button
                  key={wing.id}
                  type="button"
                  onClick={() => onNavigate('academics')}
                  className="w-full text-left bg-white/98 hover:bg-white text-slate-900 rounded-xl px-5 py-4 flex items-center justify-between gap-4 border border-white/20 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="w-9 h-9 rounded-lg bg-[#7A1120] text-[#E7C675] font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                      0{index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-sm sm:text-base text-[#0E1F3D] truncate">
                        {wing.title} ({wing.gradeRange})
                      </p>
                      <p className="text-xs text-slate-600 truncate mt-0.5">
                        {wing.subjects.join(' · ')}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#7A1120] shrink-0 transition-transform group-hover:translate-x-1" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. ACHIEVEMENTS / BOARD RECORDS & EVENTS SPLIT */}
      <section className="py-14 lg:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Board Achievements & Toppers */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#7A1120]">
                    Academic Recognition
                  </p>
                  <h2 className="font-serif text-2xl font-bold text-[#0E1F3D] mt-1">
                    Board Results & Honours
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('mandatory-disclosure#section-c')}
                  className="text-xs font-semibold text-[#7A1120] hover:underline cursor-pointer"
                >
                  View CBSE Results Table
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {toppers.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-5 flex flex-col justify-between space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-slate-500 font-medium">
                          {item.examClass} · {item.academicYear}
                        </p>
                        <h3 className="font-bold text-base text-[#0E1F3D] mt-1">
                          {item.studentName}
                        </h3>
                      </div>
                      {item.photoUrl ? (
                        <img
                          src={item.photoUrl}
                          alt={item.studentName}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-[#7A1120]/10 text-[#7A1120] flex items-center justify-center shrink-0">
                          <Award className="w-5 h-5" />
                        </div>
                      )}
                    </div>
                    <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-600 truncate">{item.streamOrSubject}</span>
                      <span className="font-mono font-bold text-[#7A1120] tabular-nums shrink-0">
                        {item.scoreOrRank}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* News, Circulars & Upcoming Events */}
            <div className="lg:col-span-5 space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#7A1120]">
                    Notice Board
                  </p>
                  <h2 className="font-serif text-2xl font-bold text-[#0E1F3D] mt-1">
                    News & Events
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('news')}
                  className="text-xs font-semibold text-[#7A1120] hover:underline cursor-pointer"
                >
                  All Circulars
                </button>
              </div>

              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white">
                {newsEvents.slice(0, 4).map((item) => (
                  <div key={item.id} className="p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Calendar className="w-3.5 h-3.5 text-[#7A1120]" />
                      <span className="font-mono tabular-nums">{item.date}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#0E1F3D]">{item.type}</span>
                    </div>
                    <h3 className="text-sm font-bold text-[#0E1F3D] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2">{item.summary}</p>
                    {item.attachmentPdfUrl && (
                      <a
                        href={item.attachmentPdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A1120] hover:underline pt-1"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Download Circular PDF</span>
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. GALLERY STRIP */}
      <section className="py-14 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#7A1120]">
                Campus Life
              </p>
              <h2 className="font-serif text-2xl font-bold text-[#0E1F3D] mt-1">
                Photo & Video Gallery
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7A1120] hover:underline cursor-pointer"
            >
              <span>Open Full Gallery</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {gallery.slice(0, 4).map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col"
              >
                {item.mediaUrl && item.mediaType === 'photo' ? (
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxUrl({ title: item.title, caption: item.caption, url: item.mediaUrl })
                    }
                    className="w-full h-44 overflow-hidden cursor-pointer"
                  >
                    <img
                      src={item.mediaUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                    />
                  </button>
                ) : (
                  <div className="h-44 bg-gradient-to-br from-[#0E1F3D] to-[#7A1120] p-5 flex flex-col justify-between text-white">
                    <span className="text-xs font-mono text-[#E7C675] uppercase">
                      {item.mediaType === 'video' ? 'Video Highlight' : 'Gallery Slot'}
                    </span>
                    <p className="font-serif text-base font-bold leading-snug">{item.title}</p>
                  </div>
                )}
                <div className="p-4">
                  <p className="text-xs text-slate-500">
                    {item.category} · {item.date}
                  </p>
                  <p className="text-xs text-slate-700 mt-1 line-clamp-2">{item.caption}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. ADMISSIONS OPEN CALLOUT BAND */}
      {settings.admissionsOpen && (
        <section className="bg-[#7A1120] text-white border-b border-[#C89B3C]/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/10 border border-[#C89B3C]/60 flex items-center justify-center shrink-0">
                <GraduationCap className="w-6 h-6 text-[#E7C675]" />
              </div>
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-white">
                  Admissions Open for Session {settings.currentSession}
                </h2>
                <p className="text-sm text-white/90 mt-1">{settings.admissionsBannerText}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('admission/enquiry')}
              className="px-6 py-3 rounded-lg bg-[#E7C675] hover:bg-[#d9b55c] text-[#0E1F3D] text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <span>Apply Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* Lightbox Modal */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <div
            className="bg-white rounded-xl max-w-3xl w-full overflow-hidden border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
              <h3 className="font-bold text-sm text-[#0E1F3D]">{lightboxUrl.title}</h3>
              <button
                type="button"
                onClick={() => setLightboxUrl(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={lightboxUrl.url}
              alt={lightboxUrl.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-[70vh] object-contain bg-slate-950"
            />
            <p className="px-5 py-3 text-xs text-slate-600">{lightboxUrl.caption}</p>
          </div>
        </div>
      )}
    </div>
  );
};
