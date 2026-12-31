# EÇM Saha PWA

**Turkcell / Superonline EÇM Saha Satış Operasyon Uygulaması**

Tamamen çevrimdışı çalışan, IndexedDB tabanlı Progressive Web App. Saha satış ekiplerinin bina, daire, satış ve hatırlatma verilerini yönetmesini sağlar.

---

## 🚀 Hızlı Başlangıç

### Gereksinimler
- Node.js 18+
- npm 9+

### Kurulum ve Çalıştırma

```bash
# Proje dizinine gir
cd ecm-saha-pwa

# Bağımlılıkları yükle
npm install

# Geliştirme sunucusunu başlat
npm run dev
```

Tarayıcıda [http://localhost:3000](http://localhost:3000) adresini aç.

### Production Build

```bash
# Static export oluştur
npm run build

# out/ klasörünü herhangi bir statik sunucudan servis et
# Örnek: npx serve out
npx serve out
```

---

## 📱 PWA Kurulumu (Telefona Yükleme)

1. Chrome/Safari ile uygulamayı aç
2. Tarayıcı menüsünden **"Ana Ekrana Ekle"** seç
3. Uygulama artık internet bağlantısı olmadan da çalışır

---

## 🌐 GitHub Pages Deploy

### 1. `next.config.js` Güncelle

```js
// next.config.js içinde basePath satırlarını aç:
basePath: '/ecm-saha-pwa',
assetPrefix: '/ecm-saha-pwa/',
```

### 2. Build & Deploy

```bash
npm run build
# out/ klasörü oluşur

# GitHub Pages için gh-pages paketi kullan:
npm install --save-dev gh-pages

# package.json'a ekle:
# "deploy": "gh-pages -d out"

npm run deploy
```

### 3. GitHub Repo Ayarları
- Settings → Pages → Source: **gh-pages branch**
- URL: `https://<kullanici>.github.io/ecm-saha-pwa`

---

## 🏗️ Proje Yapısı

```
ecm-saha-pwa/
├── app/
│   ├── layout.tsx              # Root layout + BottomNav
│   ├── globals.css             # Global stiller
│   ├── page.tsx                # Ana Sayfa (hatırlatmalar + istatistikler)
│   ├── buildings/
│   │   ├── page.tsx            # Bina listesi
│   │   ├── new/page.tsx        # Yeni bina formu
│   │   └── [id]/
│   │       ├── page.tsx        # Bina detay + Daire Matrisi
│   │       ├── edit/page.tsx   # Bina düzenleme
│   │       └── units/[unitId]/
│   │           └── page.tsx    # Daire detay + hatırlatıcı
│   ├── radar/
│   │   └── page.tsx            # Fırsat Radarı
│   ├── sales/
│   │   ├── page.tsx            # Satış listesi
│   │   ├── new/page.tsx        # Yeni satış (paragraf parser)
│   │   └── [id]/page.tsx       # Satış detay/düzenleme
│   └── settings/
│       └── page.tsx            # Ayarlar (export/import)
├── components/
│   ├── BottomNav.tsx           # Alt navigasyon çubuğu
│   ├── PageHeader.tsx          # Sayfa başlığı bileşeni
│   └── StatusBadge.tsx         # Daire durum rozeti
├── lib/
│   ├── db.ts                   # Dexie.js IndexedDB şeması
│   ├── parser.ts               # Paragraf → satış verisi parser
│   └── export.ts               # JSON/CSV export/import
├── public/
│   ├── manifest.json           # PWA manifest
│   └── icons/                  # Uygulama ikonları
└── next.config.js              # Next.js + PWA yapılandırması
```

---

## 🗄️ Veri Modeli

### buildings (Binalar)
| Alan | Tip | Açıklama |
|------|-----|----------|
| id | UUID | Benzersiz kimlik |
| name | string | Bina adı |
| locId | string? | LOC ID |
| address | string? | Adres |
| unitCount | number | Daire sayısı |
| infraTag | enum | FTTH/FTTB/VDSL/Port Yok/Bilinmiyor |
| syncStatus | enum | pending/synced |

### units (Daireler)
| Alan | Tip | Açıklama |
|------|-----|----------|
| id | UUID | Benzersiz kimlik |
| buildingId | UUID | Bağlı bina |
| unitNumber | string | Daire numarası |
| status | enum | Satış/Randevu, Kart Bırakıldı, Zaten Abone, İstemiyor, Çalınmadı |
| customerName | string? | Müşteri adı |
| phone | string? | Telefon |
| commitmentEndDate | date? | Taahhüt bitiş tarihi |

### sales (Satışlar)
| Alan | Tip | Açıklama |
|------|-----|----------|
| id | UUID | Benzersiz kimlik |
| fullName | string? | Ad soyad |
| tcNo | string? | TC kimlik no |
| installStatus | enum | Randevu Alındı, Kurulum Bekliyor, Kuruldu/Aktif, İptal |
| rawText | string? | Ham paragraf metni |

### reminders (Hatırlatmalar)
| Alan | Tip | Açıklama |
|------|-----|----------|
| id | UUID | Benzersiz kimlik |
| unitId | UUID? | Bağlı daire |
| saleId | UUID? | Bağlı satış |
| scheduledAt | datetime | Hatırlatma zamanı |
| isDone | boolean | Tamamlandı mı |

---

## ✨ Özellikler

### Ana Sayfa
- Bugünkü ve gecikmiş hatırlatmalar
- İstatistik kartları (bina, satış, hatırlatma sayıları)
- Hızlı erişim butonları

### Binalar
- Bina listesi (arama destekli)
- Renk kodlu **Daire Matrisi** (5 durum rengi)
- Tek tıkla durum atama
- Müşteri bilgileri formu

### Fırsat Radarı
- Taahhüdü 90 gün içinde biten müşteriler
- Aciliyet rengi: 🔴 <30 gün, 🟡 <60 gün, 🟢 <90 gün
- Tek tıkla arama / WhatsApp mesajı

### Satışlar
- Paragraf yapıştır → otomatik ayrıştır
- TC, telefon, LOC ID, tarih, isim otomatik çıkarma
- Kurulum durumu takibi

### Ayarlar
- JSON tam yedek (tüm veriler)
- CSV export (satışlar / binalar+daireler)
- JSON yedekten geri yükleme

---

## 🔧 Teknoloji Stack

| Teknoloji | Versiyon | Kullanım |
|-----------|----------|----------|
| Next.js | 14 | App Router, Static Export |
| TypeScript | 5 | Tip güvenliği |
| Tailwind CSS | 3 | Karanlık tema UI |
| Dexie.js | 3 | IndexedDB wrapper |
| next-pwa | 5 | Service Worker, offline |
| date-fns | 3 | Tarih işlemleri |
| uuid | 9 | Benzersiz ID üretimi |

---

## 🔮 İleride (Oracle Cloud Backend)

Her tabloda `syncStatus: 'pending' | 'synced'` alanı mevcut. Backend entegrasyonu için:

1. `lib/sync.ts` dosyası oluştur
2. `syncStatus === 'pending'` kayıtları Oracle Cloud REST API'ye gönder
3. Başarılı sync sonrası `syncStatus: 'synced'` yap
4. Conflict resolution stratejisi belirle (last-write-wins önerilir)

---

## 📄 Lisans

Turkcell / Superonline iç kullanım. Tüm hakları saklıdır.
