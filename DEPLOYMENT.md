# Deployment Rehberi 🚀

Bu dokumentasyonda siteyi çeşitli **ücretsiz** platform ve servislerde deploy etme yöntemleri anlatılmıştır.

## 📋 İçindekiler

1. [GitHub Pages](#github-pages) ⭐ En Kolay
2. [Netlify](#netlify) 🔥 Popüler
3. [Vercel](#vercel) ⚡ Hızlı
4. [Firebase Hosting](#firebase-hosting) 🔥 Google
5. [Surge.sh](#surgesh) 🌊 Basit
6. [Local Server](#local-server) 💻 Geliştirme

---

## GitHub Pages

**En basit ve ücretsiz seçenek!**

### Adım 1: GitHub Repository oluştur

```bash
# 1. GitHub.com'da yeni repository oluştur
# Repo adı: `diecast-store` (veya istediğin ad)

# 2. Terminal'de proje klasörüne git
cd c:\Users\adem\Desktop\a

# 3. Git initialize et
git init
git add .
git commit -m "Initial commit - Diecast store site"
```

### Adım 2: Remote repository bağla

```bash
# GitHub'dan bulunur (kopyala-yapıştır):
git remote add origin https://github.com/KULLANICI_ADIN/diecast-store.git
git branch -M main
git push -u origin main
```

### Adım 3: GitHub Pages'i etkinleştir

1. GitHub'da repo açılı
2. **Settings** → sol menüde aşağı kaydır
3. **Pages** seç
4. **Source**: `Deploy from a branch` seç
5. **Branch**: `main` / `/(root)` seç
6. **Save** tıkla

✅ **Site şu adreste**: `https://KULLANICI_ADIN.github.io/diecast-store`

### Güncellemeler

```bash
# Değişiklikleri kaydet
git add .
git commit -m "Update carousel images"
git push origin main

# 2-3 dakika sonra GitHub Pages'te güncellenir
```

---

## Netlify

**Drag & Drop veya Git Bağlantısı**

### Seçenek A: Drag & Drop (En Hızlı)

1. [Netlify.com](https://netlify.com) aç
2. **Sign up** (GitHub ile)
3. Dashboard → **Add new site** → **Deploy manually**
4. Proje klasörü → Netlify'a sürükle
5. ✅ Otomatik deploy edilir

**Site URL**: `random-name.netlify.app`

### Seçenek B: Git Bağlantısı (Otomatik Update)

1. [Netlify.com](https://netlify.com) aç
2. **New site from Git**
3. GitHub seç
4. Repository seç (`diecast-store`)
5. Build settings → Deploy
6. ✅ Her push'ta otomatik güncellenir

### Özel Domain

```
Site settings → Domain management → Add custom domain
```

---

## Vercel

**Next.js'in yaratıcıları tarafından**

### Kurulum

```bash
# 1. Vercel CLI kur
npm install -g vercel

# 2. Proje klasörüne git
cd c:\Users\adem\Desktop\a

# 3. Deploy et
vercel

# Sorulara cevap ver:
# - Set up and deploy? → Yes
# - Which scope? → Personal account
# - Link to existing project? → No
# - Project name? → diecast-store
# - Directory? → . (current)
```

✅ **Site URL otomatik üretilir**: `diecast-store.vercel.app`

### Güncellemeler

```bash
# Değişiklikleri push et
git push origin main

# Vercel otomatik detect eder ve deploy eder
```

---

## Firebase Hosting

**Google'ın Hosting Servisi**

### Kurulum

```bash
# 1. Firebase CLI kur
npm install -g firebase-tools

# 2. Login ol
firebase login

# 3. Proje klasörüne git
cd c:\Users\adem\Desktop\a

# 4. Firebase init et
firebase init hosting

# Sorulara cevap ver:
# - Project: Yeni proje oluştur veya var olan seç
# - Public directory: . (root)
# - Configure single page app? → No
# - Overwrite index.html? → No
```

### Deploy Et

```bash
firebase deploy

# URL'nin alt bölüsünde görünür
# Örn: https://diecast-store-12345.web.app
```

---

## Surge.sh

**Hızlı ve basit**

### Kurulum

```bash
# 1. Surge CLI kur
npm install -g surge

# 2. Proje klasörüne git
cd c:\Users\adem\Desktop\a

# 3. Deploy et
surge

# İlk kez çalıştırıldığında:
# - Email gir
# - Password oluştur
# - Domain adı (örn: diecast-store.surge.sh)
```

✅ **Site URL**: `diecast-store.surge.sh`

### Güncellemeler

```bash
surge --domain diecast-store.surge.sh
```

---

## Local Server

**Geliştirme / Test Etme**

### Python (Önerilir)

```bash
cd c:\Users\adem\Desktop\a

# Python 3
python -m http.server 8000

# Python 2 (eski)
python -m SimpleHTTPServer 8000

# Tarayıcı: http://localhost:8000
```

### Node.js

```bash
# Kurma (varsa atla)
npm install -g serve

# Çalıştırma
serve

# Tarayıcı otomatik açılır
```

### VS Code Live Server

1. VS Code'da **Live Server** extension kur
2. `index.html` sağ tık → **Open with Live Server**
3. Tarayıcı açılır otomatik

---

## 🎯 Karşılaştırma Tablosu

| Platform | Setup | Cost | Custom Domain | Auto Deploy | Speed |
|----------|-------|------|---|---|---|
| GitHub Pages | ⭐⭐⭐ | Free | ✅ | ✅ | Fast |
| Netlify | ⭐⭐ | Free | ✅ | ✅ | Very Fast |
| Vercel | ⭐⭐ | Free | ✅ | ✅ | Very Fast |
| Firebase | ⭐⭐⭐ | Free | ✅ | ✅ | Fast |
| Surge.sh | ⭐ | Free | ✅ | Manual | Fast |

---

## 📝 SEO & Meta Tags

Daha iyi SEO için `index.html` başında düzenle:

```html
<meta name="description" content="Premium Diecast model koleksiyonu. Ücretsiz kargo!">
<meta name="keywords" content="diecast, model, araba, koleksiyonu">
<meta name="author" content="Adın">
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<!-- Open Graph (Sosyal Medya) -->
<meta property="og:title" content="Diecast Mağaza">
<meta property="og:description" content="Premium koleksiyonlar">
<meta property="og:image" content="https://example.com/image.jpg">
```

---

## 🔒 SSL Sertifikası

Tüm ücretsiz platform'lar otomatik olarak **HTTPS** (SSL) sağlar ✅

---

## 🆘 Troubleshooting

### Site açılmıyor
- Pages settings'in doğru olduğunu kontrol et
- 2-3 dakika bekle (propagation)
- Cache temizle (Ctrl+Shift+Delete)

### Stil/JavaScript yüklenmiyorsa
- Dosya yollarının relatif olduğunu kontrol et (/ ile başlama)
- Build output kontrolü yap
- Console'daki hataları kontrol et (F12)

### 404 Hatası
- `index.html` dosyasının proje root'unda olduğunu kontrol et
- Single Page App değilse, Netlify redirects kuralı koy

---

## 💡 İpuçları

1. **GitHub Pages** en basit seçenek
2. Özel domain istiyorsan → **Netlify** en kolay
3. Hız önemliyse → **Vercel** veya **Netlify**
4. Google hizmetleri seversan → **Firebase**
5. Minimalist seversan → **Surge.sh**

---

**Happy Deploying! 🚀**
