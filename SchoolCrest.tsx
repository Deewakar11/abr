import React from 'react';

interface SchoolCrestProps {
  className?: string;
}

export const SchoolCrest: React.FC<SchoolCrestProps> = ({ className = 'w-12 h-12' }) => {
  return (
    <svg
      viewBox="0 0 120 132"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="ST. A.B.R. Public School Official Crest"
    >
      {/* Outer Laurel Wreath */}
      <path
        d="M22 86C14 70 14 48 24 32M98 86C106 70 106 48 96 32"
        stroke="#C89B3C"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="18" cy="58" r="2.2" fill="#C89B3C" />
      <circle cx="20" cy="45" r="2.2" fill="#C89B3C" />
      <circle cx="21" cy="71" r="2.2" fill="#C89B3C" />
      <circle cx="102" cy="58" r="2.2" fill="#C89B3C" />
      <circle cx="100" cy="45" r="2.2" fill="#C89B3C" />
      <circle cx="99" cy="71" r="2.2" fill="#C89B3C" />

      {/* Main Shield */}
      <path
        d="M26 18H94V64C94 90 60 108 60 108C60 108 26 90 26 64V18Z"
        fill="#7A1120"
        stroke="#C89B3C"
        strokeWidth="3.5"
      />
      {/* Navy Upper Quarter */}
      <path
        d="M29 21H91V48H29V21Z"
        fill="#0E1F3D"
      />
      {/* Gold Divider */}
      <line x1="28" y1="48" x2="92" y2="48" stroke="#C89B3C" strokeWidth="2.5" />

      {/* Rising Sun & Torch Flame in Top Navy Section */}
      <path d="M46 44C46 36.268 52.268 30 60 30C67.732 30 74 36.268 74 44" stroke="#E7C675" strokeWidth="2" />
      <path
        d="M60 22C63 26.5 65 29.5 65 33C65 35.8 62.8 38 60 38C57.2 38 55 35.8 55 33C55 29.5 57 26.5 60 22Z"
        fill="#E7C675"
      />
      <line x1="39" y1="35" x2="43" y2="37" stroke="#C89B3C" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="81" y1="35" x2="77" y2="37" stroke="#C89B3C" strokeWidth="1.6" strokeLinecap="round" />

      {/* Open Book in Lower Maroon Section */}
      <path
        d="M38 62C46 59 54 60 60 65C66 60 74 59 82 62V82C74 79 66 80 60 85C54 80 46 79 38 82V62Z"
        fill="#FFFFFF"
        stroke="#C89B3C"
        strokeWidth="2"
      />
      <line x1="60" y1="65" x2="60" y2="85" stroke="#7A1120" strokeWidth="1.8" />
      <line x1="43" y1="68" x2="55" y2="69" stroke="#0E1F3D" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="43" y1="74" x2="55" y2="75" stroke="#0E1F3D" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="65" y1="69" x2="77" y2="68" stroke="#0E1F3D" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="65" y1="75" x2="77" y2="74" stroke="#0E1F3D" strokeWidth="1.4" strokeLinecap="round" />

      {/* Bottom Scroll Ribbon */}
      <path
        d="M16 105C30 116 90 116 104 105L99 119C86 127 34 127 21 119L16 105Z"
        fill="#0E1F3D"
        stroke="#C89B3C"
        strokeWidth="2"
      />
      <text
        x="60"
        y="117"
        textAnchor="middle"
        fill="#E7C675"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="serif"
        letterSpacing="1.2"
      >
        ST. A.B.R.
      </text>
    </svg>
  );
};
