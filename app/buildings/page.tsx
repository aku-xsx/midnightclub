'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Plus, Building2, Search } from 'lucide-react';
import { getDb, Building } from '@/lib/db';
import PageHeader from '@/components/PageHeader';
import IOSCard from '@/components/IOSCard';

const infraColors: Record<string, { bg: string; text: string; border: string }> = {
  FTTH:       { bg: 'bg-[#30D158]/15', text: 'text-[#30D158]', border: 'border-[#30D158]/30' },
  FTTB:       { bg: 'bg-[#0A84FF]/15', text: 'text-[#0A84FF]', border: 'border-[#0A84FF]/30' },
  VDSL:       { bg: 'bg-[#FF9F0A]/15', text: 'text-[#FF9F0A]', border: 'border-[#FF9F0A]/30' },
  'Port Yok': { bg: 'bg-[#FF453A]/15', text: 'text-[#FF453A]', border: 'border-[#FF453A]/30' },
  Bilinmiyor: { bg: 'bg-[#3A3A3C]',    text: 'text-[#8E8E93]', border: 'border-[#48484A]' },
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

export default function BuildingsPage() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const db = getDb();
        const all = await db.buildings.orderBy('createdAt').reverse().toArray();
        setBuildings(all);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = buildings.filter(
    (b) =>
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      (b.address || '').toLowerCase().includes(search.toLowerCase()) ||
      (b.locId || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-lg mx-auto min-h-screen" style={{ background: '#090B0F', paddingBottom: 'calc(120px + env(safe-area-inset-bottom, 0px))' }}>
      <PageHeader
        title="Binalar"
        subtitle={`${buildings.length} bina kayıtlı`}
        action={
          <Link
            href="/buildings/new"
            className="w-8 h-8 bg-[#0A84FF] rounded-full flex items-center justify-center"
          >
            <Plus size={18} strokeWidth={2.5} className="text-white" />
          </Link>
        }
      />

      <div className="px-4 pt-4">
        {/* Search */}
        <div className="relative mb-4">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" strokeWidth={1.75} />
          <input
            type="text"
            placeholder="Bina ara (isim, adres, LOC ID)…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-2xl pl-9 pr-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none transition-colors"
            style={{ background: '#1C1C1E', border: '0.5px solid rgba(255,255,255,0.08)' }}
          />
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
              <Building2 size={32} className="text-[#8E8E93]" strokeWidth={1.5} />
            </div>
            <p className="text-[#8E8E93] text-sm">
              {search ? 'Arama sonucu bulunamadı' : 'Henüz bina eklenmemiş'}
            </p>
            {!search && (
              <Link
                href="/buildings/new"
                className="inline-block mt-4 bg-[#0A84FF]/90 backdrop-blur-xl border border-[#0A84FF]/20 text-white text-sm font-semibold px-6 py-2.5 rounded-2xl"
              >
                İlk Binayı Ekle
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
            {filtered.map((b) => (
              <motion.div key={b.id} variants={itemVariants}>
                <BuildingCard building={b} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}

function BuildingCard({ building }: { building: Building }) {
  const infraCls = infraColors[building.infraTag] || infraColors['Bilinmiyor'];

  return (
    <Link href={`/buildings/${building.id}`}>
      <IOSCard className="p-4" onTap={undefined}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-white truncate">{building.name}</h3>
            {building.address && (
              <p className="text-xs text-[#8E8E93] truncate mt-0.5">{building.address}</p>
            )}
            {building.locId && (
              <p className="text-xs text-[#636366] mt-0.5">LOC: {building.locId}</p>
            )}
          </div>
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-lg border flex-shrink-0 ${infraCls.bg} ${infraCls.text} ${infraCls.border}`}
          >
            {building.infraTag}
          </span>
        </div>
        <div className="flex items-center gap-4 mt-3">
          <span className="text-xs text-[#8E8E93] flex items-center gap-1">
            <Building2 size={12} strokeWidth={1.75} />
            {building.unitCount} daire
          </span>
          {building.notes && (
            <span className="text-xs text-[#636366] truncate">{building.notes}</span>
          )}
        </div>
      </IOSCard>
    </Link>
  );
}
