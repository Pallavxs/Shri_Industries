import React from 'react';

export default function BrandLogo({ light = false, size = 'md' }) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} relative flex items-center justify-center rounded-full ${
          light ? 'bg-white/15 ring-1 ring-white/30' : 'bg-[#E0F2FE]'
        } shadow-sm`}
      >
        <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M18 4C18 4 9 13.5 9 20.5C9 25.47 13.03 29.5 18 29.5C22.97 29.5 27 25.47 27 20.5C27 13.5 18 4 18 4Z"
            fill="#0755A0"
          />
          <path
            d="M14 21.5C14 23.98 15.79 26 18 26"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="24.5" cy="9.5" r="2.2" fill="#72C832" />
          <circle cx="28" cy="14" r="1.4" fill="#FFCC00" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-heading text-lg font-extrabold tracking-tight ${
            light ? 'text-white' : 'text-[#0755A0]'
          }`}
        >
          SHRI INDUSTRIES
        </span>
        <span
          className={`text-[10px] font-bold uppercase tracking-[0.16em] ${
            light ? 'text-[#FFCC00]' : 'text-[#17243A]'
          }`}
        >
          Clean Care Solutions
        </span>
      </div>
    </div>
  );
}
