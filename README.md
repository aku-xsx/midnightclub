# Diecast Model E-Commerce Site

Modern, responsive Diecast model koleksiyonu satış sitesi. Özel animasyonlar, kaydırmalı carousel ve mobile-first tasarım içerir.

## 🎨 Özellikler

- ✨ **Modern Billboard Banner** - Animasyonlu, etkileyici başlık
- 🎠 **Image Carousel** - Kaydırmalı resim galeri (otomatik ve manuel kontrol)
- 📱 **Fully Responsive** - Masaüstü, tablet ve mobil cihazlara uyumlu
- 🎯 **Smooth Animations** - CSS3 animasyonları ve geçişler
- 🛒 **Shopping Cart** - Dinamik sepet sayacı ve toast notifikasiyon
- 🌙 **Dark Theme** - Modern koyu tema tasarım
- ⚡ **Performance Optimized** - Hızlı yüklenme ve smooth scrolling

## 📂 Proje Yapısı

```
├── index.html          # Ana sayfa
├── standart.html       # Standart modeller
├── premium.html        # Premium koleksiyonu
├── elit.html           # Elit serisi (limited edition)
├── jantlar.html        # Jantlar & aksesuar
├── bodykit.html        # Bodykit & widebody
├── style.css           # Ana stil dosyası
└── README.md           # Bu dosya
```

## 🚀 Başlangıç

### Yerel olarak çalıştırma
1. Projeyi klonla veya indir
2. `index.html` dosyasını tarayıcıda aç
3. Veya bir HTTP sunucusu kullan:
   ```bash
   python -m http.server 8000
   # veya
   npx serve
   ```

### Live Demo
GitHub Pages ile hızlıca test et:
1. Repoyu fork et
2. Settings → Pages → Source: main branch
3. `https://username.github.io/diecast-store` adresine git

## 🎯 Responsive Breakpoints

- 📱 Mobile: < 480px
- 📱 Tablet: 480px - 768px
- 💻 Desktop: 768px - 1024px
- 🖥️ Large: > 1024px

## 🛠️ Teknolojiler

- **HTML5** - Semantik yapı
- **CSS3** - Grid, Flexbox, Animasyonlar
- **JavaScript (Vanilla)** - Carousel, interaktivite
- **Font Awesome** - İkonlar

## ✨ JavaScript Özellikleri

### Carousel Kontrol
- Otomatik slide değişimi (5 saniye)
- Önceki/Sonraki butonları
- Dot navigasyon
- Klavye kontrolü (← →)
- Responsive tasarım

### Sepet Sistemi
- Dinamik sayaç
- Toast notifikasyon
- Animasyon efektleri

### Menü Sistemi
- Hamburger menü (mobil)
- Overlay backdrop
- Smooth animasyonlar

## 📋 Özellikleri Kişiselleştir

### Resim Değiştir
`index.html` dosyasında carousel slide'ları düzenle:
```html
<div class="carousel-slide">
  <img src="YENİ_RESIM_URL" alt="Ürün">
  <div class="carousel-content">
    <div class="carousel-title">Ürün Adı</div>
    <div class="carousel-description">Açıklama</div>
  </div>
</div>
```

### Renkler Değiştir
`style.css` dosyasında CSS variables:
```css
:root {
  --primary: #c8102e;        /* Kırmızı */
  --gold: #d4af37;           /* Altın */
  --dark-bg: #0f0f0f;        /* Arka plan */
}
```

### Ürünler Ekle
Her sayfa şu yapıyı içerir:
```html
<div class="product-card">
  <img class="product-img" src="URL" alt="Ürün">
  <div class="product-info">
    <div class="product-title">Ürün Adı</div>
    <div class="price">Fiyat TL</div>
    <button class="add-to-cart">Sepete Ekle</button>
  </div>
</div>
```

## 🎨 Özelleştirme Rehberi

### Banner Animasyonları
`style.css` içinde keyframe'leri düzenle:
- `slideInDown` - Başlık animasyonu
- `pulse` - Puls efekti
- `bounce` - Havada kalkma efekti
- `zoomIn` - Zoom animasyonu

### Carousel Hızı
`index.html` içinde JavaScript:
```javascript
setInterval(() => {
  currentSlide = (currentSlide + 1) % totalSlides;
  updateCarousel();
}, 5000); // 5000ms = 5 saniye
```

## 🌐 Deployment

### GitHub Pages
```bash
git add .
git commit -m "Initial commit"
git push origin main
```
Settings → Pages → Enable

### Netlify
- Drag & drop klasörü Netlify'a
- veya GitHub ile bağla

### Vercel
```bash
npm i -g vercel
vercel
```

### Ücretsiz Seçenekler
- ✅ GitHub Pages
- ✅ Netlify
- ✅ Vercel
- ✅ Firebase Hosting
- ✅ Surge.sh

## 📱 Mobile Optimizasyon

- ✅ Touch-friendly butonlar
- ✅ Optimized images
- ✅ Viewport meta tag
- ✅ Mobile-first CSS
- ✅ Hamburger menü
- ✅ Responsive grid

## 🔧 Browser Desteği

- Chrome/Edge (Son sürümler)
- Firefox (Son sürümler)
- Safari (Son sürümler)
- Mobile Safari
- Chrome Mobile

## 📄 Lisans

MIT License - Özgürce kullanabilirsin!

## 🤝 Katkı

Geliştirmeler için:
1. Fork et
2. Branch oluştur (`git checkout -b feature/AmazingFeature`)
3. Commit et (`git commit -m 'Add AmazingFeature'`)
4. Push et (`git push origin feature/AmazingFeature`)
5. Pull Request aç

## 💡 Geliştirme Fikirleri

- [ ] Backend entegrasyonu (Node.js/Express)
- [ ] Database (MongoDB/Firebase)
- [ ] Payment gateway (Stripe/PayPal)
- [ ] User authentication
- [ ] Product search & filter
- [ ] Shopping cart persistence
- [ ] Order management
- [ ] Admin panel

---

**Yapılan**: 2026 | **Son Güncelleme**: Şubat 10, 2026
