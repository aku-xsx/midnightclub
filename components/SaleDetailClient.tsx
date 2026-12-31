'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Pencil, Trash2, Phone, MessageCircle, X } from 'lucide-react';
import { getDb, Sale, InstallStatus } from '@/lib/db';
import PageHeader from '@/components/PageHeader';

const installStatuses: InstallStatus[] = [
  'Randevu Alındı',
  'Kurulum Bekliyor',
  'Kuruldu/Aktif',
  'İptal',
];

const installStatusStyle: Record<InstallStatus, string> = {
  'Randevu Alındı':  'bg-[#0A84FF]/15 border-[#0A84FF]/30 text-[#0A84FF]',
  'Kurulum Bekliyor':'bg-[#FF9F0A]/15 border-[#FF9F0A]/30 text-[#FF9F0A]',
  'Kuruldu/Aktif':   'bg-[#30D158]/15 border-[#30D158]/30 text-[#30D158]',
  'İptal':           'bg-[#FF453A]/15 border-[#FF453A]/30 text-[#FF453A]',
};

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.04 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 420, damping: 32 },
  },
};

export default function SaleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const saleId = params.id as string;

  const [sale, setSale] = useState<Sale | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<Sale>>({});

  const loadData = useCallback(async () => {
    try {
      const db = getDb();
      const s = await db.sales.get(saleId);
      if (!s) { router.push('/sales'); return; }
      setSale(s);
      setForm(s);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [saleId, router]);

  useEffect(() => { loadData(); }, [loadData]);

  function updateForm(field: keyof Sale, value: string | number | undefined) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSave() {
    if (!sale) return;
    setSaving(true);
    try {
      const db = getDb();
      const now = new Date().toISOString();
      const updates = { ...form, updatedAt: now, syncStatus: 'pending' as const };
      await db.sales.update(saleId, updates);
      setSale((prev) => prev ? { ...prev, ...updates } : prev);
      setEditing(false);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm('Bu satışı silmek istediğinizden emin misiniz?')) return;
    const db = getDb();
    await db.sales.delete(saleId);
    router.push('/sales');
  }

  if (loading) {
    return (
      <div className="max-w-lg mx-auto">
        <div className="h-14 animate-pulse" style={{ background: '#1C1C1E' }} />
        <div className="p-4 space-y-3">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-14 rounded-[16px] animate-pulse" style={{ background: '#1C1C1E' }} />)}
        </div>
      </div>
    );
  }

  if (!sale) return null;

  const inputCls = 'w-full rounded-2xl px-3 py-2.5 text-white text-sm focus:outline-none transition-colors';
  const inputStyle: React.CSSProperties = { background: '#1C1C1E', border: '0.5px solid rgba(255,255,255,0.08)' };

  return (
    <div className="max-w-lg mx-auto min-h-screen" style={{ background: '#090B0F', paddingBottom: 'calc(120px + env(safe-area-inset-bottom, 0px))' }}>
      <PageHeader
        title={sale.fullName || 'Satış Detayı'}
        subtitle={sale.phone || sale.locId || ''}
        showBack
        backHref="/sales"
      />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="px-4 pt-4 pb-8 space-y-4"
      >
        {/* Status Badge */}
        <motion.div
          variants={itemVariants}
          className={`border rounded-2xl p-3 text-center font-semibold text-sm ${installStatusStyle[sale.installStatus]}`}
        >
          {sale.installStatus}
        </motion.div>

        {/* Action Buttons */}
        <motion.div variants={itemVariants} className="flex gap-3">
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => setEditing(!editing)}
            className="flex-1 flex items-center justify-center gap-2 bg-[#0A84FF]/15 border border-[#0A84FF]/30 text-[#0A84FF] rounded-2xl py-3 text-sm font-medium"
          >
            {editing ? <><X size={15} strokeWidth={2} /> İptal</> : <><Pencil size={15} strokeWidth={2} /> Düzenle</>}
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={handleDelete}
            className="flex items-center justify-center gap-2 bg-[#FF453A]/15 border border-[#FF453A]/30 text-[#FF453A] rounded-2xl py-3 px-4 text-sm font-medium"
          >
            <Trash2 size={15} strokeWidth={2} />
            Sil
          </motion.button>
        </motion.div>

        {/* Phone Actions */}
        {sale.phone && (
          <motion.div variants={itemVariants} className="flex gap-3">
            <a href={`tel:${sale.phone}`}
              className="flex-1 flex items-center justify-center gap-2 bg-[#30D158]/15 border border-[#30D158]/30 text-[#30D158] rounded-2xl py-3 text-sm font-medium">
              <Phone size={15} strokeWidth={2} />
              Ara
            </a>
            <a href={`https://wa.me/90${sale.phone.replace(/^0/, '')}`} target="_blank" rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 bg-[#0A84FF]/15 border border-[#0A84FF]/30 text-[#0A84FF] rounded-2xl py-3 text-sm font-medium">
              <MessageCircle size={15} strokeWidth={2} />
              WhatsApp
            </a>
          </motion.div>
        )}

        {editing ? (
          <motion.div variants={itemVariants} className="space-y-3">
            <Field label="Ad Soyad">
              <input type="text" value={form.fullName || ''} onChange={(e) => updateForm('fullName', e.target.value)} className={inputCls} style={inputStyle} />
            </Field>
            <Field label="TC Kimlik No">
              <input type="text" maxLength={11} value={form.tcNo || ''} onChange={(e) => updateForm('tcNo', e.target.value)} className={inputCls} style={inputStyle} />
            </Field>
            <Field label="Baba Adı">
              <input type="text" value={form.fatherName || ''} onChange={(e) => updateForm('fatherName', e.target.value)} className={inputCls} style={inputStyle} />
            </Field>
            <Field label="Doğum Tarihi">
              <input type="date" value={form.birthDate || ''} onChange={(e) => updateForm('birthDate', e.target.value)} className={inputCls} style={inputStyle} />
            </Field>
            <Field label="Telefon">
              <input type="tel" value={form.phone || ''} onChange={(e) => updateForm('phone', e.target.value)} className={inputCls} style={inputStyle} />
            </Field>
            <Field label="Adres">
              <textarea value={form.address || ''} onChange={(e) => updateForm('address', e.target.value)} rows={2} className={`${inputCls} resize-none`} style={inputStyle} />
            </Field>
            <Field label="LOC ID">
              <input type="text" value={form.locId || ''} onChange={(e) => updateForm('locId', e.target.value)} className={inputCls} style={inputStyle} />
            </Field>
            <Field label="Kampanya">
              <input type="text" value={form.campaignName || ''} onChange={(e) => updateForm('campaignName', e.target.value)} className={inputCls} style={inputStyle} />
            </Field>
            <Field label="Satıcı">
              <input type="text" value={form.sellerName || ''} onChange={(e) => updateForm('sellerName', e.target.value)} className={inputCls} style={inputStyle} />
            </Field>
            <Field label="Satış Tarihi">
              <input type="date" value={form.saleDate || ''} onChange={(e) => updateForm('saleDate', e.target.value)} className={inputCls} style={inputStyle} />
            </Field>
            <Field label="Taahhüt (Ay)">
              <input type="number" min="0" value={form.commitmentMonths ?? ''} onChange={(e) => updateForm('commitmentMonths', e.target.value ? parseInt(e.target.value) : undefined)} className={inputCls} style={inputStyle} />
            </Field>
            <Field label="Kurulum Durumu">
              <div className="grid grid-cols-2 gap-2">
                {installStatuses.map((s) => (
                  <button key={s} type="button" onClick={() => updateForm('installStatus', s)}
                    className={`py-2 px-3 rounded-2xl border text-xs font-medium transition-colors ${
                      form.installStatus === s ? installStatusStyle[s] : 'border-white/[0.08] text-[#8E8E93]'
                    }`}>
                    {s}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Ek Notlar">
              <textarea value={form.extraNotes || ''} onChange={(e) => updateForm('extraNotes', e.target.value)} rows={3} className={`${inputCls} resize-none`} style={inputStyle} />
            </Field>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleSave}
              disabled={saving}
              className="w-full bg-[#0A84FF]/90 backdrop-blur-xl disabled:bg-white/[0.08] disabled:text-white/30 text-white font-semibold h-14 rounded-2xl transition-colors border border-[#0A84FF]/20"
            >
              {saving ? 'Kaydediliyor…' : 'Kaydet'}
            </motion.button>
          </motion.div>
        ) : (
          <motion.div variants={itemVariants} className="rounded-[16px] border overflow-hidden" style={{ background: '#1C1C1E', borderColor: 'rgba(255,255,255,0.08)', borderWidth: '0.5px' }}>
            <InfoRow label="Ad Soyad" value={sale.fullName} />
            <InfoRow label="TC Kimlik No" value={sale.tcNo} />
            <InfoRow label="Baba Adı" value={sale.fatherName} />
            <InfoRow label="Doğum Tarihi" value={sale.birthDate ? format(new Date(sale.birthDate), 'd MMMM yyyy', { locale: tr }) : undefined} />
            <InfoRow label="Telefon" value={sale.phone} />
            <InfoRow label="Adres" value={sale.address} />
            <InfoRow label="LOC ID" value={sale.locId} />
            <InfoRow label="Kampanya" value={sale.campaignName} />
            <InfoRow label="Satıcı" value={sale.sellerName} />
            <InfoRow label="Satış Tarihi" value={sale.saleDate ? format(new Date(sale.saleDate), 'd MMMM yyyy', { locale: tr }) : undefined} />
            <InfoRow label="Taahhüt" value={sale.commitmentMonths ? `${sale.commitmentMonths} ay` : undefined} />
            <InfoRow label="Ek Notlar" value={sale.extraNotes} />
            <InfoRow label="Oluşturulma" value={format(new Date(sale.createdAt), 'd MMM yyyy HH:mm', { locale: tr })} isLast />
          </motion.div>
        )}

        {sale.rawText && (
          <motion.details variants={itemVariants} className="rounded-[16px] border" style={{ background: '#1C1C1E', borderColor: 'rgba(255,255,255,0.08)', borderWidth: '0.5px' }}>
            <summary className="px-4 py-3 text-xs font-semibold text-[#8E8E93] uppercase tracking-wider cursor-pointer">
              Ham Metin
            </summary>
            <pre className="px-4 pb-4 text-xs text-[#636366] whitespace-pre-wrap font-mono leading-relaxed">
              {sale.rawText}
            </pre>
          </motion.details>
        )}
      </motion.div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs text-[#8E8E93] mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function InfoRow({ label, value, isLast }: { label: string; value?: string; isLast?: boolean }) {
  if (!value) return null;
  return (
    <div className={`flex items-start gap-3 px-4 py-3 ${!isLast ? 'border-b border-white/[0.08]' : ''}`}>
      <span className="text-xs text-[#8E8E93] w-28 flex-shrink-0 pt-0.5">{label}</span>
      <span className="text-sm text-white flex-1">{value}</span>
    </div>
  );
}
