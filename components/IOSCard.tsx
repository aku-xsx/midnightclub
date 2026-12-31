'use client';

import { motion, HTMLMotionProps } from 'framer-motion';
import { ReactNode } from 'react';

interface IOSCardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: ReactNode;
  className?: string;
  onTap?: () => void;
}

export default function IOSCard({ children, className = '', onTap, ...props }: IOSCardProps) {
  return (
    <motion.div
      whileTap={onTap ? { scale: 0.97, opacity: 0.9 } : undefined}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      onClick={onTap}
      className={`rounded-[16px] border ${onTap ? 'cursor-pointer active:brightness-110' : ''} ${className}`}
      style={{
        background: '#1C1C1E',
        borderColor: 'rgba(255,255,255,0.08)',
        borderWidth: '0.5px',
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
