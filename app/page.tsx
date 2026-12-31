'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { format, isToday, isTomorrow, isPast } from 'date-fns';
import { tr } from 'date-fns/locale';
import {
  Building2, ClipboardList, Bell, Clock,
  Plus, CheckCircle2, ChevronRight, Settings,
} from 'lucide-react';
import { getDb, Reminder } from '@/lib/db';

interface Stats {
  buildings: number;
  sales: number;
  pendingReminders: number;
  todayReminders: number;
}

interface ReminderWithContext extends Reminder {
  contextLabel?: string;
}

export default function HomePage() {
  const [stats, setStats] = useState<Stats>({
    buildings: 0, sales: 0, pendingReminders: 0, todayReminders: 0,
  });
  const [todayReminders, setTodayReminders] = useState<ReminderWithContext[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const db = getDb();
        const [buildings, sales, reminders] = await Promise.all([
          db.buildings.count(),
          db.sales.count(),
          db.reminders.where('isDone').equals(0).toArray(),
        ]);
        const todayRems = reminders.filter((r) => {
          const d = new Date(r.scheduledAt);
          return isToday(d) || (isPast(d) && !r.isDone);
        });
        setStats({ buildings, sales, pendingReminders: reminders.length, todayReminders: todayRems.length });
        setTodayReminders(todayRems.slice(0, 10));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function markDone(id: string) {
    const db = getDb();
    await db.reminders.update(id, { isDone: true, updatedAt: new Date().toISOString(), syncStatus: 'pending' });
    setTodayReminders((prev) => prev.filter((r) => r.id !== id));
    setStats((prev) => ({ ...prev, pendingReminders: prev.pendingReminders - 1, todayReminders: prev.todayReminders - 1 }));
  }

  function formatScheduledAt(dateStr: string): string {
    const d = new Date(dateStr);
    if (isToday(d)) return `Bugün ${format(d, 'HH:mm')}`;
    if (isTomorrow(d)) return `Yarın ${format(d, 'HH:mm')}`;
    if (isPast(d)) return `Gecikmiş — ${format(d, 'd MMM HH:mm', { locale: tr })}`;
    return format(d, 'd MMM HH:mm', { locale: tr });
  }

  const dateStr = format(new Date(), "d MMMM yyyy, EEEE", { locale: tr });

  const statRows = [
    { label: 'Toplam Bina',         value: stats.buildings,        Icon: Building2,     color: '#0A84FF' },
    { label: 'Toplam Satış',        value: stats.sales,            Icon: ClipboardList, color: '#30D158' },
    { label: 'Bekleyen Hatırlatma', value: stats.pendingReminders, Icon: Bell,          color: '#FF9F0A' },
    { label: 'Bugün / Gecikmiş',    value: stats.todayReminders,   Icon: Clock,         color: '#FF453A' },
  ];

  /* Card style — consistent surface */
  const card: React.CSSProperties = {
    background: 'rgba(34, 33, 33, 0.25)',
    border: '0.5px solid rgba(255,255,255,0.08)',
    borderRadius: '16px',
    overflow: 'hidden',
  };

  const divider: React.CSSProperties = {
    borderBottom: '0.5px solid rgba(0, 0, 0, 0.03)',
  };

  return (
    <div
      style={{
        maxWidth: '430px',
        margin: '0 auto',
        /* Bottom padding = nav height + safe area so last card scrolls fully visible */
        paddingBottom: 'calc(120px + env(safe-area-inset-bottom, 0px))',
      }}
    >
      {/* ── Hero header ── */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        style={{
          padding: '0 20px 20px',
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 28px)',
        }}
      >
        <div className="flex items-start justify-between">
          <div>
            <p style={{ fontSize: '11px', fontWeight: 600, color: '#636366', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '4px' }}>
              {dateStr}
            </p>
            <h1 style={{ fontSize: '34px', fontWeight: 700, color: '#F2F2F7', lineHeight: 1.1, letterSpacing: '-0.5px' }}>
              EÇM Saha
            </h1>
            <p style={{ fontSize: '15px', color: '#8E8E93', marginTop: '2px' }}>
              Turkcell / Superonline
            </p>
          </div>
          <Link
            href="/settings"
            style={{
              width: '34px', height: '34px',
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.07)',
              border: '0.5px solid rgba(255,255,255,0.10)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
              marginTop: '4px',
            }}
          >
            <Settings size={15} strokeWidth={1.75} color="#8E8E93" />
          </Link>
        </div>
      </motion.div>

      <div style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', gap: '24px' }}>

        {/* ── 1. Bugünkü Hatırlatmalar ── */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05, duration: 0.35, ease: 'easeOut' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <p style={{ fontSize: '13px', fontWeight: 600, color: '#8E8E93', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Bugünkü Hatırlatmalar
            </p>
            {stats.todayReminders > 0 && (
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#FF453A', background: 'rgba(255,69,58,0.12)', borderRadius: '10px', padding: '2px 8px' }}>
                {stats.todayReminders}
              </span>
            )}
          </div>

          {loading ? (
            <div style={{ ...card, height: '80px', opacity: 0.4 }} />
          ) : todayReminders.length === 0 ? (
            <div style={{ ...card, padding: '24px 16px', textAlign: 'center' }}>
              <CheckCircle2 size={28} color="#30D158" strokeWidth={1.5} style={{ margin: '0 auto 8px' }} />
              <p style={{ fontSize: '14px', color: '#8E8E93' }}>Bugün için hatırlatma yok</p>
            </div>
          ) : (
            <div style={card}>
              {todayReminders.map((r, idx) => (
                <div
                  key={r.id}
                  style={{
                    display: 'flex', alignItems: 'flex-start', gap: '12px',
                    padding: '12px 16px',
                    ...(idx < todayReminders.length - 1 ? divider : {}),
                  }}
                >
                  <button
                    onClick={() => markDone(r.id)}
                    style={{ width: '20px', height: '20px', borderRadius: '50%', border: '1.5px solid #3A3A3C', background: 'transparent', flexShrink: 0, marginTop: '2px', cursor: 'pointer' }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '14px', fontWeight: 500, color: '#F2F2F7', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.title}</p>
                    {r.body && <p style={{ fontSize: '12px', color: '#8E8E93', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.body}</p>}
                    <p style={{ fontSize: '12px', color: isPast(new Date(r.scheduledAt)) ? '#FF453A' : '#8E8E93', marginTop: '2px', fontVariantNumeric: 'tabular-nums' }}>
                      {formatScheduledAt(r.scheduledAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.section>

        {/* ── 2. Hızlı İşlemler ── */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.10, duration: 0.35, ease: 'easeOut' }}
        >
          <p style={{ fontSize: '13px', fontWeight: 600, color: '#8E8E93', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '10px' }}>
            Hızlı İşlemler
          </p>
          <div style={card}>
            <Link href="/buildings/new" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px', textDecoration: 'none', ...divider }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(10,132,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Plus size={16} strokeWidth={2} color="#0A84FF" />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: '15px', fontWeight: 500, color: '#F2F2F7' }}>Bina Ekle</p>
                <p style={{ fontSize: '12px', color: '#8E8E93' }}>Yeni bina kaydet</p>
              </div>
              <ChevronRight size={16} strokeWidth={1.5} color="#3A3A3C" />
            </Link>
            <Link href="/sales/new" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px', textDecoration: 'none' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(48,209,88,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <ClipboardList size={16} strokeWidth={1.75} color="#30D158" />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: '15px', fontWeight: 500, color: '#F2F2F7' }}>Satış Ekle</p>
                <p style={{ fontSize: '12px', color: '#8E8E93' }}>Yeni satış gir</p>
              </div>
              <ChevronRight size={16} strokeWidth={1.5} color="#3A3A3C" />
            </Link>
          </div>
        </motion.section>

        {/* ── 3. Özet ── */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.35, ease: 'easeOut' }}
        >
          <p style={{ fontSize: '13px', fontWeight: 600, color: '#8E8E93', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '10px' }}>
            Özet
          </p>
          <div style={card}>
            {statRows.map((row, idx) => (
              <div
                key={row.label}
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '12px 16px',
                  ...(idx < statRows.length - 1 ? divider : {}),
                }}
              >
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: `${row.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <row.Icon size={16} strokeWidth={1.75} color={row.color} />
                </div>
                <span style={{ flex: 1, fontSize: '14px', color: '#8E8E93' }}>{row.label}</span>
                <span style={{ fontSize: '17px', fontWeight: 600, color: '#F2F2F7', fontVariantNumeric: 'tabular-nums' }}>
                  {loading ? '—' : row.value}
                </span>
              </div>
            ))}
          </div>
        </motion.section>

      </div>
    </div>
  );
}
