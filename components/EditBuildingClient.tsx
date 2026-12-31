'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getDb, Building, InfraTag } from '@/lib/db';
import PageHeader from '@/components/PageHeader';

const infraTags: InfraTag[] = ['FTTH', 'FTTB', 'VDSL', 'Port Yok', 'Bilinmiyor'];

const infraPillColors: Record<InfraTag, string> = {
  FTTH:       'bg-[#30D158]/15 text-[#30D158] border-[#30D158]/30',
  FTTB:       'bg-[#0A84FF]/15 text-[#0A84FF] border-[#0A84FF]/30',
  VDSL:       'bg-[#FF9F0A]/15 text-[#FF9F0A] border-[#FF9F0A]/30',
  'Port Yok': 'bg-[#FF453A]/15 text-[#FF453A] border-[#FF453A]/30',
  Bilinmiyor: 'bg-[#3A3A3C] text-[#8E8E93] border-[#48484A]',
};

export default function EditBuildingPage() {
  const params = useParams();
  const router = useRouter();
  const buildingId = params.id as string;

  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: '',
    locId: '',
    address: '',
    unitCount: '10',
    infraTag: 'Bilinmiyor' as InfraTag,
    notes: '',
    latitude: '',
    longitude: '',
  });

  useEffect(() => {
    async function load() {
      const db = getDb();
      const b = await db.buildings.get(buildingId);
      if (!b) { router.push('/buildings'); return; }
      setForm({
        name: b.name,
        locId: b.locId || '',
        address: b.address || '',
        unitCount: String(b.unitCount),
        infraTag: b.infraTag,
        notes: b.notes || '',
        latitude: b.latitude != null ? String(b.latitude) : '',
        longitude: b.longitude != null ? String(b.longitude) : '',
      });
      setLoading(false);
    }
    load();
  }, [buildingId, router]);

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      const db = getDb();
      await db.buildings.update(buildingId, {
        name: form.name.trim(),
        locId: form.locId.trim() || undefined,
        address: form.address.trim() || undefined,
        unitCount: parseInt(form.unitCount) || 1,
        infraTag: form.infraTag,
        notes: form.notes.trim() || undefined,
        latitude: form.latitude ? parseFloat(form.latitude) : undefined,
        longitude: form.longitude ? parseFloat(form.longitude) : undefined,
        updatedAt: new Date().toISOString(),
        syncStatus: 'pending',
      });
      router.push(`/buildings/${buildingId}`);
    } catch (e) {
      console.error(e);
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-lg mx-auto">
        <div className="h-14 animate-pulse" style={{ background: '#1C1C1E' }} />
        <div className="p-4 space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-14 rounded-[16px] animate-pulse" style={{ background: '#1C1C1E' }} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto min-h-screen" style={{ background: '#090B0F', paddingBottom: 'calc(120px + env(safe-area-inset-bottom, 0px))' }}>
      <PageHeader
        title="Binayı Düzenle"
        showBack
        backHref={`/buildings/${buildingId}`}
        action={
          <Link href={`/buildings/${buildingId}`} className="text-[#0A84FF] text-sm font-medium">
            İptal
          </Link>
        }
      />
      <form onSubmit={handleSubmit} className="px-4 pt-4 pb-8 space-y-5">
        <div>
          <label className="block text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">Bina Adı *</label>
          <input type="text" required value={form.name} onChange={(e) => update('name', e.target.value)}
            className="w-full rounded-2xl px-4 py-3 text-white placeholder-white/30 focus:outline-none transition-colors"
            style={{ background: '#1C1C1E', border: '0.5px solid rgba(255,255,255,0.08)' }} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">LOC ID</label>
          <input type="text" value={form.locId} onChange={(e) => update('locId', e.target.value)}
            className="w-full rounded-2xl px-4 py-3 text-white placeholder-white/30 focus:outline-none transition-colors"
            style={{ background: '#1C1C1E', border: '0.5px solid rgba(255,255,255,0.08)' }} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">Adres</label>
          <textarea value={form.address} onChange={(e) => update('address', e.target.value)} rows={2}
            className="w-full rounded-2xl px-4 py-3 text-white placeholder-white/30 focus:outline-none transition-colors resize-none"
            style={{ background: '#1C1C1E', border: '0.5px solid rgba(255,255,255,0.08)' }} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">Daire Sayısı *</label>
          <input type="number" min="1" max="999" required value={form.unitCount} onChange={(e) => update('unitCount', e.target.value)}
            className="w-full rounded-2xl px-4 py-3 text-white placeholder-white/30 focus:outline-none transition-colors"
            style={{ background: '#1C1C1E', border: '0.5px solid rgba(255,255,255,0.08)' }} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">Altyapı</label>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {infraTags.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => update('infraTag', t)}
                className={`flex-shrink-0 px-4 py-2 rounded-2xl border text-sm font-medium transition-all ${
                  form.infraTag === t
                    ? infraPillColors[t]
                    : 'text-white/50 border-white/[0.08]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">Notlar</label>
          <textarea value={form.notes} onChange={(e) => update('notes', e.target.value)} rows={3}
            className="w-full rounded-2xl px-4 py-3 text-white placeholder-white/30 focus:outline-none transition-colors resize-none"
            style={{ background: '#1C1C1E', border: '0.5px solid rgba(255,255,255,0.08)' }} />
        </div>
        <button type="submit" disabled={saving || !form.name.trim()}
          className="w-full bg-[#0A84FF]/90 backdrop-blur-xl disabled:bg-white/[0.08] disabled:text-white/30 text-white font-semibold h-14 rounded-2xl transition-colors border border-[#0A84FF]/20 active:opacity-80">
          {saving ? 'Kaydediliyor…' : 'Değişiklikleri Kaydet'}
        </button>
      </form>
    </div>
  );
}
