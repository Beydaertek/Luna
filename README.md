# 🌙 Luna

**Luna**, sade, modern ve gizlilik odaklı bir kişisel döngü takip uygulamasıdır. iPhone'da Safari üzerinden **Ana Ekrana Ekle** ile kurulduğunda tam ekran, yerel bir uygulama gibi çalışır (PWA).

Belirti/semptom takibi, bildirim veya gereksiz pop-up yoktur. Luna yalnızca regl tarihlerine ve döngü hesaplamasına odaklanır.

## Özellikler

- **Bugün ekranı:** Ortada büyük sayaç halkası.
  - "Tahmini regline X gün kaldı"
  - "Reglinin X. günü" (regl dönemindeyken)
  - "X gün gecikti" (tahmini tarih geçtiyse)
  - Tek dokunuşla **Reglim Başladı / Reglim Bitti** butonu
  - Özet kartları: Ortalama Döngü Süresi, Ortalama Regl Süresi, Sonraki Tahmini Tarih
- **Takvim:** Gerçekleşen regl günleri (dolgulu), tahmini regl günleri (kesikli çerçeve) ve tahmini yumurtlama dönemi (hafif nokta). Herhangi bir geçmiş güne dokunarak regl kaydı ekleyebilir veya düzenleyebilirsin.
- **Akıllı ortalama:** İlk açılışta son 1–3 regl tarihi girilir. Son 6 döngünün gerçek ortalaması otomatik hesaplanır; yeterli veri yoksa 28 gün döngü ve 5 gün regl süresi baz alınır.
- **Geçmiş:** Önceki döngülerin listesi (başlangıç, bitiş, kaç gün sürdüğü, iki regl arası döngü uzunluğu).
- **Yerel veri:** Tüm veriler yalnızca cihazın `localStorage` hafızasında tutulur. Sunucu veya bulut yoktur.
- **1 yıllık otomatik temizlik:** Uygulama her açıldığında ve her yeni kayıtta, başlangıç tarihi 365 günden eski kayıtlar sorulmadan silinir.
- **Yedekleme:** "Verileri Dışa Aktar (JSON)" ve "Verileri İçe Aktar" ile telefon değiştirirken verilerini taşıyabilirsin.
- **Açık / Koyu tema:** Sağ üstteki butonla tek dokunuşta geçiş; seçim hatırlanır.

## Teknoloji Yığını

- [React](https://react.dev) + [Vite](https://vite.dev)
- [Tailwind CSS v4](https://tailwindcss.com)
- [Lucide Icons](https://lucide.dev) (`lucide-react`)
- [vite-plugin-pwa](https://vite-pwa-org.netlify.app) (manifest + service worker, çevrimdışı çalışma)

## Yerel Kurulum

Node.js 20.19+ veya 22+ gerekir.

```bash
npm install
npm run dev
```

Geliştirme sunucusu varsayılan olarak `http://localhost:5173` adresinde açılır. Aynı Wi‑Fi'daki telefondan denemek için `npm run dev -- --host` kullanabilirsin.

Üretim derlemesi ve önizleme:

```bash
npm run build
npm run preview
```

## Vercel'e Deploy

1. Projeyi GitHub'a gönder.
2. [vercel.com](https://vercel.com) → **Add New… → Project** → GitHub reposunu seç.
3. Vercel ayarları otomatik algılar:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. **Deploy**'a bas. Birkaç saniye sonra `https://<proje-adın>.vercel.app` adresi hazır olur.

Alternatif olarak Vercel CLI ile:

```bash
npm i -g vercel
vercel        # önizleme
vercel --prod # canlı
```

> PWA ve service worker yalnızca HTTPS üzerinde çalışır; Vercel bunu otomatik sağlar.

## iPhone'a Kurulum (Ana Ekrana Ekle)

1. iPhone'da **Safari** ile uygulamanın adresini aç (ör. `https://<proje-adın>.vercel.app`).
2. Alttaki **Paylaş** butonuna (yukarı ok olan kare) dokun.
3. Listeyi kaydırıp **Ana Ekrana Ekle**'yi seç.
4. Ad olarak **Luna** görünür; **Ekle**'ye dokun.
5. Ana ekrandaki Luna ikonundan açtığında uygulama adres çubuğu olmadan, tam ekran çalışır.

> Veriler cihazda, o tarayıcı/uygulama alanında saklanır. Telefon değiştirmeden önce **Geçmiş → Verileri Dışa Aktar (JSON)** ile yedek al, yeni telefonda **Verileri İçe Aktar** ile geri yükle.

## Proje Yapısı

```
public/                 PWA ikonları (apple-touch-icon, 192, 512)
src/
  App.jsx               Durum yönetimi, sekmeler, tema
  components/           Bugün, Takvim, Geçmiş, ilk açılış, kayıt düzenleme
  lib/date.js           Yerel tarih yardımcıları (YYYY-MM-DD)
  lib/cycle.js          Ortalama, tahmin, gecikme ve takvim hesapları
  lib/storage.js        localStorage, 1 yıllık temizlik, içe/dışa aktarma
vite.config.js          Vite + Tailwind + PWA (manifest.json) ayarları
```

## Gizlilik

Luna hiçbir veriyi cihaz dışına göndermez; analitik, hesap veya sunucu yoktur. Bu uygulama tıbbi bir araç değildir; tahminler yalnızca geçmiş tarihlerin ortalamasına dayanır.
