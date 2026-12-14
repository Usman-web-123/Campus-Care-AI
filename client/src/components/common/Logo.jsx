import React from 'react';

export default function Logo({ light = false, size = 'md' }) {
  const boxSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${boxSize} rounded-xl bg-navy-900 flex items-center justify-center shadow-sm border border-navy-700/60`}
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M12 3L3.5 7.5L12 12L20.5 7.5L12 3Z"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6.5 10.5V15.5C6.5 17.5 9 19.5 12 19.5C15 19.5 17.5 17.5 17.5 15.5V10.5"
            stroke="#10B981"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="1.5" fill="#10B981" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span className={`${textSize} font-bold tracking-tight ${light ? 'text-white' : 'text-navy-900'}`}>
          CampusCare <span className="text-emerald-600">AI</span>
        </span>
        <span className={`text-[10px] font-medium tracking-wide uppercase ${light ? 'text-slate-300' : 'text-slate-500'}`}>
          Student Triage & Routing
        </span>
      </div>
    </div>
  );
}
