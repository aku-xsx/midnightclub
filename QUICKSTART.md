# Quick Start Guide 🚀

Siteyi GitHub'a yükle ve test et!

## 1️⃣ Hazırlık (5 dakika)

### Git kurulumu
- [Git'i indir](https://git-scm.com/download/win)
- Kur ve "Use Git from the command line" seç

### GitHub Hesabı
- [GitHub.com](https://github.com)'da hesap oluştur
- Confirm email (gmail gibi)

## 2️⃣ Repository Oluştur (2 dakika)

1. GitHub'da **+** → **New repository** tıkla
2. Repository name: `diecast-store`
3. Description: `Modern Diecast Model E-Commerce Website`
4. Public seç (ücretsiz)
5. README ekle
6. Create repository

## 3️⃣ Kodları Push Et (3 dakika)

```bash
# Terminal açılı: c:\Users\adem\Desktop\a

git config --global user.name "Adın"
git config --global user.email "emailed@example.com"

git init
git add .
git commit -m "Initial commit - Diecast store site"

# GitHub repo'dan kopyala ve yapıştır:
git remote add origin https://github.com/KULLANICI_ADIN/diecast-store.git
git branch -M main
git push -u origin main

# İlk push'ta login istenebilir - GitHub hesabını kullan
```

## 4️⃣ GitHub Pages'i Açılı (1 dakika)

1. GitHub repo sayfasında **Settings**
2. Sol menüde **Pages**
3. **Source**: "Deploy from a branch" seç
4. **Branch**: main / /(root) seç
5. **Save**

✅ 2-3 dakika sonra siteniz burada olur:
```
https://KULLANICI_ADIN.github.io/diecast-store
```

## 🔗 Sonuçlar

- ✅ Live Site: `github-pages-url`
- ✅ Mobile Test: Telefonda ziyaret et
- ✅ Analytics: Google Analytics ekle
- ✅ SEO: Meta tags kontrol et

## 📱 Mobile Test

1. Telefondan `https://KULLANICI_ADIN.github.io/diecast-store` ziyaret et
2. Hamburger menüyü test et
3. Carousel kaydırılsın
4. Sepete ürün ekle

## 🔄 Güncellemeler

Yeni ürün, resim vs eklemek istiyorsan:

```bash
# Dosya düzenle (örn: index.html)

# Değişiklikleri commit et
git add .
git commit -m "Add new product images"
git push origin main

# 1-2 dakika sonra site güncellenmiş olur
```

## 📞 Sorun Giderme

### Site açılmıyor
- URL'nin doğru olduğundan emin ol
- 5 dakika bekle (deployment)
- Cache temizle: Ctrl+Shift+Delete

### Stil yüklenmiyorsa
- Console açılı (F12)
- Hataları kontrol et
- CSS dosya yollarını kontrol et

### Mobilde uygun değilse
- README'deki responsive breakpoints kontrol et
- Media queries kontrol et (style.css'de)

## 🎯 Sonraki Adımlar

1. **Google Analytics** ekle
2. **SEO** optimize et (meta tags)
3. **Özel domain** al (optional)
4. **Email marketing** kur
5. **Backend API** ekle (Node.js)

---

**Tebrikler! Sitesin canlı! 🎉**

Sorularınız varsa README.md dosyasını okuyun.
