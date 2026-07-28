# LidNazorat — Backend

Kompyuteringizga hech narsa o'rnatmasdan, bulutda ishga tushirish yo'riqnomasi.

## 1. GitHub'ga yuklash
1. github.com'da bepul hisob oching (agar yo'q bo'lsa)
2. Yangi repository yarating (masalan `lidnazorat-backend`)
3. Ushbu papkadagi barcha fayllarni o'sha repositoryga yuklang (GitHub sayti orqali "Add file → Upload files" tugmasi bilan ham bo'ladi — kod yozish shart emas)

## 2. Ma'lumotlar bazasini yaratish
1. railway.app saytida hisob oching (GitHub orqali kirish mumkin)
2. "New Project" → "Provision PostgreSQL" — bir necha soniyada tayyor bo'ladi
3. Yaratilgan bazaning "Variables" bo'limidan `DATABASE_URL` qiymatini nusxalab oling

## 3. Serverni joylashtirish
1. O'sha Railway loyihasida "New" → "GitHub Repo" → repositoryingizni tanlang
2. "Variables" bo'limiga quyidagilarni qo'shing:
   - `DATABASE_URL` — 2-qadamda olgan qiymat
   - `JWT_SECRET` — o'zingiz o'ylab topgan uzun tasodifiy matn (masalan 40 ta belgidan iborat)
   - `RESEND_API_KEY` — quyidagi 4-qadamda olasiz (hozircha bo'sh qoldirsangiz ham bo'ladi, kod terminalda ko'rinadi)
   - `RESEND_FROM_EMAIL` — hozircha `onboarding@resend.dev` qoldiring
3. Railway avtomatik ravishda kodni o'qib, serverni ishga tushiradi
4. "Settings → Networking" bo'limidan sizga tayinlangan manzilni (masalan `lidnazorat-backend.up.railway.app`) ko'rasiz — bu sizning backend manzilingiz

## 4. Haqiqiy email yuborish uchun (ixtiyoriy, lekin tavsiya etiladi)
1. resend.com saytida bepul hisob oching
2. API Key yarating, uni Railway'dagi `RESEND_API_KEY` ga qo'ying
3. Shundan so'ng OTP kodlar haqiqiy emailga boradi

## 5. Frontendni ulash
Hozirgi `reklama-monitoring.html` faylidagi soxta funksiyalar (`doLogin`, `addAccount` va h.k.) o'rniga backend manzilingizga `fetch()` so'rovlari yozilishi kerak — bu keyingi qadam, men buni alohida qilib beraman.

## Fayllar tuzilmasi
```
server.js          — asosiy server
db.js              — ma'lumotlar bazasi ulanishi va jadvallar
mailer.js          — OTP kodni email orqali yuborish
middleware/auth.js — token tekshiruvi
routes/auth.js     — ro'yxatdan o'tish, tasdiqlash, kirish
routes/accounts.js — reklama akkauntlari va kreativlar
```
