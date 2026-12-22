# KEP.uz frontend

[English](README.md) · **O‘zbekcha** · [Русский](README.ru.md)

[![KEP.uz kod muharriri va KEPLang’da qabul qilingan yechim](docs/images/kep-workspace.webp)](https://kep.uz/)

[KEP.uz](https://kep.uz/) · [Kodni sinab ko‘rish](https://kep.uz/playground) · [KEPLang](https://lang.kep.uz/) · [Yechim qanday tekshiriladi?](https://github.com/archon1999/engineering-portfolio/blob/main/projects/kep.md)

KEP.uz’da dasturlashni o‘rganish, masalalar yechish va musobaqalarda qatnashish mumkin. Bu repoda kod muharriri, yechimlar tarixi, musobaqa jadvali va o‘quv materiallarini ko‘rsatadigan React ilovasi joylashgan.

## Yechim yuborilganda nima bo‘ladi?

| Amal | Tegishli kod |
| --- | --- |
| Masalani ochish va kod yozish | [Masala sahifasi](src/modules/problems/ui/pages/ProblemDetailPage) |
| O‘z testingizni kiritish yoki yechimni yuborish | [`runProblemCustomTest` va `submitProblemSolution`](src/modules/problems/application/mutations.ts) |
| Natijani va oldingi urinishlarni ko‘rish | [Urinishlar tarixi](src/modules/problems/ui/pages/ProblemsAttemptsPage) |
| Boshqa ishtirokchilar bilan natijani solishtirish | [Musobaqa jadvali](src/modules/contests/ui/pages/ContestStandingsPage) |

Yechimni server tekshiradi. Muharrirni darhol sinash uchun [Playground](https://kep.uz/playground) sahifasida [KEPLang](https://lang.kep.uz/) tilini tanlang. Quyidagi kod `5` sonini chiqaradi.

```text
chiqar(2 + 3);
```

## Kompyuterda ishga tushirish

Node.js **22.12 yoki yangiroq versiyasi** va npm kerak. Yechim yuborish va natijalarni real vaqtda olish uchun KEP.uz backendiga ulanish ham kerak. Repo ildizida quyidagi buyruqlarni bajaring.

```sh
cp .env.example .env.local
npm ci --legacy-peer-deps
npm run dev
```

[localhost:4200](http://localhost:4200) sahifasini oching. [.env.example](.env.example) asosida `.env.local` faylini sozlang. Qiymatlarni o‘zgartirgach, Vite’ni qayta ishga tushiring.

| O‘zgaruvchi | Vazifasi |
| --- | --- |
| `VITE_API_URL` | REST API manzili, masalan `http://localhost:8000/api` |
| `VITE_WS_URL` | WebSocket manzili, masalan `ws://localhost:8000/ws/` |
| `VITE_DEV_API_PROXY` | `true` bo‘lsa, so‘rovlar Vite’ning lokal proksisi orqali o‘tadi. |
| `VITE_BASIC_AUTH_LOGIN`, `VITE_BASIC_AUTH_PASSWORD` | Lokal proksi uchun ixtiyoriy qiymatlar. Odatda bo‘sh qoldiriladi. |

`VITE_*` qiymatlari brauzerda ko‘rinishi mumkin. Ularga maxfiy kalitlar va production parollarini yozmang.

## Kod tuzilishi

- [`src/app`](src/app) — marshrutlar, sahifa qoliplari, mavzular va tarjimalar.
- [`src/modules`](src/modules) — ilovaning bo‘limlari. Masalan, [problems](src/modules/problems) ichida `ui` sahifani chizadi, `application` so‘rovlarni boshqaradi, `domain` turlarni belgilaydi va `data-access` API javoblarini ilovaga moslaydi.
- [`src/shared`](src/shared) — umumiy komponentlar, hook’lar va API bilan ishlash vositalari. [Dizayn qo‘llanmasi](docs/design-system.md) Material UI 7 qoidalarini tushuntiradi.
- [`src/assets`](src/assets) — rasmlar va boshqa statik fayllar.

## O‘zgarishlarni tekshirish

```sh
npm run lint
npm run typecheck
npm run test:unit
```

`npm run check:release` ilovani yig‘adi, testlarni bajaradi, yuklanadigan fayllar hajmini, sahifalarning kerak bo‘lganda yuklanishini va SEO hujjatlarini tekshiradi hamda npm auditini ishga tushiradi. Yig‘ilgan ilovani `npm run preview` bilan ko‘rish mumkin.

<details>
<summary>API va serverga chiqarish</summary>

OpenAPI sxemasi o‘zgarganda [Orval sozlamalarini](orval.config.ts) tekshirib, `npm run orval:gen-api` buyrug‘ini bajaring. [Avtomatik yaratilgan fayllar](src/shared/api/orval/generated) qo‘lda tahrirlanmaydi.

[GitHub Actions](.github/workflows/deploy.yaml) `production` tarmog‘iga ochilgan PR’larni tekshiradi. `production` tarmog‘iga push qilingach, tekshiruvlar muvaffaqiyatli yakunlansa, ilova serverga chiqariladi. Ommaviy manzillar uchun [.env.production.example](.env.production.example) namunasi bor.

</details>
