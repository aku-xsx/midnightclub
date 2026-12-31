'use client';

import { useEffect, useState } from 'react';
import { differenceInDays, format, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { Phone, MessageCircle, ChevronRight, Radar } from 'lucide-react';
import { getDb, Unit, Building } from '@/lib/db';
import PageHeader from '@/components/PageHeader';
import Link from 'next/link';

interface RadarUnit extends Unit {
  buildingName: string;
  buildingId: string;
  daysLeft: number;
}

function urgencyStyle(days: number): {
  border: string;
  text: string;
  label: string;
  bg: string;
} {
  if (days < 0)  return { border: 'border-l-[#FF453A]', text: 'text-[#FF453A]', label: 'Geçmiş',    bg: 'bg-[#1C1C1E]' };
  if (days < 30) return { border: 'border-l-[#FF453A]', text: 'text-[#FF453A]', label: `${days} gün`, bg: 'bg-[#1C1C1E]' };
  if (days < 60) return { border: 'border-l-[#FF9F0A]', text: 'text-[#FF9F0A]', label: `${days} gün`, bg: 'bg-[#1C1C1E]' };
  return          { border: 'border-l-[#30D158]', text: 'text-[#30D158]', label: `${days} gün`, bg: 'bg-[#1C1C1E]' };
}

const WA_TEMPLATE = (name: string, days: number) =>
  `Merhaba ${name || 'Sayın Müşterimiz'}, Superonline aboneliğinizin taahhüt süresi yaklaşık ${days} gün içinde sona erecek. Size özel kampanyalarımız hakkında bilgi vermek isteriz. Uygun bir zamanda sizi arayabilir miyiz?`;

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

export default function RadarPage() {
  const [units, setUnits] = useState<RadarUnit[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'red' | 'yellow' | 'green'>('all');

  useEffect(() => {
    async function load() {
      try {
        const db = getDb();
        const [allUnits, allBuildings] = await Promise.all([
          db.units.where('commitmentEndDate').above('').toArray(),
          db.buildings.toArray(),
        ]);

        const buildingMap = new Map<string, Building>(allBuildings.map((b) => [b.id, b]));
        const today = new Date();

        const radarUnits: RadarUnit[] = allUnits
          .filter((u) => u.commitmentEndDate && u.status !== 'Satış/Randevu')
          .map((u) => {
            const endDate = parseISO(u.commitmentEndDate!);
            const daysLeft = differenceInDays(endDate, today);
            const building = buildingMap.get(u.buildingId);
            return {
              ...u,
              buildingName: building?.name || 'Bilinmeyen Bina',
              buildingId: u.buildingId,
              daysLeft,
            };
          })
          .filter((u) => u.daysLeft <= 90)
          .sort((a, b) => a.daysLeft - b.daysLeft);

        setUnits(radarUnits);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = units.filter((u) => {
    if (filter === 'red')    return u.daysLeft < 30;
    if (filter === 'yellow') return u.daysLeft >= 30 && u.daysLeft < 60;
    if (filter === 'green')  return u.daysLeft >= 60;
    return true;
  });

  const counts = {
    red:    units.filter((u) => u.daysLeft < 30).length,
    yellow: units.filter((u) => u.daysLeft >= 30 && u.daysLeft < 60).length,
    green:  units.filter((u) => u.daysLeft >= 60).length,
  };

  const filterTabs = [
    { key: 'all',    label: `Tümü`,   count: units.length,  color: 'text-white',        activeBg: 'bg-white/10 border-white/20' },
    { key: 'red',    label: '<30 gün', count: counts.red,    color: 'text-[#FF453A]',    activeBg: 'bg-[#FF453A]/15 border-[#FF453A]/30' },
    { key: 'yellow', label: '<60 gün', count: counts.yellow, color: 'text-[#FF9F0A]',    activeBg: 'bg-[#FF9F0A]/15 border-[#FF9F0A]/30' },
    { key: 'green',  label: '<90 gün', count: counts.green,  color: 'text-[#30D158]',    activeBg: 'bg-[#30D158]/15 border-[#30D158]/30' },
  ];

  return (
    <div className="max-w-lg mx-auto min-h-screen" style={{ background: '#090B0F', paddingBottom: 'calc(120px + env(safe-area-inset-bottom, 0px))' }}>
      <PageHeader
        title="Fırsat Radarı"
        subtitle="Taahhüdü 90 gün içinde bitenler"
      />

      <div className="px-4 pt-4">
        {/* Filter Tabs */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
          {filterTabs.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key as typeof filter)}
              className={`flex-shrink-0 flex items-center gap-1.5 py-2 px-3 text-xs font-semibold rounded-xl border transition-colors ${
                filter === f.key
                  ? `${f.activeBg} ${f.color}`
                  : 'bg-transparent border-white/[0.08] text-[#8E8E93]'
              }`}
            >
              {f.label}
              <span className={`tabular font-bold ${filter === f.key ? '' : 'text-[#636366]'}`}>
                {f.count}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-28 rounded-[16px] animate-pulse" style={{ background: '#1C1C1E' }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-[16px] flex items-center justify-center mx-auto mb-4" style={{ background: '#1C1C1E' }}>
              <Radar size={32} className="text-[#8E8E93]" strokeWidth={1.5} />
            </div>
            <p className="text-[#8E8E93] text-sm">
              {filter === 'all'
                ? 'Taahhüdü yaklaşan müşteri bulunamadı'
                : 'Bu kategoride müşteri yok'}
            </p>
            <p className="text-[#636366] text-xs mt-2">
              Daire detaylarında taahhüt bitiş tarihi girin
            </p>
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-3 pb-4"
          >
            {filtered.map((u) => {
              const style = urgencyStyle(u.daysLeft);
              const waMsg = encodeURIComponent(WA_TEMPLATE(u.customerName || '', u.daysLeft));
              const waPhone = u.phone ? `90${u.phone.replace(/^0/, '')}` : '';

              return (
                <motion.div
                  key={u.id}
                  variants={itemVariants}
                  className={`rounded-[16px] border border-l-4 ${style.border} overflow-hidden`}
                  style={{ background: '#1C1C1E', borderColor: 'rgba(255,255,255,0.08)', borderWidth: '0.5px' }}
                >
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-white truncate">
                          {u.customerName || 'İsimsiz Müşteri'}
                        </p>
                        <p className="text-xs text-[#8E8E93] truncate">
                          {u.buildingName} — Daire {u.unitNumber}
                        </p>
                      </div>
                      <span className={`text-xl font-bold flex-shrink-0 tabular ${style.text}`}>
                        {style.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-[#8E8E93] mb-3 flex-wrap">
                      {u.commitmentEndDate && (
                        <span>
                          {format(parseISO(u.commitmentEndDate), 'd MMM yyyy', { locale: tr })}
                        </span>
                      )}
                      {u.currentOperator && <span>• {u.currentOperator}</span>}
                      {u.cancellationFee && (
                        <span>• Fesih: {u.cancellationFee.toLocaleString('tr-TR')} ₺</span>
                      )}
                    </div>

                    <div className="flex gap-2">
                      {u.phone && (
                        <>
                          <a
                            href={`tel:${u.phone}`}
                            className="flex-1 flex items-center justify-center gap-1.5 bg-[#30D158]/15 border border-[#30D158]/30 text-[#30D158] rounded-2xl py-2.5 text-xs font-medium"
                          >
                            <Phone size={13} strokeWidth={2} />
                            Ara
                          </a>
                          {waPhone && (
                            <a
                              href={`https://wa.me/${waPhone}?text=${waMsg}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 flex items-center justify-center gap-1.5 bg-[#0A84FF]/15 border border-[#0A84FF]/30 text-[#0A84FF] rounded-2xl py-2.5 text-xs font-medium"
                            >
                              <MessageCircle size={13} strokeWidth={2} />
                              WhatsApp
                            </a>
                          )}
                        </>
                      )}
                      <Link
                        href={`/buildings/${u.buildingId}/units/${u.id}`}
                        className="flex items-center justify-center bg-white/[0.08] border border-white/[0.1] text-[#8E8E93] rounded-2xl py-2.5 px-3 text-xs"
                      >
                        <ChevronRight size={16} strokeWidth={2} />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </div>
  );
}
