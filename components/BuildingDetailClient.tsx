'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Pencil, Trash2, ChevronRight } from 'lucide-react';
import { getDb, Building, Unit, UnitStatus } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import PageHeader from '@/components/PageHeader';
import IOSBottomSheet from '@/components/IOSBottomSheet';

const STATUS_OPTIONS: UnitStatus[] = [
  'Satış/Randevu',
  'Kart Bırakıldı',
  'Zaten Abone',
  'İstemiyor',
  'Çalınmadı',
];

const unitStatusStyle: Record<UnitStatus, { cell: string; dot: string; badge: string }> = {
  'Satış/Randevu': {
    cell:  'bg-[#30D158]/[0.15] border-[#30D158]/[0.25] text-[#30D158]',
    dot:   'bg-[#30D158]',
    badge: 'bg-[#30D158]/15 text-[#30D158] border-[#30D158]/30',
  },
  'Kart Bırakıldı': {
    cell:  'bg-[#0A84FF]/[0.15] border-[#0A84FF]/[0.25] text-[#0A84FF]',
    dot:   'bg-[#0A84FF]',
    badge: 'bg-[#0A84FF]/15 text-[#0A84FF] border-[#0A84FF]/30',
  },
  'Zaten Abone': {
    cell:  'bg-[#FF9F0A]/[0.15] border-[#FF9F0A]/[0.25] text-[#FF9F0A]',
    dot:   'bg-[#FF9F0A]',
    badge: 'bg-[#FF9F0A]/15 text-[#FF9F0A] border-[#FF9F0A]/30',
  },
  'İstemiyor': {
    cell:  'bg-[#FF453A]/[0.15] border-[#FF453A]/[0.25] text-[#FF453A]',
    dot:   'bg-[#FF453A]',
    badge: 'bg-[#FF453A]/15 text-[#FF453A] border-[#FF453A]/30',
  },
  'Çalınmadı': {
    cell:  'bg-white/[0.06] border-white/[0.08] text-[#8E8E93]',
    dot:   'bg-[#8E8E93]',
    badge: 'bg-white/[0.06] text-[#8E8E93] border-white/[0.08]',
  },
};

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.03 } },
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { type: 'spring' as const, stiffness: 420, damping: 32 },
  },
};

export default function BuildingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const buildingId = params.id as string;

  const [building, setBuilding] = useState<Building | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [showStatusPicker, setShowStatusPicker] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const db = getDb();
      const [b, u] = await Promise.all([
        db.buildings.get(buildingId),
        db.units.where('buildingId').equals(buildingId).toArray(),
      ]);
      if (!b) { router.push('/buildings'); return; }
      setBuilding(b);
      setUnits(u);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [buildingId, router]);

  useEffect(() => { loadData(); }, [loadData]);

  const unitMap = new Map(units.map((u) => [u.unitNumber, u]));

  async function handleUnitTap(unitNumber: string) {
    const existing = unitMap.get(unitNumber);
    if (existing) {
      setSelectedUnit(existing);
    } else {
      const db = getDb();
      const now = new Date().toISOString();
      const newUnit: Unit = {
        id: uuidv4(),
        buildingId,
        unitNumber,
        status: 'Çalınmadı',
        createdAt: now,
        updatedAt: now,
        syncStatus: 'pending',
      };
      await db.units.add(newUnit);
      setUnits((prev) => [...prev, newUnit]);
      setSelectedUnit(newUnit);
    }
    setShowStatusPicker(true);
  }

  async function handleStatusChange(status: UnitStatus) {
    if (!selectedUnit) return;
    const db = getDb();
    const now = new Date().toISOString();
    await db.units.update(selectedUnit.id, { status, updatedAt: now, syncStatus: 'pending' });
    setUnits((prev) => prev.map((u) => (u.id === selectedUnit.id ? { ...u, status } : u)));
    setShowStatusPicker(false);
    setSelectedUnit(null);
  }

  async function handleDelete() {
    if (!building) return;
    if (!confirm(`"${building.name}" binasını ve tüm dairelerini silmek istediğinizden emin misiniz?`)) return;
    setDeleting(true);
    try {
      const db = getDb();
      await db.units.bulkDelete(units.map((u) => u.id));
      await db.buildings.delete(buildingId);
      router.push('/buildings');
    } catch (e) {
      console.error(e);
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-lg mx-auto">
        <div className="h-14 bg-[#1C1C1E] animate-pulse" />
        <div className="p-4 space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-[#1C1C1E] rounded-[22px] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!building) return null;

  const unitCount = building.unitCount;
  const unitNumbers = Array.from({ length: unitCount }, (_, i) =>
    String(i + 1).padStart(2, '0')
  );

  const statusCounts = STATUS_OPTIONS.reduce<Record<string, number>>((acc, s) => {
    acc[s] = units.filter((u) => u.status === s).length;
    return acc;
  }, {});

  return (
    <div className="max-w-lg mx-auto min-h-screen" style={{ background: '#090B0F', paddingBottom: 'calc(120px + env(safe-area-inset-bottom, 0px))' }}>
      <PageHeader
        title={building.name}
        subtitle={building.address || building.locId || ''}
        showBack
        backHref="/buildings"
        action={
          <Link
            href={`/buildings/${buildingId}/edit`}
            className="text-[#0A84FF] text-sm font-medium"
          >
            Düzenle
          </Link>
        }
      />

      <div className="px-4 pt-4">
        {/* Building Info Card */}
        <div className="rounded-[16px] border p-4 mb-4" style={{ background: '#1C1C1E', borderColor: 'rgba(255,255,255,0.08)', borderWidth: '0.5px' }}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#8E8E93] uppercase tracking-wider">
              Bina Bilgileri
            </span>
            <div className="flex gap-2">
              <Link
                href={`/buildings/${buildingId}/edit`}
                className="flex items-center gap-1 text-xs text-[#0A84FF] px-2.5 py-1 rounded-lg bg-[#0A84FF]/10"
              >
                <Pencil size={12} strokeWidth={2} />
                Düzenle
              </Link>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-1 text-xs text-[#FF453A] px-2.5 py-1 rounded-lg bg-[#FF453A]/10"
              >
                <Trash2 size={12} strokeWidth={2} />
                Sil
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-[#8E8E93] text-xs">Altyapı</span>
              <p className="text-white font-medium">{building.infraTag}</p>
            </div>
            <div>
              <span className="text-[#8E8E93] text-xs">Daire Sayısı</span>
              <p className="text-white font-medium">{building.unitCount}</p>
            </div>
            {building.locId && (
              <div>
                <span className="text-[#8E8E93] text-xs">LOC ID</span>
                <p className="text-white font-medium">{building.locId}</p>
              </div>
            )}
            {building.notes && (
              <div className="col-span-2">
                <span className="text-[#8E8E93] text-xs">Notlar</span>
                <p className="text-white text-sm">{building.notes}</p>
              </div>
            )}
          </div>
        </div>

        {/* Status Summary */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
          {STATUS_OPTIONS.map((s) => {
            const style = unitStatusStyle[s];
            return (
              <div
                key={s}
                className="flex-shrink-0 bg-[#1C1C1E] border border-white/[0.08] rounded-2xl px-3 py-2 text-center min-w-[80px]"
              >
                <div className={`w-3 h-3 rounded-full mx-auto mb-1 ${style.dot}`} />
                <p className="text-xs font-bold text-white tabular">{statusCounts[s]}</p>
                <p className="text-[9px] text-[#8E8E93] leading-tight">{s}</p>
              </div>
            );
          })}
        </div>

        {/* Unit Grid */}
        <div className="mb-4">
          <h2 className="text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-3">
            Daire Matrisi
          </h2>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-5 gap-2"
          >
            {unitNumbers.map((num) => {
              const unit = unitMap.get(num);
              const status = unit?.status || 'Çalınmadı';
              const style = unitStatusStyle[status];
              return (
                <motion.button
                  key={num}
                  variants={itemVariants}
                  whileTap={{ scale: 0.92 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  onClick={() => handleUnitTap(num)}
                  className={`relative aspect-square w-full rounded-[18px] flex flex-col items-center justify-center gap-0.5 border ${style.cell}`}
                >
                  <span className="text-xs font-bold drop-shadow leading-none">{num}</span>
                  {unit?.customerName && (
                    <span className="text-[8px] leading-none px-0.5 truncate w-full text-center opacity-80">
                      {unit.customerName.split(' ')[0]}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </motion.div>
        </div>

        {/* Legend */}
        <div className="rounded-[16px] border p-4 mb-4" style={{ background: '#1C1C1E', borderColor: 'rgba(255,255,255,0.08)', borderWidth: '0.5px' }}>
          <p className="text-xs font-semibold text-[#8E8E93] mb-2">Renk Kodu</p>
          <div className="grid grid-cols-2 gap-1.5">
            {STATUS_OPTIONS.map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-sm flex-shrink-0 ${unitStatusStyle[s].dot}`} />
                <span className="text-xs text-[#8E8E93]">{s}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Units with customer info */}
        {units.filter((u) => u.customerName || u.phone).length > 0 && (
          <div className="mb-4">
            <h2 className="text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-3">
              Müşteri Kayıtları
            </h2>
            <div className="rounded-[16px] border overflow-hidden" style={{ background: '#1C1C1E', borderColor: 'rgba(255,255,255,0.08)', borderWidth: '0.5px' }}>
              {units
                .filter((u) => u.customerName || u.phone)
                .sort((a, b) => a.unitNumber.localeCompare(b.unitNumber))
                .map((u, idx, arr) => (
                  <Link
                    key={u.id}
                    href={`/buildings/${buildingId}/units/${u.id}`}
                    className={`flex items-center gap-3 px-4 py-3 active:bg-white/5 ${
                      idx < arr.length - 1 ? 'border-b border-white/[0.08]' : ''
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0 ${unitStatusStyle[u.status].badge} border`}
                    >
                      {u.unitNumber}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {u.customerName || 'İsimsiz'}
                      </p>
                      <p className="text-xs text-[#8E8E93]">{u.phone || '—'}</p>
                    </div>
                    <ChevronRight size={16} className="text-[#8E8E93]" strokeWidth={2} />
                  </Link>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Status Picker Bottom Sheet */}
      <IOSBottomSheet
        isOpen={showStatusPicker}
        onClose={() => { setShowStatusPicker(false); setSelectedUnit(null); }}
        title={selectedUnit ? `Daire ${selectedUnit.unitNumber} — Durum Seç` : ''}
      >
        <div className="flex flex-col max-h-[60vh]">
          <div className="overflow-y-auto flex-1 space-y-1.5 pb-1">
            {STATUS_OPTIONS.map((s) => {
              const style = unitStatusStyle[s];
              const isSelected = selectedUnit?.status === s;
              return (
                <motion.button
                  key={s}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleStatusChange(s)}
                  className={`w-full flex items-center gap-3 py-2.5 px-3.5 rounded-2xl border transition-colors ${
                    isSelected
                      ? `${style.badge} border-opacity-50`
                      : 'border-white/[0.08] bg-white/[0.05]'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full flex-shrink-0 ${style.dot}`} />
                  <span className={`text-sm font-medium ${isSelected ? '' : 'text-white'}`}>{s}</span>
                  {isSelected && (
                    <span className="ml-auto text-xs font-semibold">✓ Mevcut</span>
                  )}
                </motion.button>
              );
            })}
          </div>
          {selectedUnit && (
            <div className="border-t border-white/[0.08] pt-3 pb-2 flex gap-2">
              <Link
                href={`/buildings/${buildingId}/units/${selectedUnit.id}`}
                onClick={() => setShowStatusPicker(false)}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#0A84FF]/[0.15] backdrop-blur-xl border border-[#0A84FF]/30 text-[#0A84FF] text-sm font-semibold"
              >
                Detay
                <ChevronRight size={16} strokeWidth={2} />
              </Link>
            </div>
          )}
        </div>
      </IOSBottomSheet>
    </div>
  );
}
