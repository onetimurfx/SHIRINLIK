# SHIRINLIK

Premium shirinliklar onlayn doʻkoni — mijozlarga namoyish uchun **demo**. Asosiy maqsad — premium shirinliklar katalogini koʻrsatish; boshqaruv uchun [admin panel](#admin-panel) bor.

React 19, TypeScript, Vite, Tailwind CSS 4, React Router (HashRouter), LocalStorage.

## Ishga tushirish

Node.js 22.12 yoki yangiroq kerak.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # testlar
npm run build      # tip tekshiruvi + dist/
npm run preview    # build natijasini koʻrish
```

## Bitta HTML fayl

```bash
npm run build:single   # SHIRINLIK-demo.html
```

Fayl internet serversiz, telefonda **Chrome** orqali ochiladi (suratlar uchun internet kerak). `index.html` yoki `dist/` papkasini toʻgʻridan-toʻgʻri ochib boʻlmaydi: brauzer fayldan modul skriptlarini yuklamaydi. Ularni `npm run dev` yoki `npm run preview` orqali oching.

## GitHub Pages’ga joylash

Bir martalik sozlash (repository: `onetimurfx/SHIRINLIK`):

1. Kodni `main` branchga yuboring.
2. GitHub’da repository → **Settings → Pages**.
3. **Build and deployment → Source** ni **GitHub Actions** qiling. Boshqa sozlama kerak emas.
4. **Actions** boʻlimida “Deploy to GitHub Pages” ishini kuting (1–2 daqiqa). Birinchi ishga tushishda Pages hali yoqilmagan boʻlsa, `deploy` bosqichi xato beradi: 2-qadamni bajarib, ishni **Re-run jobs** bilan qayta ishga tushiring.
5. Sayt manzili: `https://onetimurfx.github.io/SHIRINLIK/`

Har bir `main`ga push avtomatik tarzda `npm ci`, `npm test`, `npm run build` ni bajaradi va faqat hammasi oʻtsa saytni yangilaydi (`.github/workflows/deploy.yml`).

Qanday ishlaydi:
- Routing `#/...` koʻrinishida, shuning uchun sahifani yangilaganda 404 chiqmaydi.
- `base: './'`: aktivlar nisbiy yoʻlda, repo nomi yoki oʻz domeni (`CNAME`) oʻzgarsa ham kod oʻzgarmaydi. `dist/` ildizda, `/SHIRINLIK/` va chuqur yoʻlda sinalgan.
- `dist/` papkasini fayl sifatida (`file://`) ochib boʻlmaydi: `npm run preview` ishlating yoki `npm run build:single` bilan bitta HTML yigʻing.

## Pastki menyu va buyurtma oqimlari

Pastki menyu: **Bosh, Katalog, Tezkor buyurtma, Savatcha, Profil** (qidiruv — katalog ichida). Savatcha yoki Tezkor buyurtma modul oʻchirilsa, tegishli tab ham yoʻqoladi.

- **Savatcha → Buyurtma berish**: koʻp mahsulot, variant, promokod, yetkazib berish yoki olib ketish.
- **Tezkor buyurtma**: mahsulotni shu sahifada tanlab, ism/telefon/sana/vaqt/izoh kiritiladi, tasdiqlashdan oldin hamma maʼlumot koʻrsatiladi. Faqat olib ketish, toʻlov va yetkazib berish yoʻq.
- Ikkalasi ham **demo**: onlayn toʻlov va kuryer yoʻq, buyurtma faqat shu brauzerda saqlanadi.
- **Ombor**: adminda mahsulotga “Omborda (dona)” kiritilsa, savatchada va tezkor buyurtmada shu sondan oshmaydi (boʻsh — cheklanmaydi).
- **Bosh sahifa lentalari**: Chegirmadagilar, Mashhur, Eng koʻp sotilganlar, Eng arzonlari, Yangi — har biri mustaqil, chapdan oʻngga oʻzi suriladi (barmoq bilan surish/ushlash toʻxtatadi, “harakatni kamaytirish” hurmat qilinadi). “Eng koʻp sotilganlar” faqat haqiqiy maʼlumot boʻlsa koʻrinadi: adminda kiritilgan “Sotilgan soni” va shu brauzerdagi buyurtmalar.

## Maʼlum cheklovlar

- **Suratlar** Unsplash serveridan yuklanadi: internet kerak. Biror surat oʻchirilsa, kartada pushti oʻrinbosar chiqadi, sayt buzilmaydi. Mijozga koʻrsatishdan oldin hamma suratni koʻzdan kechiring yoki oʻz suratlaringizni `public/images/`ga qoʻying.
- **Demo maʼlumotlar**: narxlar, tarkib, manzil, ish vaqti va “Nega SHIRINLIK” bandidagi vaʼdalar oʻylab topilgan. Haqiqiy doʻkon uchun almashtiring (`src/data/`, `src/config/`).
- **Demo: LocalStorage**. Mahsulotlar, sozlamalar, savatcha va buyurtmalar faqat shu brauzerda, shu qurilmada saqlanadi. Boshqa qurilmadagi mijoz buyurtmasi adminga kelmaydi. Backend, haqiqiy toʻlov, SMS va yetkazib berish integratsiyasi yoʻq.
- **Backend yoʻq**: hamma maʼlumot (admin oʻzgarishlari ham) faqat shu brauzerda (LocalStorage) saqlanadi; admin kirishi haqiqiy himoya emas.
- **Brauzerlar**: Tailwind CSS 4 zamonaviy brauzerlarni talab qiladi (Chrome/Edge 111+, Safari 16.4+, Firefox 128+). Eski Android WebView’da dizayn buzilishi mumkin.
- **Bitta HTML fayl** `data:`, `blob:` yoki `about:srcdoc` manzilidan ochilsa, router xotirada ishlaydi: sahifalar almashadi, lekin brauzerning “Orqaga” tugmasi va manzil satri ishlamaydi.
- Linter (ESLint) va haqiqiy qurilmadagi avtomatik testlar hozircha yoʻq.

## Sahifalar

| Manzil | Sahifa |
| --- | --- |
| `#/` | Bosh sahifa |
| `#/katalog`, `#/katalog/:kategoriya` | Katalog: nom boʻyicha jonli qidiruv (`?q=`), filtr va saralash |
| `#/kategoriyalar` | Eski havola: `#/katalog` ga yoʻnaltiriladi (toifalar katalog ichida) |
| `#/mahsulot/:slug` | Mahsulot tafsilotlari |
| `#/qidiruv` | Eski havola: `#/katalog` ga yoʻnaltiriladi (qidiruv endi katalog tepasida) |
| `#/tezkor-buyurtma` | Tezkor buyurtma: savatchasiz, bir sahifada, faqat doʻkondan olib ketish (“Tizim → Modullar”da oʻchirsa boʻladi) |
| `#/savatcha` | Savatcha, variant tanlash, ombor chegarasi, promokod (`SHIRIN10`) |
| `#/buyurtma` | Savatchadan buyurtma berish: yetkazib berish yoki olib ketish |
| `#/profil` | Profil (ism, telefon, manzil), demo “Admin panel” tugmasi; “Sevimlilar” moduli yoqilsa — sevimlilar roʻyxati |
| `#/buyurtmalar`, `#/buyurtmalar/:id` | Buyurtmalar tarixi (shu modul bilan) |
| `#/admin` | Admin panel (demo kirish bilan) |

## Tuzilma

```
src/
  app/          marshrutlar va providerlar
  config/       doʻkon sozlamalari, bosh banner
  data/         categories.json, products.json
  domain/       sof biznes mantiq (narx, savatcha, qidiruv, buyurtma)
  services/     katalog manbai va localStorage
  store/        React holati (katalog, savatcha, foydalanuvchi, xabarlar)
  components/   ui, layout, product
  pages/        sahifalar
  test/         testlar
```

## Kategoriya va mahsulot qoʻshish

Kodni oʻzgartirish shart emas.

**Kategoriya** — `src/data/categories.json`:

```json
{ "id": "muzqaymoq", "slug": "muzqaymoq", "name": "Muzqaymoqlar", "description": "Sovuq shirinliklar",
  "image": "./images/muzqaymoq.jpg", "order": 9, "visible": true }
```

**Mahsulot** — `src/data/products.json`. `categoryId` kategoriya `id`siga mos boʻlishi kerak.

| Maydon | Vazifasi |
| --- | --- |
| `price`, `oldPrice` | Soʻmda. `oldPrice` katta boʻlsa chegirma avtomatik chiqadi |
| `availability` | `in_stock`, `preorder`, `out_of_stock` |
| `leadDays` | Tayyorlash kunlari; eng yaqin yetkazish sanasiga taʼsir qiladi |
| `options` | Variantlar (oʻlcham, soni, taʼm). Birinchi tanlov `priceDelta: 0` |
| `attributes` | Tarkib, vazn kabi qoʻshimcha maʼlumot |
| `tags` | `yangi` yorligʻi uchun |
| `images` | `https://…` manzil yoki `public/` ichidagi fayl (`./images/x.jpg`) |

`npm test` maʼlumotlardagi xatolarni (takroriy ID, notoʻgʻri kategoriya va boshqalar) topadi.

Yetkazish narxi, vaqt oraliqlari va promokodlar: `src/config/shop.ts`.

## Admin panel

Manzil: **`/#/admin`** (mahalliy: `http://localhost:5173/#/admin`, Pages: `https://<login>.github.io/<repo>/#/admin`).

**Demo kirish:** login `admin`, parol `shirinlik2026` (`src/config/admin.ts`).

> **Muhim: bu haqiqiy xavfsiz autentifikatsiya emas.** Login va parol sayt kodida ochiq yozilgan, sessiya brauzer LocalStorage’ida 12 soat saqlanadi. Backend yoʻq, shuning uchun kodni koʻrgan har kim kira oladi. Faqat namoyish uchun. Haqiqiy loyihada serverdagi autentifikatsiya va rollar kerak.

Boʻlimlar:

| Boʻlim | Nima qiladi |
| --- | --- |
| Boshqaruv paneli | Mahsulot, kategoriya, chegirma soni, narx xulosasi |
| Buyurtmalar | Shu brauzerdagi buyurtmalarni koʻrish, holat boʻyicha filtrlash va holatini oʻzgartirish (Qabul qilindi → Tayyorlanmoqda → Yakunlangan / Bekor qilingan; “Yoʻlda” faqat yetkazib berishli savatcha buyurtmasida) |
| Mahsulotlar | Qoʻshish, tahrirlash, nusxa olish, oʻchirish, qidiruv; 4 tagacha rasm yuklash; parametr va xususiyatlar |
| Kategoriyalar | Yaratish, tahrirlash, tartibi, yashirish, oʻchirish (ichida mahsulot boʻlsa boshqasiga koʻchiriladi) |
| Mahsulot turlari | Yangi mahsulot uchun shablon (birlik, xususiyatlar, parametrlar) — kodsiz yangi tur |
| Bannerlar | Bosh sahifa bannerlari: rasm, matn, tugma, tartib, yoqish/oʻchirish |
| Chegirmalar | Foiz; butun doʻkon / kategoriya / mahsulot; sana oraligʻi |
| Brend va logo | Nom, logotip (favicon ham), telefon, manzil, Telegram, Instagram |
| Dizayn sozlamalari | Asosiy rang, fon rangi, Liquid Glass shaffofligi va xiraligi, banner rasmi |
| Statistika | Koʻrishlar, qidiruvlar, kunlik grafik (faqat shu brauzerda) |
| Tizim | Modullarni yoqish/oʻchirish (savatcha, tezkor buyurtma, buyurtmalar, sevimlilar), zaxira nusxa (JSON), tiklash |

Hamma oʻzgarish doʻkonda darhol koʻrinadi va LocalStorage’da (`shirinlik:v1:site`, `shirinlik:v1:catalog`) saqlanadi. Standart dizayn oʻzgarmaydi: sozlama kiritilmaguncha asl CSS ishlaydi.

### Cheklovlar

- Maʼlumot **faqat shu brauzerda** saqlanadi. Boshqa qurilma yoki brauzerda admin oʻzgarishlari koʻrinmaydi; mijozga koʻrsatish uchun oʻsha qurilmada tahrirlang yoki “Zaxira nusxa”ni koʻchiring.
- LocalStorage ≈ 5 MB. Yuklangan rasmlar avtomatik kichraytiriladi, lekin juda koʻp rasm joyni toʻldirishi mumkin; “Tizim” boʻlimida band hajm koʻrsatiladi. Saqlab boʻlmasa, xabar chiqadi.
- Yuklangan rasm bazasi brauzer ichida: mahsulot tahrirlanganda yoki zaxira nusxada ham saqlanadi, lekin boshqa qurilmaga oʻtmaydi.
- Standart logo rangi asosiy rangga moslashmaydi: oʻz logotipingizni yuklang.
- Savatcha va buyurtma kodi saqlangan, lekin standart holatda yashirin (“Tizim” → Modullar).

### Yangi admin moduli qoʻshish

1. `src/admin/pages/` ichida sahifa komponentini yozing.
2. `src/admin/modules/index.tsx` roʻyxatiga bitta qator qoʻshing (`id`, `path`, `label`, `icon`, `element`, `group`). Menyu va marshrut avtomatik paydo boʻladi.
3. Doʻkonda koʻrinadigan yangi imkoniyat boʻlsa, `src/config/siteDefaults.ts` dagi `featureList`ga qoʻshing va `useFeature('id')` bilan tekshiring.

Katalog `CatalogRepository` interfeysi orqali yuklanadi (`src/services/catalogRepository.ts`): serverga oʻtishda yangi amalga oshirish yoziladi.

## Suratlar

Demo suratlar [Unsplash](https://unsplash.com/license)dan toʻgʻridan-toʻgʻri yuklanadi. Ular mahsulotga surat tavsifi boʻyicha tanlangan. Haqiqiy doʻkon uchun oʻz suratlaringizni `public/images/`ga qoʻying.
