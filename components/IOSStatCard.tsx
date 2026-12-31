'use client';

import { ReactNode } from 'react';

interface IOSStatCardProps {
  label: string;
  value: string;
  icon: ReactNode;
  iconBg?: string;
  iconColor?: string;
  accentColor?: string;
}

export default function IOSStatCard({ label, value, icon, accentColor = '#0A84FF' }: IOSStatCardProps) {
  return (
    <div
      className="rounded-[16px] border p-4 "
      style={{
        background: '#1C1C1E',
        borderColor: 'rgba(255,255,255,0.07)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.10)',
      }}
    >
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center mb-3"
        style={{ background: `${accentColor}18`, color: accentColor }}
      >
        {icon}
      </div>
      <p
        className="text-2xl font-semibold text-white"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {value}
      </p>
      <p className="text-xs text-[#8E8E93] mt-0.5 leading-tight">{label}</p>
    </div>
  );
}
