'use client';

import { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';

interface IOSListItemProps {
  icon?: ReactNode;
  iconBg?: string;
  iconColor?: string;
  title: string;
  subtitle?: string;
  rightElement?: ReactNode;
  showChevron?: boolean;
  isLast?: boolean;
  onClick?: () => void;
  destructive?: boolean;
}

export default function IOSListItem({
  icon,
  iconBg,
  iconColor,
  title,
  subtitle,
  rightElement,
  showChevron = true,
  isLast = false,
  onClick,
  destructive = false,
}: IOSListItemProps) {
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 ${!isLast ? 'border-b border-white/[0.08]' : ''} ${onClick ? 'cursor-pointer active:bg-white/5' : ''}`}
    >
      {icon && (
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${iconBg || ''} ${iconColor || ''}`}>
          {icon}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${destructive ? 'text-[#FF453A]' : 'text-white'}`}>{title}</p>
        {subtitle && <p className="text-xs text-[#8E8E93] mt-0.5">{subtitle}</p>}
      </div>
      {rightElement && <div className="flex-shrink-0">{rightElement}</div>}
      {showChevron && onClick && (
        <ChevronRight size={16} className="text-[#8E8E93] flex-shrink-0" strokeWidth={2} />
      )}
    </div>
  );
}
