'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { v4 as uuidv4 } from 'uuid';
import { Zap, Check } from 'lucide-react';
import { getDb, InstallStatus } from '@/lib/db';
import { parseSaleText } from '@/lib/parser';
import PageHeader from '@/components/PageHeader';

const installStatuses: InstallStatus[] = [
  'Randevu Alındı',
  'Kurulum Bekliyor',
  'Kuruldu/Aktif',
  'İptal',
];

const installStatusStyle: Record<InstallStatus, string> = {
  'Randevu Alındı':  'bg-[#0A84FF]/15 text-[#0A84FF] border-[#0A84FF]/30',
  'Kurulum Bekliyor':'bg-[#FF9F0A]/15 text-[#FF9F0A] border-[#FF9F0A]/30',
  'Kuruldu/Aktif':   'bg-[#30D158]/15 text-[#30D158] border-[#30D158]/30',
  'İptal':           'bg-[#FF453A]/15 text-[#FF453A] border-[#FF453A]/30',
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

export default function NewSalePage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [rawText, setRawText] = useState('');
  const [parsed, setParsed] = useState(false);
  const [parsedFields, setParsedFields] = useState<Set<string>>(new Set());
  const [form, setForm] = useState({
    fullName: '',
    tcNo: '',
    fatherName: '',
    birthDate: '',
    address: '',
    locId: '',
    campaignName: '',
    sellerName: '',
    saleDate: '',
    phone: '',
    installStatus: 'Randevu Alındı' as InstallStatus,
    commitmentMonths: '24',
    extraNotes: '',
  });

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleParse() {
    if (!rawText.trim()) return;
    const result = parseSaleText(rawText);
    const newParsed = new Set<string>();
    setForm((prev) => {
      const next = { ...prev };
      const fields: (keyof typeof result)[] = ['fullName', 'tcNo', 'fatherName', 'birthDate', 'address', 'locId', 'campaignName', 'sellerName', 'saleDate', 'phone'];
      fields.forEach((f) => {
        if (result[f]) {
          (next as Record<string, string>)[f] = result[f] as string;
          newParsed.add(f);
        }
      });
      return next;
    });
    setParsedFields(newParsed);
    setParsed(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const db = getDb();
      const now = new Date().toISOString();
      const id = uuidv4();
      await db.sales.add({
        id,
        rawText: rawText.trim() || undefined,
        fullName: form.fullName.trim() || undefined,
        tcNo: form.tcNo.trim() || undefined,
        fatherName: form.fatherName.trim() || undefined,
        birthDate: form.birthDate || undefined,
        address: form.address.trim() || undefined,
        locId: form.locId.trim() || undefined,
        campaignName: form.campaignName.trim() || undefined,
        sellerName: form.sellerName.trim() || undefined,
        saleDate: form.saleDate || undefined,
        phone: form.phone.trim() || undefined,
        installStatus: form.installStatus,
        commitmentMonths: form.commitmentMonths ? parseInt(form.commitmentMonths) : undefined,
        extraNotes: form.extraNotes.trim() || undefined,
        createdAt: now,
        updatedAt: now,
        syncStatus: 'pending',
      });
      router.push(`/sales/${id}`);
    } catch (e) {
      console.error(e);
      setSaving(false);
    }
  }

  function inputClass(field: string) {
    const base = 'w-full border rounded-2xl px-4 py-3 text-white text-sm focus:outline-none transition-colors placeholder-white/30';
    if (parsed && parsedFields.has(field)) {
      return `${base} bg-[#30D158]/10 border-[#30D158]/40`;
    }
    return `${base}`;
  }

  function inputStyle(field: string): React.CSSProperties {
    if (parsed && parsedFields.has(field)) return {};
    return { background: '#1C1C1E', borderColor: 'rgba(255,255,255,0.07)' };
  }

  return (
    <div className="max-w-lg mx-auto min-h-screen" style={{ background: '#090B0F', paddingBottom: 'calc(120px + env(safe-area-inset-bottom, 0px))' }}>
      <PageHeader
        title="Yeni Satış"
        showBack
        backHref="/sales"
        action={
          <Link href="/sales" className="text-[#0A84FF] text-sm font-medium">
            İptal
          </Link>
        }
      />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="px-4 pt-4 pb-8 space-y-5"
      >
        {/* Paragraph Parser */}
        <motion.div variants={itemVariants} className="rounded-[16px] border p-4 " style={{ background: '#1C1C1E', borderColor: 'rgba(255,255,255,0.07)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.10)' }}>
          <h3 className="text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-3">
            Paragraf Yapıştır — Otomatik Doldur
          </h3>
          <textarea
            value={rawText}
            onChange={(e) => { setRawText(e.target.value); setParsed(false); setParsedFields(new Set()); }}
            placeholder={`Satış paragrafını buraya yapıştırın…\n\nÖrn:\nAd Soyad: Ahmet Yılmaz\nTC: 12345678901\nTelefon: 05321234567\nLOC ID: LOC-98765`}
            rows={5}
            className="w-full rounded-2xl px-4 py-3 text-white text-sm placeholder-white/30 focus:outline-none transition-colors resize-none font-mono"
            style={{ background: '#22262F', border: '1px solid rgba(255,255,255,0.07)' }}
          />
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={handleParse}
            disabled={!rawText.trim()}
            className={`mt-3 w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-semibold transition-colors ${
              parsed
                ? 'bg-[#30D158]/15 border border-[#30D158]/30 text-[#30D158]'
                : 'bg-[#0A84FF]/90 backdrop-blur-xl border border-[#0A84FF]/20 disabled:bg-white/[0.08] disabled:text-white/30 disabled:border-white/[0.1] text-white'
            }`}
          >
            {parsed ? (
              <>
                <Check size={16} strokeWidth={2.5} />
                Ayrıştırıldı — Tekrar Ayrıştır
              </>
            ) : (
              <>
                <Zap size={16} strokeWidth={2} />
                Otomatik Ayrıştır
              </>
            )}
          </motion.button>
        </motion.div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">Ad Soyad</label>
              <input type="text" value={form.fullName} onChange={(e) => update('fullName', e.target.value)}
                placeholder="Ad Soyad" className={inputClass('fullName')} style={inputStyle('fullName')} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">TC Kimlik No</label>
              <input type="text" maxLength={11} value={form.tcNo} onChange={(e) => update('tcNo', e.target.value)}
                placeholder="11 haneli TC" className={inputClass('tcNo')} style={inputStyle('tcNo')} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">Baba Adı</label>
              <input type="text" value={form.fatherName} onChange={(e) => update('fatherName', e.target.value)}
                placeholder="Baba adı" className={inputClass('fatherName')} style={inputStyle('fatherName')} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">Doğum Tarihi</label>
              <input type="date" value={form.birthDate} onChange={(e) => update('birthDate', e.target.value)}
                className={inputClass('birthDate')} style={inputStyle('birthDate')} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">Telefon</label>
              <input type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)}
                placeholder="05xx xxx xx xx" className={inputClass('phone')} style={inputStyle('phone')} />
            </div>
          </motion.div>

          <motion.div variants={itemVariants}>
            <label className="block text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">Adres</label>
            <textarea value={form.address} onChange={(e) => update('address', e.target.value)}
              placeholder="Kurulum adresi…" rows={2}
              className={`${inputClass('address')} resize-none`} style={inputStyle('address')} />
          </motion.div>

          <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">LOC ID</label>
              <input type="text" value={form.locId} onChange={(e) => update('locId', e.target.value)}
                placeholder="LOC-XXXXX" className={inputClass('locId')} style={inputStyle('locId')} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">Satış Tarihi</label>
              <input type="date" value={form.saleDate} onChange={(e) => update('saleDate', e.target.value)}
                className={inputClass('saleDate')} style={inputStyle('saleDate')} />
            </div>
          </motion.div>

          <motion.div variants={itemVariants}>
            <label className="block text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">Kampanya</label>
            <input type="text" value={form.campaignName} onChange={(e) => update('campaignName', e.target.value)}
              placeholder="Kampanya adı…" className={inputClass('campaignName')} style={inputStyle('campaignName')} />
          </motion.div>

          <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">Satıcı</label>
              <input type="text" value={form.sellerName} onChange={(e) => update('sellerName', e.target.value)}
                placeholder="Satıcı adı" className={inputClass('sellerName')} style={inputStyle('sellerName')} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">Taahhüt (Ay)</label>
              <input type="number" min="0" value={form.commitmentMonths} onChange={(e) => update('commitmentMonths', e.target.value)}
                placeholder="24" className={inputClass('commitmentMonths')} style={inputStyle('commitmentMonths')} />
            </div>
          </motion.div>

          <motion.div variants={itemVariants}>
            <label className="block text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">Kurulum Durumu</label>
            <div className="grid grid-cols-2 gap-2">
              {installStatuses.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => update('installStatus', s)}
                  className={`py-2.5 px-3 rounded-2xl border text-sm font-medium transition-colors ${
                    form.installStatus === s
                      ? installStatusStyle[s]
                      : 'border-white/[0.08] text-[#8E8E93]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </motion.div>

          <motion.div variants={itemVariants}>
            <label className="block text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">Ek Notlar</label>
            <textarea value={form.extraNotes} onChange={(e) => update('extraNotes', e.target.value)}
              placeholder="Ek bilgiler…" rows={3}
              className="w-full rounded-2xl px-4 py-3 text-white text-sm placeholder-white/30 focus:outline-none transition-colors resize-none"
              style={{ background: '#1C1C1E', border: '1px solid rgba(255,255,255,0.07)' }} />
          </motion.div>

          <motion.button
            variants={itemVariants}
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={saving}
            className="w-full bg-[#0A84FF]/90 backdrop-blur-xl disabled:bg-white/[0.08] disabled:text-white/30 text-white font-semibold h-14 rounded-2xl transition-colors border border-[#0A84FF]/20"
          >
            {saving ? 'Kaydediliyor…' : 'Satışı Kaydet'}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
