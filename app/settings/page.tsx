'use client';

import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import {
  Download,
  Upload,
  FileJson,
  FileSpreadsheet,
  Building2,
  Trash2,
  Smartphone,
  Info,
  AlertTriangle,
} from 'lucide-react';
import {
  exportAllToJSON,
  exportSalesToCSV,
  exportBuildingsToCSV,
  importFromJSON,
  downloadFile,
} from '@/lib/export';
import { getDb } from '@/lib/db';
import PageHeader from '@/components/PageHeader';
import IOSListItem from '@/components/IOSListItem';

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

export default function SettingsPage() {
  const [status, setStatus] = useState<{ type: 'success' | 'error' | 'info'; msg: string } | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function showStatus(type: 'success' | 'error' | 'info', msg: string) {
    setStatus({ type, msg });
    setTimeout(() => setStatus(null), 4000);
  }

  async function handleExportJSON() {
    setLoading('json');
    try {
      const json = await exportAllToJSON();
      const filename = `ecm-saha-yedek-${format(new Date(), 'yyyy-MM-dd-HHmm')}.json`;
      downloadFile(json, filename, 'application/json');
      showStatus('success', `JSON yedek indirildi: ${filename}`);
    } catch (e) {
      showStatus('error', `Hata: ${(e as Error).message}`);
    } finally {
      setLoading(null);
    }
  }

  async function handleExportSalesCSV() {
    setLoading('sales-csv');
    try {
      const csv = await exportSalesToCSV();
      const filename = `ecm-satislar-${format(new Date(), 'yyyy-MM-dd')}.csv`;
      downloadFile('\uFEFF' + csv, filename, 'text/csv;charset=utf-8');
      showStatus('success', `Satışlar CSV indirildi: ${filename}`);
    } catch (e) {
      showStatus('error', `Hata: ${(e as Error).message}`);
    } finally {
      setLoading(null);
    }
  }

  async function handleExportBuildingsCSV() {
    setLoading('buildings-csv');
    try {
      const csv = await exportBuildingsToCSV();
      const filename = `ecm-binalar-${format(new Date(), 'yyyy-MM-dd')}.csv`;
      downloadFile('\uFEFF' + csv, filename, 'text/csv;charset=utf-8');
      showStatus('success', `Binalar CSV indirildi: ${filename}`);
    } catch (e) {
      showStatus('error', `Hata: ${(e as Error).message}`);
    } finally {
      setLoading(null);
    }
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading('import');
    try {
      const text = await file.text();
      const result = await importFromJSON(text);
      if (result.errors.length > 0) {
        showStatus('error', `Import hatası: ${result.errors.join(', ')}`);
      } else {
        showStatus('success', `${result.imported} kayıt başarıyla içe aktarıldı`);
      }
    } catch (e) {
      showStatus('error', `Dosya okunamadı: ${(e as Error).message}`);
    } finally {
      setLoading(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  async function handleClearAll() {
    if (!confirm('TÜM VERİLERİ SİLMEK İSTEDİĞİNİZDEN EMİN MİSİNİZ?\n\nBu işlem geri alınamaz!')) return;
    if (!confirm('Son kez onaylıyor musunuz? Tüm binalar, daireler, satışlar ve hatırlatmalar silinecek.')) return;
    setLoading('clear');
    try {
      const db = getDb();
      await Promise.all([
        db.buildings.clear(),
        db.units.clear(),
        db.reminders.clear(),
        db.sales.clear(),
      ]);
      showStatus('success', 'Tüm veriler silindi');
    } catch (e) {
      showStatus('error', `Hata: ${(e as Error).message}`);
    } finally {
      setLoading(null);
    }
  }

  const statusStyle = {
    success: 'bg-[#30D158]/15 border-[#30D158]/30 text-[#30D158]',
    error:   'bg-[#FF453A]/15 border-[#FF453A]/30 text-[#FF453A]',
    info:    'bg-[#0A84FF]/15 border-[#0A84FF]/30 text-[#0A84FF]',
  };

  return (
    <div className="max-w-lg mx-auto min-h-screen" style={{ background: '#090B0F', paddingBottom: 'calc(120px + env(safe-area-inset-bottom, 0px))' }}>
      <PageHeader title="Ayarlar" subtitle="Veri yönetimi ve uygulama bilgisi" />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="px-4 pt-4 pb-8 space-y-6"
      >
        {/* Status Toast */}
        {status && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-2xl p-3 text-sm font-medium border ${statusStyle[status.type]}`}
          >
            {status.msg}
          </motion.div>
        )}

        {/* Export Section */}
        <motion.div variants={itemVariants}>
          <SectionLabel icon={<Download size={12} strokeWidth={2} />} title="Dışa Aktar" />
          <div className="rounded-[16px] border overflow-hidden" style={{ background: '#1C1C1E', borderColor: 'rgba(255,255,255,0.08)', borderWidth: '0.5px' }}>
            <IOSListItem
              icon={<FileJson size={16} strokeWidth={1.75} />}
              iconBg="bg-[#0A84FF]/15"
              iconColor="text-[#0A84FF]"
              title="JSON Yedek İndir"
              subtitle="Tüm verileri tek dosyada yedekle"
              rightElement={
                <button
                  onClick={handleExportJSON}
                  disabled={loading === 'json'}
                  className="text-xs text-[#0A84FF] bg-[#0A84FF]/10 px-3 py-1.5 rounded-lg disabled:opacity-50"
                >
                  {loading === 'json' ? '…' : 'İndir'}
                </button>
              }
              showChevron={false}
            />
            <IOSListItem
              icon={<FileSpreadsheet size={16} strokeWidth={1.75} />}
              iconBg="bg-[#30D158]/15"
              iconColor="text-[#30D158]"
              title="Satışlar CSV"
              subtitle="Satış listesini Excel'e uygun CSV olarak indir"
              rightElement={
                <button
                  onClick={handleExportSalesCSV}
                  disabled={loading === 'sales-csv'}
                  className="text-xs text-[#30D158] bg-[#30D158]/10 px-3 py-1.5 rounded-lg disabled:opacity-50"
                >
                  {loading === 'sales-csv' ? '…' : 'İndir'}
                </button>
              }
              showChevron={false}
            />
            <IOSListItem
              icon={<Building2 size={16} strokeWidth={1.75} />}
              iconBg="bg-[#30D158]/15"
              iconColor="text-[#30D158]"
              title="Binalar + Daireler CSV"
              subtitle="Bina ve daire verilerini CSV olarak indir"
              isLast
              rightElement={
                <button
                  onClick={handleExportBuildingsCSV}
                  disabled={loading === 'buildings-csv'}
                  className="text-xs text-[#30D158] bg-[#30D158]/10 px-3 py-1.5 rounded-lg disabled:opacity-50"
                >
                  {loading === 'buildings-csv' ? '…' : 'İndir'}
                </button>
              }
              showChevron={false}
            />
          </div>
        </motion.div>

        {/* Import Section */}
        <motion.div variants={itemVariants}>
          <SectionLabel icon={<Upload size={12} strokeWidth={2} />} title="İçe Aktar" />
          <div className="rounded-[16px] border overflow-hidden" style={{ background: '#1C1C1E', borderColor: 'rgba(255,255,255,0.08)', borderWidth: '0.5px' }}>
            <IOSListItem
              icon={<FileJson size={16} strokeWidth={1.75} />}
              iconBg="bg-[#FF9F0A]/15"
              iconColor="text-[#FF9F0A]"
              title="JSON Yedekten Geri Yükle"
              subtitle="Daha önce alınan JSON yedeğini içe aktar"
              isLast
              rightElement={
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={loading === 'import'}
                  className="text-xs text-[#FF9F0A] bg-[#FF9F0A]/10 px-3 py-1.5 rounded-lg disabled:opacity-50"
                >
                  {loading === 'import' ? 'Aktarılıyor…' : 'Dosya Seç'}
                </button>
              }
              showChevron={false}
            />
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
        </motion.div>

        {/* App Info */}
        <motion.div variants={itemVariants}>
          <SectionLabel icon={<Info size={12} strokeWidth={2} />} title="Uygulama Bilgisi" />
          <div className="rounded-[16px] border overflow-hidden" style={{ background: '#1C1C1E', borderColor: 'rgba(255,255,255,0.08)', borderWidth: '0.5px' }}>
            <InfoRow label="Uygulama" value="EÇM Saha PWA" />
            <InfoRow label="Versiyon" value="1.0.0" />
            <InfoRow label="Platform" value="Turkcell / Superonline" />
            <InfoRow label="Depolama" value="IndexedDB (Yerel)" />
            <InfoRow label="Çevrimdışı" value="Destekleniyor" />
            <InfoRow label="Backend" value="Yakında (Oracle Cloud)" isLast />
          </div>
        </motion.div>

        {/* PWA Install Hint */}
        <motion.div variants={itemVariants} className="bg-[#0A84FF]/10 border border-[#0A84FF]/20 rounded-[28px] p-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 bg-[#0A84FF]/15 rounded-xl flex items-center justify-center flex-shrink-0">
              <Smartphone size={18} strokeWidth={1.75} className="text-[#0A84FF]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white mb-1">Ana Ekrana Ekle</p>
              <p className="text-xs text-[#8E8E93] leading-relaxed">
                Tarayıcınızın menüsünden "Ana Ekrana Ekle" seçeneğiyle uygulamayı telefona yükleyebilirsiniz.
                Uygulama internet bağlantısı olmadan da çalışır.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Danger Zone */}
        <motion.div variants={itemVariants}>
          <SectionLabel icon={<AlertTriangle size={12} strokeWidth={2} />} title="Tehlikeli Bölge" />
          <div className="rounded-[16px] border overflow-hidden" style={{ background: '#1C1C1E', borderColor: 'rgba(255,255,255,0.08)', borderWidth: '0.5px' }}>
            <IOSListItem
              icon={<Trash2 size={16} strokeWidth={1.75} />}
              iconBg="bg-[#FF453A]/15"
              iconColor="text-[#FF453A]"
              title="Tüm Verileri Sil"
              subtitle="Tüm binalar, daireler, satışlar ve hatırlatmalar kalıcı olarak silinir"
              destructive
              isLast
              rightElement={
                <button
                  onClick={handleClearAll}
                  disabled={loading === 'clear'}
                  className="text-xs text-[#FF453A] bg-[#FF453A]/10 px-3 py-1.5 rounded-lg disabled:opacity-50"
                >
                  {loading === 'clear' ? 'Siliniyor…' : 'Sil'}
                </button>
              }
              showChevron={false}
            />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

function SectionLabel({ title, icon }: { title: string; icon?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1.5 mb-2 px-1">
      {icon && <span className="text-[#8E8E93]">{icon}</span>}
      <h2 className="text-xs font-semibold text-[#8E8E93] uppercase tracking-wider">{title}</h2>
    </div>
  );
}

function InfoRow({ label, value, isLast }: { label: string; value: string; isLast?: boolean }) {
  return (
    <div className={`flex items-center justify-between px-4 py-3 ${!isLast ? 'border-b border-white/[0.08]' : ''}`}>
      <span className="text-sm text-[#8E8E93]">{label}</span>
      <span className="text-sm text-white">{value}</span>
    </div>
  );
}
