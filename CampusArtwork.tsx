import React from 'react';
import {
  BookOpen,
  Cpu,
  FlaskConical,
  Monitor,
  Palette,
  Trophy,
  Bus,
  HeartPulse,
} from 'lucide-react';
import type { InfrastructureFacility } from '../types/school.ts';

export const CampusBuildingIllustration: React.FC<{ schoolName: string; location: string }> = ({
  schoolName,
  location,
}) => {
  return (
    <div className="relative w-full h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-gradient-to-b from-[#EDF3FA] via-[#F7F9FC] to-[#E6EFE4]">
      <svg
        viewBox="0 0 640 400"
        className="w-full h-full object-cover"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={`${schoolName} campus architectural illustration`}
      >
        {/* Sky & Soft Sun */}
        <circle cx="540" cy="72" r="36" fill="#FBE9B7" />
        <path d="M0 320H640V400H0V320Z" fill="#D9E7D5" />
        <path d="M0 340H640V400H0V340Z" fill="#C4DAC0" />

        {/* Trees */}
        <circle cx="62" cy="274" r="34" fill="#6F9A6A" />
        <rect x="57" y="294" width="10" height="32" fill="#6D4C3D" />
        <circle cx="578" cy="272" r="36" fill="#5E8B59" />
        <rect x="573" y="296" width="10" height="30" fill="#6D4C3D" />

        {/* Main Academic Building */}
        <rect x="96" y="138" width="448" height="186" rx="4" fill="#F8F3EC" stroke="#D5C8B8" strokeWidth="2" />
        {/* Maroon Parapet & Facade Header */}
        <rect x="92" y="124" width="456" height="22" rx="3" fill="#7A1120" />
        <rect x="210" y="92" width="220" height="34" rx="4" fill="#0E1F3D" stroke="#C89B3C" strokeWidth="2" />
        <text
          x="320"
          y="113"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="12"
          fontWeight="700"
          fontFamily="serif"
          letterSpacing="0.8"
        >
          ST. A.B.R. PUBLIC SCHOOL
        </text>

        {/* Central Portico */}
        <rect x="266" y="146" width="108" height="178" fill="#EFE7DC" stroke="#D5C8B8" strokeWidth="1.5" />
        <rect x="278" y="160" width="12" height="164" fill="#FFFFFF" />
        <rect x="350" y="160" width="12" height="164" fill="#FFFFFF" />
        {/* Entrance Arch */}
        <path d="M298 324V268C298 255 342 255 342 268V324H298Z" fill="#0E1F3D" />

        {/* Upper & Lower Classroom Windows Left */}
        {[120, 166, 212].map((x) => (
          <g key={`lw-${x}`}>
            <rect x={x} y="166" width="32" height="44" rx="2" fill="#1E3A5F" stroke="#C89B3C" strokeWidth="1.5" />
            <rect x={x} y="236" width="32" height="48" rx="2" fill="#1E3A5F" stroke="#C89B3C" strokeWidth="1.5" />
          </g>
        ))}

        {/* Upper & Lower Classroom Windows Right */}
        {[396, 442, 488].map((x) => (
          <g key={`rw-${x}`}>
            <rect x={x} y="166" width="32" height="44" rx="2" fill="#1E3A5F" stroke="#C89B3C" strokeWidth="1.5" />
            <rect x={x} y="236" width="32" height="48" rx="2" fill="#1E3A5F" stroke="#C89B3C" strokeWidth="1.5" />
          </g>
        ))}

        {/* Walkway */}
        <polygon points="274,324 366,324 416,400 224,400" fill="#EAE2D6" />
        <rect x="80" y="324" width="480" height="8" fill="#7A1120" opacity="0.85" />
      </svg>

      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 bg-white/95 backdrop-blur-sm border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-700">
        <span className="font-semibold text-[#0E1F3D] truncate">{schoolName}</span>
        <span className="text-slate-500 truncate">{location}</span>
      </div>
    </div>
  );
};

export const HeroVisualPanel: React.FC<{
  schoolName: string;
  session: string;
  board: string;
}> = ({ schoolName, session, board }) => {
  return (
    <div className="relative h-full min-h-[340px] lg:min-h-[430px] rounded-2xl overflow-hidden bg-[#0E1F3D] border border-white/15 flex flex-col justify-between p-6 lg:p-8 text-white">
      {/* Geometric Architectural Grid Backdrop */}
      <svg
        viewBox="0 0 600 480"
        className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="acad-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#C89B3C" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="600" height="480" fill="url(#acad-grid)" />
        <circle cx="480" cy="96" r="140" fill="#7A1120" opacity="0.55" />
        <circle cx="130" cy="400" r="160" fill="#16305C" opacity="0.8" />
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-4 border-b border-white/15 pb-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#E7C675] font-semibold">
            Academic Session {session}
          </p>
          <p className="text-sm text-slate-200 mt-0.5">{board}</p>
        </div>
        <div className="w-11 h-11 rounded-lg bg-[#7A1120] border border-[#C89B3C]/60 flex items-center justify-center shrink-0">
          <BookOpen className="w-5 h-5 text-[#E7C675]" />
        </div>
      </div>

      {/* Central Campus Architectural Crest Composition */}
      <div className="relative z-10 my-6">
        <div className="rounded-xl bg-white/98 text-slate-900 p-5 border border-[#C89B3C]/40">
          <CampusBuildingIllustration schoolName={schoolName} location="Renukoot · Sonbhadra (U.P.)" />
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-3 gap-3 pt-2 border-t border-white/15 text-xs">
        <div>
          <p className="text-[#E7C675] font-semibold">Pre-Primary to XII</p>
          <p className="text-slate-300 mt-0.5">Structured CBSE Wings</p>
        </div>
        <div>
          <p className="text-[#E7C675] font-semibold">Appendix-IX Portal</p>
          <p className="text-slate-300 mt-0.5">Mandatory Disclosure</p>
        </div>
        <div>
          <p className="text-[#E7C675] font-semibold">Renukoot Campus</p>
          <p className="text-slate-300 mt-0.5">Sonbhadra, U.P.</p>
        </div>
      </div>
    </div>
  );
};

export function getFacilityIcon(key: InfrastructureFacility['iconKey']) {
  switch (key) {
    case 'smart_class':
      return Monitor;
    case 'science_lab':
      return FlaskConical;
    case 'computer_lab':
      return Cpu;
    case 'library':
      return BookOpen;
    case 'sports':
      return Trophy;
    case 'art_zone':
      return Palette;
    case 'transport':
      return Bus;
    case 'medical':
      return HeartPulse;
    default:
      return Monitor;
  }
}
