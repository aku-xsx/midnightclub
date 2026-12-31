'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { v4 as uuidv4 } from 'uuid';
import { Phone, MessageCircle, Bell, Plus, X, Check, Calendar } from 'lucide-react';
import { getDb, Unit, Reminder, UnitStatus } from '@/lib/db';
import PageHeader from '@/components/PageHeader';

const STATUS_OPTIONS: UnitStatus[] = [
  'Satış/Randevu',
  'Kart Bırakıldı',
  'Zaten Abone',
  'İstemiyor',
  'Çalınmadı',
];

const unitStatusStyle: Record<UnitStatus, { dot: string; active: string }> = {
  'Satış/Randevu': { dot: 'bg-[#30D158]', active: 'border-[#30D158]/50 bg-[#30D158]/15 text-[#30D158]' },
  'Kart Bırakıldı': { dot: 'bg-[#0A84FF]', active: 'border-[#0A84FF]/50 bg-[#0A84FF]/15 text-[#0A84FF]' },
  'Zaten Abone': { dot: 'bg-[#FF9F0A]', active: 'border-[#FF9F0A]/50 bg-[#FF9F0A]/15 text-[#FF9F0A]' },
  'İstemiyor': { dot: 'bg-[#FF453A]', active: 'border-[#FF453A]/50 bg-[#FF453A]/15 text-[#FF453A]' },
  'Çalınmadı': { dot: 'bg-[#8E8E93]', active: 'border-white/[0.08] bg-white/[0.06] text-[#8E8E93]' },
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

export default function UnitDetailPage() {
  const params = useParams();
  const router = useRouter();
  const buildingId = params.id as string;
  const unitId = params.unitId as string;

  const [unit, setUnit] = useState<Unit | null>(null);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showReminderForm, setShowReminderForm] = useState(false);
  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderBody, setReminderBody] = useState('');
  const [form, setForm] = useState<Partial<Unit>>({});

  // Reminder time state
  const [hoursToAdd, setHoursToAdd] = useState(0);
  const [daysToAdd, setDaysToAdd] = useState(0);
  const [customDateTime, setCustomDateTime] = useState('');

  const loadData = useCallback(async () => {
    try {
      const db = getDb();
      const [u, rems] = await Promise.all([
        db.units.get(unitId),
        db.reminders.where('unitId').equals(unitId).toArray(),
      ]);
      if (!u) { router.push(`/buildings/${buildingId}`); return; }
      setUnit(u);
      setForm(u);
      setReminders(rems.sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [unitId, buildingId, router]);

  useEffect(() => { loadData(); }, [loadData]);

  function updateForm(field: keyof Unit, value: string | number | undefined) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSave() {
    if (!unit) return;
    setSaving(true);
    try {
      const db = getDb();
      const now = new Date().toISOString();
      const updates = { ...form, updatedAt: now, syncStatus: 'pending' as const };
      await db.units.update(unitId, updates);
      setUnit((prev) => prev ? { ...prev, ...updates } : prev);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  }

  // Computed scheduled time
  const scheduledAt = customDateTime
    ? new Date(customDateTime)
    : (() => {
        const d = new Date();
        d.setHours(d.getHours() + hoursToAdd);
        d.setDate(d.getDate() + daysToAdd);
        return d;
      })();

  async function addReminder() {
    if (!reminderTitle.trim()) return;
    const db = getDb();
    const now = new Date().toISOString();
    const reminder: Reminder = {
      id: uuidv4(),
      unitId,
      title: reminderTitle.trim(),
      body: reminderBody.trim() || undefined,
      scheduledAt: scheduledAt.toISOString(),
      isDone: false,
      createdAt: now,
      updatedAt: now,
      syncStatus: 'pending',
    };
    await db.reminders.add(reminder);
    setReminders((prev) => [...prev, reminder].sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)));
    setReminderTitle('');
    setReminderBody('');
    setHoursToAdd(0);
    setDaysToAdd(0);
    setCustomDateTime('');
    setShowReminderForm(false);
  }

  async function toggleReminder(id: string, isDone: boolean) {
    const db = getDb();
    await db.reminders.update(id, { isDone, updatedAt: new Date().toISOString(), syncStatus: 'pending' });
    setReminders((prev) => prev.map((r) => r.id === id ? { ...r, isDone } : r));
  }

  async function deleteReminder(id: string) {
    const db = getDb();
    await db.reminders.delete(id);
    setReminders((prev) => prev.filter((r) => r.id !== id));
  }

  const hasTimeSelected = hoursToAdd > 0 || daysToAdd > 0 || customDateTime !== '';

  if (loading) {
    return (
      <div className="max-w-lg mx-auto">
        <div className="h-14 bg-white/[0.07] animate-pulse" />
        <div className="p-4 space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-14 bg-white/[0.07] rounded-[28px] animate-pulse" />)}
        </div>
      </div>
    );
  }

  if (!unit) return null;

  return (
    <div className="max-w-lg mx-auto min-h-screen" style={{ background: '#090B0F', paddingBottom: 'calc(120px + env(safe-area-inset-bottom, 0px))' }}>
      <PageHeader
        title={`Daire ${unit.unitNumber}`}
        subtitle={unit.customerName || 'Müşteri bilgisi yok'}
        showBack
        backHref={`/buildings/${buildingId}`}
      />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="px-4 pt-4 space-y-4 pb-8"
      >
        {/* Status */}
        <motion.div variants={itemVariants}>
          <label className="block text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">Durum</label>
          <div className="grid grid-cols-2 gap-2">
            {STATUS_OPTIONS.map((s) => {
              const style = unitStatusStyle[s];
              const isActive = form.status === s;
              return (
                <motion.button
                  key={s}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => updateForm('status', s)}
                  className={`flex items-center gap-2 p-3 rounded-2xl border text-sm transition-colors ${
                    isActive ? style.active : 'border-white/[0.08] bg-white/[0.05] text-[#8E8E93]'
                  }`}
                >
                  <div className={`w-3 h-3 rounded-full flex-shrink-0 ${style.dot}`} />
                  {s}
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Customer Info */}
        <motion.div variants={itemVariants} className="rounded-[16px] border p-4 space-y-3" style={{ background: '#1C1C1E', borderColor: 'rgba(255,255,255,0.08)', borderWidth: '0.5px' }}>
          <h3 className="text-xs font-semibold text-[#8E8E93] uppercase tracking-wider">Müşteri Bilgileri</h3>
          <div>
            <label className="block text-xs text-[#8E8E93] mb-1.5">Ad Soyad</label>
            <input type="text" value={form.customerName || ''} onChange={(e) => updateForm('customerName', e.target.value)}
              placeholder="Müşteri adı…"
              className="w-full rounded-2xl px-3 py-2.5 text-white text-sm placeholder-white/30 focus:outline-none transition-colors"
              style={{ background: '#1C1C1E', border: '0.5px solid rgba(255,255,255,0.08)' }} />
          </div>
          <div>
            <label className="block text-xs text-[#8E8E93] mb-1.5">Telefon</label>
            <input type="tel" value={form.phone || ''} onChange={(e) => updateForm('phone', e.target.value)}
              placeholder="05xx xxx xx xx"
              className="w-full rounded-2xl px-3 py-2.5 text-white text-sm placeholder-white/30 focus:outline-none transition-colors"
              style={{ background: '#1C1C1E', border: '0.5px solid rgba(255,255,255,0.08)' }} />
          </div>
          <div>
            <label className="block text-xs text-[#8E8E93] mb-1.5">Mevcut Operatör</label>
            <input type="text" value={form.currentOperator || ''} onChange={(e) => updateForm('currentOperator', e.target.value)}
              placeholder="Türk Telekom, Vodafone…"
              className="w-full rounded-2xl px-3 py-2.5 text-white text-sm placeholder-white/30 focus:outline-none transition-colors"
              style={{ background: '#1C1C1E', border: '0.5px solid rgba(255,255,255,0.08)' }} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#8E8E93] mb-1.5">Taahhüt Bitiş</label>
              <input type="date" value={form.commitmentEndDate || ''} onChange={(e) => updateForm('commitmentEndDate', e.target.value)}
                className="w-full rounded-2xl px-3 py-2.5 text-white text-sm focus:outline-none transition-colors"
                style={{ background: '#1C1C1E', border: '0.5px solid rgba(255,255,255,0.08)' }} />
            </div>
            <div>
              <label className="block text-xs text-[#8E8E93] mb-1.5">Kalan Ay</label>
              <input type="number" min="0" value={form.commitmentMonthsLeft ?? ''} onChange={(e) => updateForm('commitmentMonthsLeft', e.target.value ? parseInt(e.target.value) : undefined)}
                placeholder="0"
                className="w-full rounded-2xl px-3 py-2.5 text-white text-sm placeholder-white/30 focus:outline-none transition-colors"
                style={{ background: '#1C1C1E', border: '0.5px solid rgba(255,255,255,0.08)' }} />
            </div>
          </div>
          <div>
            <label className="block text-xs text-[#8E8E93] mb-1.5">Fesih Bedeli (₺)</label>
            <input type="number" min="0" value={form.cancellationFee ?? ''} onChange={(e) => updateForm('cancellationFee', e.target.value ? parseFloat(e.target.value) : undefined)}
              placeholder="0"
              className="w-full rounded-2xl px-3 py-2.5 text-white text-sm placeholder-white/30 focus:outline-none transition-colors"
              style={{ background: '#1C1C1E', border: '0.5px solid rgba(255,255,255,0.08)' }} />
          </div>
          <div>
            <label className="block text-xs text-[#8E8E93] mb-1.5">Notlar</label>
            <textarea value={form.notes || ''} onChange={(e) => updateForm('notes', e.target.value)}
              placeholder="Ek notlar…" rows={2}
              className="w-full rounded-2xl px-3 py-2.5 text-white text-sm placeholder-white/30 focus:outline-none transition-colors resize-none"
              style={{ background: '#1C1C1E', border: '0.5px solid rgba(255,255,255,0.08)' }} />
          </div>
        </motion.div>

        {/* Phone Actions */}
        {unit.phone && (
          <motion.div variants={itemVariants} className="flex gap-3">
            <a href={`tel:${unit.phone}`}
              className="flex-1 flex items-center justify-center gap-2 bg-[#30D158]/15 border border-[#30D158]/30 text-[#30D158] rounded-2xl py-3.5 text-sm font-medium">
              <Phone size={16} strokeWidth={2} />
              Ara
            </a>
            <a href={`https://wa.me/90${unit.phone?.replace(/^0/, '')}`} target="_blank" rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 bg-[#0A84FF]/15 border border-[#0A84FF]/30 text-[#0A84FF] rounded-2xl py-3.5 text-sm font-medium">
              <MessageCircle size={16} strokeWidth={2} />
              WhatsApp
            </a>
          </motion.div>
        )}

        {/* Save Button */}
        <motion.button
          variants={itemVariants}
          whileTap={{ scale: 0.97 }}
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-[#0A84FF]/90 backdrop-blur-xl disabled:bg-white/[0.08] disabled:text-white/30 text-white font-semibold h-14 rounded-2xl transition-colors border border-[#0A84FF]/20"
        >
          {saving ? 'Kaydediliyor…' : 'Kaydet'}
        </motion.button>

        {/* Reminders */}
        <motion.div variants={itemVariants}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold text-[#8E8E93] uppercase tracking-wider flex items-center gap-2">
              <Bell size={12} strokeWidth={2} />
              Hatırlatmalar
            </h3>
            <button onClick={() => setShowReminderForm(!showReminderForm)}
              className="flex items-center gap-1 text-xs text-[#0A84FF] px-3 py-1.5 bg-[#0A84FF]/10 rounded-lg">
              <Plus size={12} strokeWidth={2.5} />
              Ekle
            </button>
          </div>

          {showReminderForm && (
            <div className="rounded-[16px] border p-4 mb-3 space-y-3" style={{ background: '#1C1C1E', borderColor: 'rgba(255,255,255,0.08)', borderWidth: '0.5px' }}>
              <input type="text" value={reminderTitle} onChange={(e) => setReminderTitle(e.target.value)}
                placeholder="Hatırlatma başlığı…"
                className="w-full rounded-2xl px-3 py-2.5 text-white text-sm placeholder-white/30 focus:outline-none transition-colors"
                style={{ background: '#1C1C1E', border: '0.5px solid rgba(255,255,255,0.08)' }} />
              <input type="text" value={reminderBody} onChange={(e) => setReminderBody(e.target.value)}
                placeholder="Açıklama (opsiyonel)…"
                className="w-full rounded-2xl px-3 py-2.5 text-white text-sm placeholder-white/30 focus:outline-none transition-colors"
                style={{ background: '#1C1C1E', border: '0.5px solid rgba(255,255,255,0.08)' }} />

              {/* Quick time buttons */}
              <div className="flex gap-2">
                {/* +1 Saat - birikimli */}
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => { setHoursToAdd(h => h + 1); setCustomDateTime(''); }}
                  className={`flex-1 py-2.5 rounded-2xl border text-sm font-medium transition-colors ${
                    hoursToAdd > 0
                      ? 'bg-[#0A84FF]/[0.15] border-[#0A84FF]/30 text-[#0A84FF]'
                      : 'border-white/[0.08] text-white/60'
                  }`}
                >
                  {hoursToAdd > 0 ? `+${hoursToAdd} Saat` : '+1 Saat'}
                </motion.button>

                {/* +1 Gün - birikimli */}
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => { setDaysToAdd(d => d + 1); setCustomDateTime(''); }}
                  className={`flex-1 py-2.5 rounded-2xl border text-sm font-medium transition-colors ${
                    daysToAdd > 0
                      ? 'bg-[#30D158]/[0.15] border-[#30D158]/30 text-[#30D158]'
                      : 'border-white/[0.08] text-white/60'
                  }`}
                >
                  {daysToAdd > 0 ? `+${daysToAdd} Gün` : '+1 Gün'}
                </motion.button>

                {/* Takvim - datetime-local */}
                <label className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-2xl border text-sm font-medium cursor-pointer transition-colors ${
                  customDateTime
                    ? 'bg-[#FF9F0A]/[0.15] border-[#FF9F0A]/30 text-[#FF9F0A]'
                    : 'border-white/[0.08] text-white/60'
                }`}>
                  <Calendar size={14} strokeWidth={2} />
                  {customDateTime
                    ? format(new Date(customDateTime), 'dd MMM HH:mm', { locale: tr })
                    : 'Takvim'}
                  <input
                    type="datetime-local"
                    className="sr-only"
                    onChange={(e) => {
                      setCustomDateTime(e.target.value);
                      setHoursToAdd(0);
                      setDaysToAdd(0);
                    }}
                  />
                </label>
              </div>

              {/* Reset buttons */}
              {(hoursToAdd > 0 || daysToAdd > 0) && (
                <button
                  onClick={() => { setHoursToAdd(0); setDaysToAdd(0); setCustomDateTime(''); }}
                  className="text-xs text-white/40 underline"
                >
                  Sıfırla
                </button>
              )}

              {/* Preview */}
              {hasTimeSelected && (
                <p className="text-xs text-[#8E8E93] rounded-xl px-3 py-2" style={{ background: '#22262F' }}>
                  ⏰ {format(scheduledAt, "d MMM yyyy HH:mm", { locale: tr })}&apos;da hatırlatılacak
                </p>
              )}

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={addReminder}
                disabled={!reminderTitle.trim()}
                className="w-full bg-[#0A84FF]/90 backdrop-blur-xl disabled:bg-white/[0.08] disabled:text-white/30 text-white font-semibold py-3 rounded-2xl transition-colors border border-[#0A84FF]/20 text-sm"
              >
                Hatırlatıcı Kaydet
              </motion.button>
            </div>
          )}

          {reminders.length === 0 ? (
            <p className="text-sm text-[#636366] text-center py-4">Henüz hatırlatma yok</p>
          ) : (
            <div className="rounded-[16px] border overflow-hidden" style={{ background: '#1C1C1E', borderColor: 'rgba(255,255,255,0.08)', borderWidth: '0.5px' }}>
              {reminders.map((r, idx) => (
                <div key={r.id} className={`flex items-start gap-3 px-4 py-3 ${r.isDone ? 'opacity-50' : ''} ${idx < reminders.length - 1 ? 'border-b border-white/[0.08]' : ''}`}>
                  <button onClick={() => toggleReminder(r.id, !r.isDone)}
                    className={`mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 transition-colors flex items-center justify-center ${r.isDone ? 'bg-[#30D158] border-[#30D158]' : 'border-[#636366] hover:border-[#30D158]'}`}>
                    {r.isDone && <Check size={10} strokeWidth={3} className="text-white" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${r.isDone ? 'line-through text-[#636366]' : 'text-white'}`}>{r.title}</p>
                    {r.body && <p className="text-xs text-[#8E8E93] truncate">{r.body}</p>}
                    <p className="text-xs text-[#636366] mt-0.5">
                      {format(new Date(r.scheduledAt), 'd MMM yyyy HH:mm', { locale: tr })}
                    </p>
                  </div>
                  <button onClick={() => deleteReminder(r.id)} className="text-[#636366] hover:text-[#FF453A] p-1">
                    <X size={14} strokeWidth={2} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
