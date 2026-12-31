import { getDb, Building, Unit, Sale, Reminder } from './db';

export interface ExportData {
  version: number;
  exportedAt: string;
  buildings: Building[];
  units: Unit[];
  reminders: Reminder[];
  sales: Sale[];
}

// ─── JSON Export / Import ───────────────────────────────────────────────────

export async function exportAllToJSON(): Promise<string> {
  const db = getDb();
  const [buildings, units, reminders, sales] = await Promise.all([
    db.buildings.toArray(),
    db.units.toArray(),
    db.reminders.toArray(),
    db.sales.toArray(),
  ]);

  const data: ExportData = {
    version: 1,
    exportedAt: new Date().toISOString(),
    buildings,
    units,
    reminders,
    sales,
  };

  return JSON.stringify(data, null, 2);
}

export async function importFromJSON(jsonStr: string): Promise<{ imported: number; errors: string[] }> {
  const errors: string[] = [];
  let imported = 0;

  try {
    const data: ExportData = JSON.parse(jsonStr);
    const db = getDb();

    if (data.buildings?.length) {
      await db.buildings.bulkPut(data.buildings);
      imported += data.buildings.length;
    }
    if (data.units?.length) {
      await db.units.bulkPut(data.units);
      imported += data.units.length;
    }
    if (data.reminders?.length) {
      await db.reminders.bulkPut(data.reminders);
      imported += data.reminders.length;
    }
    if (data.sales?.length) {
      await db.sales.bulkPut(data.sales);
      imported += data.sales.length;
    }
  } catch (e) {
    errors.push(`JSON parse hatası: ${(e as Error).message}`);
  }

  return { imported, errors };
}

// ─── CSV Helpers ────────────────────────────────────────────────────────────

function escapeCsv(value: unknown): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toCsvRow(values: unknown[]): string {
  return values.map(escapeCsv).join(',');
}

// ─── Sales CSV ───────────────────────────────────────────────────────────────

export async function exportSalesToCSV(): Promise<string> {
  const db = getDb();
  const sales = await db.sales.toArray();

  const headers = [
    'ID',
    'Ad Soyad',
    'TC No',
    'Baba Adı',
    'Doğum Tarihi',
    'Adres',
    'LOC ID',
    'Kampanya',
    'Satıcı',
    'Satış Tarihi',
    'Telefon',
    'Kurulum Durumu',
    'Taahhüt (Ay)',
    'Notlar',
    'Oluşturulma',
  ];

  const rows = sales.map((s) =>
    toCsvRow([
      s.id,
      s.fullName,
      s.tcNo,
      s.fatherName,
      s.birthDate,
      s.address,
      s.locId,
      s.campaignName,
      s.sellerName,
      s.saleDate,
      s.phone,
      s.installStatus,
      s.commitmentMonths,
      s.extraNotes,
      s.createdAt,
    ])
  );

  return [toCsvRow(headers), ...rows].join('\n');
}

// ─── Buildings + Units CSV ───────────────────────────────────────────────────

export async function exportBuildingsToCSV(): Promise<string> {
  const db = getDb();
  const [buildings, units] = await Promise.all([
    db.buildings.toArray(),
    db.units.toArray(),
  ]);

  const unitsByBuilding = units.reduce<Record<string, Unit[]>>((acc, u) => {
    if (!acc[u.buildingId]) acc[u.buildingId] = [];
    acc[u.buildingId].push(u);
    return acc;
  }, {});

  const headers = [
    'Bina ID',
    'Bina Adı',
    'LOC ID',
    'Adres',
    'Altyapı',
    'Daire No',
    'Durum',
    'Müşteri Adı',
    'Telefon',
    'Mevcut Operatör',
    'Taahhüt Bitiş',
    'Taahhüt Kalan (Ay)',
    'Fesih Bedeli',
    'Notlar',
  ];

  const rows: string[] = [];

  for (const b of buildings) {
    const bUnits = unitsByBuilding[b.id] || [];
    if (bUnits.length === 0) {
      rows.push(
        toCsvRow([b.id, b.name, b.locId, b.address, b.infraTag, '', '', '', '', '', '', '', '', ''])
      );
    } else {
      for (const u of bUnits) {
        rows.push(
          toCsvRow([
            b.id,
            b.name,
            b.locId,
            b.address,
            b.infraTag,
            u.unitNumber,
            u.status,
            u.customerName,
            u.phone,
            u.currentOperator,
            u.commitmentEndDate,
            u.commitmentMonthsLeft,
            u.cancellationFee,
            u.notes,
          ])
        );
      }
    }
  }

  return [toCsvRow(headers), ...rows].join('\n');
}

// ─── Download Helper ─────────────────────────────────────────────────────────

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
