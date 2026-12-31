'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Plus, Search, ClipboardList } from 'lucide-react';
import { getDb, Sale, InstallStatus } from '@/lib/db';
import PageHeader from '@/components/PageHeader';

const installStatusStyle: Record<InstallStatus, { bg: string; text: string; border: string }> = {
  'Randevu Alındı':  { bg: 'bg-[#0A84FF]/15', text: 'text-[#0A84FF]', border: 'border-[#0A84FF]/30' },
  'Kurulum Bekliyor':{ bg: 'bg-[#FF9F0A]/15', text: 'text-[#FF9F0A]', border: 'border-[#FF9F0A]/30' },
  'Kuruldu/Aktif':   { bg: 'bg-[#30D158]/15', text: 'text-[#30D158]', border: 'border-[#30D158]/30' },
  'İptal':           { bg: 'bg-[#FF453A]/15', text: 'text-[#FF453A]', border: 'border-[#FF453A]/30' },
};

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 420, damping: 32 },
  },
};

export default function SalesPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<InstallStatus | 'all'>('all');

  useEffect(() => {
    async function load() {
      try {
        const db = getDb();
        const all = await db.sales.orderBy('createdAt').reverse().toArray();
        setSales(all);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = sales.filter((s) => {
    const matchSearch =
      !search ||
      (s.fullName || '').toLowerCase().includes(search.toLowerCase()) ||
      (s.phone || '').includes(search) ||
      (s.locId || '').toLowerCase().includes(search.toLowerCase()) ||
      (s.tcNo || '').includes(search);
    const matchStatus = filterStatus === 'all' || s.installStatus === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="max-w-lg mx-auto min-h-screen" style={{ background: '#090B0F', paddingBottom: 'calc(120px + env(safe-area-inset-bottom, 0px))' }}>
      <PageHeader
        title="Satışlar"
        subtitle={`${sales.length} satış kayıtlı`}
        action={
          <Link
            href="/sales/new"
            className="w-8 h-8 bg-[#0A84FF] rounded-full flex items-center justify-center"
          >
            <Plus size={18} strokeWidth={2.5} className="text-white" />
          </Link>
        }
      />

      <div className="px-4 pt-4">
        {/* Search */}
        <div className="relative mb-3">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" strokeWidth={1.75} />
          <input
            type="text"
            placeholder="Ad, telefon, TC, LOC ID ara…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-2xl pl-9 pr-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none transition-colors"
            style={{ background: '#1C1C1E', border: '0.5px solid rgba(255,255,255,0.08)' }}
          />
        </div>

        {/* Status Filter */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
          {(['all', 'Randevu Alındı', 'Kurulum Bekliyor', 'Kuruldu/Aktif', 'İptal'] as const).map((s) => {
            const isActive = filterStatus === s;
            const style = s !== 'all' ? installStatusStyle[s] : null;
            return (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-full border transition-colors ${
                  isActive
                    ? style
                      ? `${style.bg} ${style.text} ${style.border}`
                      : 'bg-white/10 border-white/20 text-white'
                    : 'border-white/[0.08] text-[#8E8E93]'
                }`}
              >
                {s === 'all' ? 'Tümü' : s}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-[16px] animate-pulse" style={{ background: '#1C1C1E' }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-[16px] flex items-center justify-center mx-auto mb-4" style={{ background: '#1C1C1E' }}>
              <ClipboardList size={32} className="text-[#8E8E93]" strokeWidth={1.5} />
            </div>
            <p className="text-[#8E8E93] text-sm">
              {search || filterStatus !== 'all' ? 'Sonuç bulunamadı' : 'Henüz satış eklenmemiş'}
            </p>
            {!search && filterStatus === 'all' && (
              <Link
                href="/sales/new"
                className="inline-block mt-4 bg-[#0A84FF]/90 backdrop-blur-xl border border-[#0A84FF]/20 text-white text-sm font-semibold px-6 py-2.5 rounded-2xl"
              >
                İlk Satışı Ekle
              </Link>
            )}
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-3 pb-4"
          >
            {filtered.map((sale) => (
              <motion.div key={sale.id} variants={itemVariants}>
                <SaleCard sale={sale} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}

function SaleCard({ sale }: { sale: Sale }) {
  const style = installStatusStyle[sale.installStatus];
  return (
    <Link
      href={`/sales/${sale.id}`}
      className="block rounded-[16px] border p-4 active:opacity-80"
      style={{ background: '#1C1C1E', borderColor: 'rgba(255,255,255,0.08)', borderWidth: '0.5px' }}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-white truncate">
            {sale.fullName || 'İsimsiz Müşteri'}
          </h3>
          <p className="text-xs text-[#8E8E93] truncate">
            {sale.phone || '—'} {sale.locId ? `• LOC: ${sale.locId}` : ''}
          </p>
        </div>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full border flex-shrink-0 ${style.bg} ${style.text} ${style.border}`}>
          {sale.installStatus}
        </span>
      </div>
      <div className="flex items-center gap-3 text-xs text-[#636366]">
        {sale.campaignName && <span>{sale.campaignName}</span>}
        {sale.saleDate && (
          <span>
            {format(new Date(sale.saleDate), 'd MMM yyyy', { locale: tr })}
          </span>
        )}
        {sale.commitmentMonths && <span>{sale.commitmentMonths} ay</span>}
      </div>
    </Link>
  );
}
