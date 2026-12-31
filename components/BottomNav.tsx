'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Building2, Radar, ClipboardList } from 'lucide-react';
import { useEffect, useState } from 'react';

const navItems = [
  { href: '/',          label: 'Menü',     Icon: Home },
  { href: '/buildings', label: 'Binalar',  Icon: Building2 },
  { href: '/radar',     label: 'Radar',    Icon: Radar },
  { href: '/sales',     label: 'Satışlar', Icon: ClipboardList },
];

export default function BottomNav() {
  const pathname = usePathname();
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setSheetOpen(document.body.classList.contains('sheet-open'));
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const activeIndex = navItems.findIndex((item) =>
    item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
  );

  return (
    <AnimatePresence>
      {!sheetOpen && (
        <motion.div
          key="bottom-nav"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          className="fixed bottom-0 left-0 right-0 z-50 flex justify-center"
          style={{
            padding: '0 20px',
            paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 14px)',
          }}
        >
          {/* Glass capsule — the key: NO overflow:hidden, position:relative only */}
          <div
            className="relative flex items-center rounded-[34px]"
            style={{
              height: '64px',
              width: '100%',
              maxWidth: '390px',
              /* 
                iOS-style dark glass:
                - Semi-transparent so content behind is visible
                - -webkit-backdrop-filter required for Safari
              */
              background: 'rgba(28, 28, 30, 0.60)',
              WebkitBackdropFilter: 'blur(1px) saturate(180%)',
              backdropFilter: 'blur(1px) saturate(180%)',
              border: '0.5px solid rgba(255,255,255,0.15)',
              boxShadow: '0 4px 24px rgba(0,0,0,0.50), inset 0 0.5px 0 rgba(255,255,255,0.12)',
            }}
          >
            {/* Sliding active pill — proportional, not too big */}
            {activeIndex >= 0 && (
              <motion.div
                layoutId="tab-pill"
                className="absolute"
                style={{
                  top: 6,
                  bottom: 6,
                  left: `calc(${activeIndex} * 25% + 5px)`,
                  width: 'calc(25% - 10px)',
                  borderRadius: '22px',
                  background: 'rgba(0, 0, 0, 0.12)',
                  border: '0.5px solid rgba(31, 31, 31, 0)',
                  boxShadow: 'inset 0 0.5px 0 rgba(255,255,255,0.15)',
                }}
                transition={{
                  type: 'spring',
                  stiffness: 400,
                  damping: 40,
                  mass: 0.8,
                }}
              />
            )}

            {/* Tab buttons */}
            {navItems.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="relative z-10 flex-1 h-full flex flex-col items-center justify-center gap-[3px]"
                >
                  <motion.div
                    whileTap={{ scale: 0.78 }}
                    transition={{ type: 'spring', stiffness: 600, damping: 30 }}
                    className="flex flex-col items-center justify-center gap-[3px]"
                  >
                    <item.Icon
                      size={20}
                      strokeWidth={isActive ? 2.2 : 1.5}
                      color={isActive ? '#ffffff' : 'rgba(255,255,255,0.38)'}
                    />
                    <span
                      style={{
                        fontSize: '9.5px',
                        fontWeight: isActive ? 600 : 400,
                        color: isActive ? '#ffffff' : 'rgba(255,255,255,0.38)',
                        lineHeight: 1,
                        whiteSpace: 'nowrap',
                        letterSpacing: '0.01em',
                      }}
                    >
                      {item.label}
                    </span>
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
