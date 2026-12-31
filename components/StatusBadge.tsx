import { UnitStatus } from '@/lib/db';

interface StatusBadgeProps {
  status: UnitStatus;
  size?: 'sm' | 'md';
}

const statusConfig: Record<UnitStatus, { label: string; className: string }> = {
  'Satış/Randevu': {
    label: 'Satış/Randevu',
    className: 'bg-[#30D158]/15 text-[#30D158] border border-[#30D158]/30',
  },
  'Kart Bırakıldı': {
    label: 'Kart Bırakıldı',
    className: 'bg-[#0A84FF]/15 text-[#0A84FF] border border-[#0A84FF]/30',
  },
  'Zaten Abone': {
    label: 'Zaten Abone',
    className: 'bg-[#FF9F0A]/15 text-[#FF9F0A] border border-[#FF9F0A]/30',
  },
  'İstemiyor': {
    label: 'İstemiyor',
    className: 'bg-[#FF453A]/15 text-[#FF453A] border border-[#FF453A]/30',
  },
  'Çalınmadı': {
    label: 'Çalınmadı',
    className: 'bg-[#3A3A3C] text-[#8E8E93] border border-[#48484A]',
  },
};

export default function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const config = statusConfig[status];
  const sizeClass = size === 'sm' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2 py-1';
  return (
    <span className={`inline-flex items-center rounded-full font-medium ${sizeClass} ${config.className}`}>
      {config.label}
    </span>
  );
}

export { statusConfig };
