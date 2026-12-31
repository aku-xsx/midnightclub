'use client';

import { ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft, Settings } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  showBack?: boolean;
  backHref?: string;
}

export default function PageHeader({ title, subtitle, action, showBack = false, backHref }: PageHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isSettingsPage = pathname === '/settings';

  function handleBack() {
    if (backHref) {
      router.push(backHref);
    } else {
      router.back();
    }
  }

  return (
    <div
      className="sticky top-0 z-40 border-b"
      style={{
        paddingTop: 'env(safe-area-inset-top, 0px)',
        background: 'rgba(9,11,15,0.82)',
        borderColor: 'rgba(255,255,255,0.07)',
        WebkitBackdropFilter: 'blur(28px) saturate(180%)',
        backdropFilter: 'blur(28px) saturate(180%)',
        boxShadow: 'inset 0 -1px 0 rgba(255,255,255,0.04)',
      }}
    >
      <div className="flex items-center justify-between max-w-lg mx-auto px-4 py-3 min-h-[52px]">
        {/* Left */}
        {showBack ? (
          <button
            onClick={handleBack}
            className="flex items-center gap-0.5 text-[#0A84FF] -ml-1 min-w-[60px]"
          >
            <ChevronLeft size={21} strokeWidth={2.2} />
            <span className="text-sm font-medium">Geri</span>
          </button>
        ) : (
          <div className="min-w-[60px]" />
        )}

        {/* Center */}
        <div className="flex-1 text-center px-2">
          <h1 className="text-[15px] font-semibold text-white leading-tight truncate">{title}</h1>
          {subtitle && (
            <p className="text-[11px] text-[#8E8E93] mt-0.5 truncate">{subtitle}</p>
          )}
        </div>

        {/* Right — custom action OR settings icon */}
        <div className="min-w-[60px] flex justify-end">
          {action ? (
            <div>{action}</div>
          ) : !isSettingsPage ? (
            <Link
              href="/settings"
              className="w-8 h-8 flex items-center justify-center rounded-full transition-colors active:bg-white/10"
              style={{
                background: 'rgba(255,255,255,0.07)',
                border: '1px solid rgba(255,255,255,0.10)',
              }}
            >
              <Settings size={15} strokeWidth={1.75} className="text-[#8E8E93]" />
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
