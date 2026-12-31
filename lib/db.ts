import Dexie, { Table } from 'dexie';

export type SyncStatus = 'pending' | 'synced';

export type InfraTag = 'FTTH' | 'FTTB' | 'VDSL' | 'Port Yok' | 'Bilinmiyor';

export type UnitStatus =
  | 'Satış/Randevu'
  | 'Kart Bırakıldı'
  | 'Zaten Abone'
  | 'İstemiyor'
  | 'Çalınmadı';

export type InstallStatus =
  | 'Randevu Alındı'
  | 'Kurulum Bekliyor'
  | 'Kuruldu/Aktif'
  | 'İptal';

export interface Building {
  id: string;
  name: string;
  locId?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  unitCount: number;
  infraTag: InfraTag;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  syncStatus: SyncStatus;
}

export interface Unit {
  id: string;
  buildingId: string;
  unitNumber: string;
  status: UnitStatus;
  customerName?: string;
  phone?: string;
  currentOperator?: string;
  commitmentEndDate?: string;
  commitmentMonthsLeft?: number;
  cancellationFee?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  syncStatus: SyncStatus;
}

export interface Reminder {
  id: string;
  unitId?: string;
  saleId?: string;
  title: string;
  body?: string;
  scheduledAt: string;
  isDone: boolean;
  createdAt: string;
  updatedAt: string;
  syncStatus: SyncStatus;
}

export interface Sale {
  id: string;
  rawText?: string;
  fullName?: string;
  tcNo?: string;
  fatherName?: string;
  birthDate?: string;
  address?: string;
  locId?: string;
  campaignName?: string;
  sellerName?: string;
  saleDate?: string;
  phone?: string;
  installStatus: InstallStatus;
  commitmentMonths?: number;
  extraNotes?: string;
  unitId?: string;
  createdAt: string;
  updatedAt: string;
  syncStatus: SyncStatus;
}

class EcmDatabase extends Dexie {
  buildings!: Table<Building>;
  units!: Table<Unit>;
  reminders!: Table<Reminder>;
  sales!: Table<Sale>;

  constructor() {
    super('ecm-saha-db');
    this.version(1).stores({
      buildings: 'id, name, locId, infraTag, syncStatus, createdAt',
      units: 'id, buildingId, unitNumber, status, syncStatus, createdAt, commitmentEndDate',
      reminders: 'id, unitId, saleId, scheduledAt, isDone, syncStatus, createdAt',
      sales: 'id, fullName, locId, saleDate, installStatus, unitId, syncStatus, createdAt',
    });
  }
}

let dbInstance: EcmDatabase | null = null;

export function getDb(): EcmDatabase {
  if (typeof window === 'undefined') {
    throw new Error('Database can only be used in browser environment');
  }
  if (!dbInstance) {
    dbInstance = new EcmDatabase();
  }
  return dbInstance;
}

export default getDb;
