# Resa Tesisat

İstanbul Avrupa Yakası'nda çalışan Resa Tesisat'ın web sitesi.
Astro ile yazıldı, Wix Headless üzerinde sunucu taraflı çalışıyor, içeriğini Wix CMS'ten alıyor.

- **Canlı site:** https://www.resatesisat.com
- **Wix paneli:** https://manage.wix.com/dashboard/5abeae95-9ef5-4388-b1d3-6b515ac67927

## Kimlikler

| Ne | Değer |
| --- | --- |
| metaSiteId (site) | `5abeae95-9ef5-4388-b1d3-6b515ac67927` |
| appId / client id (herkese açık) | `5abc5883-9378-4895-aa05-8e8407cea155` |
| Wix iç adres | https://headless-xkbxczowwhf-woxide-1406.wix-site-host.com |

Client id gizli bir anahtar değil, tarayıcıya da gidiyor. Gizli anahtar (client secret) bu depoda yok ve olmamalı.

## Mimari

Üç katman var, hangisine dokunduğunu bilmek önemli:

1. **İçerik: Wix CMS.** Sekiz koleksiyon: `SiteInfo`, `QuickIssues`, `Services`, `Areas`, `Reviews`, `Faqs`, `BlogPosts`, `ContactSubmissions`. Panelden düzenlenir, yayına almaya gerek yoktur, site bunları ziyaretçinin tarayıcısında canlı okur.
2. **Kod: bu depo.** Sayfa yapısı, başlık ve açıklama etiketleri, canonical, JSON-LD şemaları, yönlendirmeler, sitemap. Değişiklik için derleyip yayınlamak gerekir.
3. **Barındırma: Wix.** Astro sunucu çıktısı Wix'in altyapısında koşar. Bu yüzden adresler uzantısız (`/hizmetler`, `/hizmet/kombi-montaji`).

### Veri akışı

`src/data/snapshot.json` derleme anındaki CMS kopyasıdır. Sunucu sayfayı bununla üretir, böylece ilk yüklemede içerik ve meta etiketleri hazırdır. Sayfa açıldıktan sonra `src/lib/data.js` CMS'ten canlı veriyi çekip ekrandaki içeriği günceller.

Önemli sonuç: **CMS'te bir metni değiştirince sayfadaki yazı değişir, ama `<title>` ve meta açıklaması değişmez.** Onlar snapshot'tan gelir. Meta metinlerini değiştirmek için ya snapshot yenilenip yeniden yayınlanmalı, ya da meta alanları CMS'e taşınmalı (bkz. "Yapılacaklar").

## Klasörler

```
src/
  components/App.jsx     Tüm arayüz. React. Sayfalar bunun içinde, istemci tarafı gezinme burada.
  layouts/Base.astro     Her sayfanın head'i: meta, canonical, og, favicon, JSON-LD.
  lib/seo.js             Başlık/açıklama yardımcıları ve schema.org grafiği.
  lib/data.js            Wix CMS okuma, ziyaretçi oturumu, form yazma.
  data/snapshot.json     Derleme anındaki CMS kopyası.
  pages/                 Astro rotaları. Adresler buradan çıkar.
  middleware.js          Eski .html adreslerini ve sondaki eğik çizgiyi 301 ile temizler.
  styles/global.css      Tailwind ve birkaç özel kural.
public/                  Doğrudan sunulan dosyalar: logo, favicon, robots.txt, sitemap.
scripts/gen-sitemap.mjs  sitemap dosyalarını üretir.
```

## Yerelde çalıştırma

Node 24.22.1 veya üstü gerekiyor.

```bash
npm install
cp .env.example .env
npm run dev     # http://localhost:4321
```

Derleme:

```bash
node scripts/gen-sitemap.mjs
npx astro build
```

Çıktı `dist/` ve `.wix/` klasörlerine yazılır.

## Yayına alma

Wix'e yayınlamanın iki yolu var. İkincisi bugün kullanılan ve çalıştığı doğrulanmış olan.

### Yol 1: Wix CLI (denenmedi)

Teorik olarak en kısa yol ama bu projede denenmedi.

> **Dikkat:** `npm create @wix/new@latest -- headless link` komutunu bu projede **çalıştırma.** O komut mevcut siteye bağlanmaz, yeni bir Wix işletmesi ve yeni bir site açar. Elinde ikinci bir Resa sitesi kalır.

Denenebilecek yol: proje köküne elle bir `wix.config.json` koyup içine yukarıdaki `siteId` ve `appId` değerlerini yazmak, sonra `npx @wix/cli@latest login` ve `wix release` denemek. Tutarsa yayınlama tek komuta iner. Tutmazsa Yol 2 zaten çalışıyor.

### Yol 2: MCP ile hazırla, kabuktan yükle (çalışan yöntem)

Wix MCP'nin `UploadHeadlessWebsiteFiles` aracı iki aşamalı çalışıyor. Arada S3'e dosya yüklemek gerekiyor ve bu adım internete çıkabilen bir kabuk istiyor.

1. Derle, sonra iki arşiv hazırla:

   ```bash
   zip -qr build.zip dist .wix
   zip -qr source.zip src public scripts astro.config.mjs package.json package-lock.json
   wc -c < build.zip   # ikinci adımda lazım
   ```

2. `UploadHeadlessWebsiteFiles` aracını `prepare: true` ve `size: <build.zip boyutu>` ile çağır. Araç sana iki `curl` komutu döndürür.

3. O iki `curl` komutunu kendi terminalinde çalıştır (biri `build.zip`, diğeri `source.zip` için). İkisi de `200` dönmeli. Bağlantı adresleri bir saat geçerli, arşivi değiştirirsen yeni bir `prepare` gerekir.

4. Aracı tekrar çağır, bu kez `uploadKey`, `sourceUploadId` ve `expectedHeadRevisionId` ile. Bu değerleri ikinci adımın cevabı verir.

Yayın anında geçer, adres değişmez. Kaynak kodu da Wix'in kendi depo alanına kaydedilir, yani orada bir yedek daha durur.

### Yayından sonra kontrol

Tarayıcı önbelleği yüzünden eski sürümü görebilirsin, adrese `?v=2` gibi bir şey ekleyerek bak.

```
/                                 200
/hizmetler                        200
/hizmet/petek-temizligi           200
/blog                             200
/blog/<slug>                      200
/bolgeler /hakkimizda /iletisim   200
/hizmetler.html                   301 -> /hizmetler
/sitemap-index.xml                200, 58 adres
```

## Bilinmesi gereken Wix tuhaflıkları

Bunlar denenerek bulundu, tekrar aynı duvara çarpmamak için yazıyorum.

- **Wix `/sitemap.xml` yolunu kendine ayırmış** ve bu sitede 404 döndürüyor. Site haritası bu yüzden `/sitemap-index.xml` adresinde. Search Console'a bu adres verilmeli.
- **`/robots.txt` Wix'in kendi dosyası.** `public/robots.txt` yazsan da Wix'inki sunuluyor. İçeriği taramaya açık, sorun değil, ama sitemap satırını oraya ekleyemiyoruz.
- **Statik dosya yüklemesinde uzantısız adres çalışmıyordu.** Site bu yüzden Astro sunucu derlemesi olarak yayınlanıyor. Statik yüklemeye dönersen adresler tekrar `.html` ister.
- **`@wix/astro` entegrasyonu kapalı.** Açmak `WIX_CLIENT_INSTANCE_ID` ve `WIX_CLIENT_PUBLIC_KEY` istiyor, bunlar `wix env pull` ile geliyor ve CLI bağlantısı gerektiriyor. Şu an sadece `@wix/astro-wix-hosting-adapter` kullanılıyor, site bunsuz da çalışıyor.
- **Adaptör `adapter` anahtarına yazılmalı,** `integrations` dizisine değil. Dizide de çalışıyor gibi görünüp derlemede `NoAdapterInstalled` hatası veriyor.

## Formlar

İki form doğrudan Wix CMS'e yazıyor, canlıda test edildi:

- İletişim formu → `ContactSubmissions` koleksiyonu
- Yorum formu → `Reviews` koleksiyonu

Ziyaretçi oturumu `https://www.wixapis.com/oauth2/token` üzerinden anonim olarak alınıyor, token tarayıcıda saklanıyor.

## Yapılacaklar

- Search Console'a siteyi ekleyip `sitemap-index.xml` gönderilmeli.
- Google İşletme Profili açılmalı. Yerel aramada en çok işe yarayan şey bu.
- Meta başlık ve açıklamalar CMS'e taşınmalı ki SEO tarafı kod görmeden çalışabilsin.
- İlçe bazlı sayfalar (`/bolge/bakirkoy` gibi) üretilmeli.
- İlçe ve mahalle sayfaları (`/esenyurt`, `/esenyurt/...`) `src/data/locations/` içinde. `esenyurt.json` sayfa metinleri, `index.json` footer ve `/bolgeler` bağlantıları. Yeni ilçe eklerken: yeni json, `index.json` kaydı, `src/pages/<ilce>/` rotaları ve sitemap. Metinler tarayıcı paketine girmesin diye sayfaya sunucudan `location` olarak geçiyor, `App.jsx` içinde sayfa json'unu import etme.
- Hizmet yazıları `src/data/articles/` içinde. Yeni hizmet eklerken: CMS `Services` kaydı, `snapshot.json`, yazı dosyası, `serviceArticles.js` ve sitemap.
- Doğrudan Wix'e yayın yapılırsa kod ayrıca buraya da gönderilmeli, yoksa sonraki yayın onu ezebilir.
- Stok fotoğraflar gerçek iş fotoğraflarıyla değiştirilmeli. Wix Media'ya yüklenip CMS'teki `image` alanları güncellenince kod değişikliği gerekmez.

## Çalışma düzeni

İçerik Wix panelinden, kod bu depodan. İkiniz aynı anda çalışacaksanız dal açıp pull request ile `main`'e girin; zip gönderip almak değişikliklerin sessizce kaybolmasına yol açıyor.
