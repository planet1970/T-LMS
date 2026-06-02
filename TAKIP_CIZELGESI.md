# T-LMS — Geliştirme Takip Çizelgesi

> **Durum Göstergeleri:** ⬜ Bekliyor · 🔵 Devam Ediyor · ✅ Tamamlandı · 🔴 Engellenmiş

---

## 📊 Genel İlerleme Özeti

| Faz | Başlık | Süre | Durum |
|-----|--------|------|-------|
| **Faz 0** | Proje Altyapısı & Kurulum | 1 Hafta | ⬜ |
| **Faz 1** | Auth & Kullanıcı Sistemi | 2 Hafta | ⬜ |
| **Faz 2** | Dashboard Katmanları | 3 Hafta | ⬜ |
| **Faz 3** | Ders & İçerik Modülü | 3 Hafta | ⬜ |
| **Faz 4** | Ödev & Sınav Modülü | 2 Hafta | ⬜ |
| **Faz 5** | Takvim, Yoklama & Notlar | 2 Hafta | ⬜ |
| **Faz 6** | Mesajlaşma & Bildirimler | 1 Hafta | ⬜ |
| **Faz 7** | Canlı Ders Entegrasyonu | 2 Hafta | ⬜ |
| **Faz 8** | AI Modülleri | 2 Hafta | ⬜ |
| **Faz 9** | Analitik & Raporlama | 2 Hafta | ⬜ |
| **Faz 10** | Mobil Uygulama | 3 Hafta | ⬜ |
| **Faz 11** | Test, Optimizasyon & Lansman | 2 Hafta | ⬜ |

**Tahmini Toplam Süre:** ~25 Hafta

---

## FAZ 0 — Proje Altyapısı & Kurulum
**Süre:** 1 Hafta | **Katman:** DevOps + Temel Mimari

### Backend Kurulum
| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 0.1 | NestJS projesi başlat | `nest new t-lms-backend` | ✅ |
| 0.2 | MSSQL veritabanı kur | Docker Compose | ✅ |
| 0.3 | Prisma ORM entegre et | `prisma init` | ✅ |
| 0.4 | Redis servisi ekle | Docker Compose | ⬜ |
| 0.5 | Swagger / OpenAPI kur | `@nestjs/swagger` | ⬜ |
| 0.6 | Logger yapılandır | Winston | ⬜ |
| 0.7 | `.env` & config modülü | `@nestjs/config` | ✅ |

### Frontend Kurulum
| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 0.8 | Next.js projesi başlat | `create-next-app` (App Router) | ✅ |
| 0.9 | Tailwind CSS kur | `tailwindcss` | ✅ |
| 0.10 | shadcn/ui kur | `npx shadcn-ui init` | ⬜ |
| 0.11 | Zustand (global state) ekle | `zustand` | ⬜ |
| 0.12 | TanStack Query ekle | `@tanstack/react-query` | ⬜ |
| 0.13 | Axios API istemcisi kur | `axios` | ⬜ |
| 0.14 | Framer Motion ekle | `framer-motion` | ⬜ |
| 0.15 | next-intl (çoklu dil) ekle | `next-intl` | ⬜ |
| 0.16 | Google Fonts entegre et | Sora + Inter | ✅ |

### Design System
| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 0.17 | CSS token dosyası oluştur | `globals.css` | ✅ |
| 0.18 | Tailwind tema yapılandır | `tailwind.config.ts` | ⬜ |
| 0.19 | Marka renk paletini tanımla | CSS custom properties | ✅ |
| 0.20 | Gradient değişkenlerini ekle | CSS | ✅ |

### DevOps
| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 0.21 | Docker Compose dosyası yaz | Docker | ⬜ |
| 0.22 | GitHub repo & branch stratejisi | `main`, `dev`, `feat/*` | ⬜ |
| 0.23 | ESLint + Prettier kur | `.eslintrc`, `.prettierrc` | ✅ |

---

## FAZ 1 — Auth & Kullanıcı Sistemi
**Süre:** 2 Hafta | **Katman:** Backend + Frontend

### Backend
| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 1.1 | User Prisma schema oluştur | Prisma | ⬜ |
| 1.2 | Rol enum tanımla (Admin/Teacher/Staff/Student) | Prisma | ⬜ |
| 1.3 | Auth modülü oluştur (NestJS) | `@nestjs/passport` | ⬜ |
| 1.4 | JWT Strategy (access token) | `passport-jwt` | ⬜ |
| 1.5 | Refresh Token mekanizması | Redis + rotation | ⬜ |
| 1.6 | Local Strategy (email + şifre) | `passport-local` | ⬜ |
| 1.7 | Şifre hashleme | `bcrypt` | ⬜ |
| 1.8 | E-posta doğrulama akışı | Nodemailer / Resend | ⬜ |
| 1.9 | Şifremi unuttum / sıfırla | Token + Redis | ⬜ |
| 1.10 | RBAC Guard (rol kontrolü) | Custom NestJS Guard | ⬜ |
| 1.11 | Rate limiting (brute-force koruması) | `@nestjs/throttler` | ⬜ |

### Frontend
| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 1.12 | Giriş sayfası (`/auth/login`) | Next.js + RHF + Zod | ⬜ |
| 1.13 | Kayıt sayfası (`/auth/register`) | Next.js + RHF + Zod | ⬜ |
| 1.14 | Şifre sıfırlama sayfası | Next.js | ⬜ |
| 1.15 | E-posta doğrulama sayfası | Next.js | ⬜ |
| 1.16 | Auth store (Zustand) | Zustand | ⬜ |
| 1.17 | Token otomatik yenileme (interceptor) | Axios | ⬜ |
| 1.18 | Protected route middleware | Next.js middleware | ⬜ |
| 1.19 | Rol bazlı yönlendirme (login sonrası) | Next.js | ⬜ |

---

## FAZ 2 — Dashboard Katmanları
**Süre:** 3 Hafta | **Katman:** Frontend (UI Yoğun)

### Ortak Layout
| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 2.1 | Ana layout bileşeni (Sidebar + TopNav) | React | ✅ |
| 2.2 | Collapsible Sidebar | Framer Motion | ⬜ |
| 2.3 | Sidebar — rol bazlı nav items | React + RBAC | ⬜ |
| 2.4 | TopNav — global arama | React | ⬜ |
| 2.5 | TopNav — bildirim zili | React | ⬜ |
| 2.6 | TopNav — kullanıcı profil dropdown | React | ⬜ |
| 2.7 | Dil seçici | next-intl | ⬜ |
| 2.8 | Dark/Light mod toggle | next-themes | ⬜ |

### Admin Dashboard (`/dashboard/admin`)
| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 2.9 | Aktif kullanıcı sayı kartı | StatCard bileşeni | ⬜ |
| 2.10 | Sistem sağlığı kartları | React | ⬜ |
| 2.11 | Günlük giriş istatistiği grafiği | Recharts | ⬜ |
| 2.12 | Ders tamamlanma oranı grafiği | Recharts | ⬜ |
| 2.13 | Son aktiviteler listesi | ActivityFeed bileşeni | ⬜ |
| 2.14 | Kullanıcı yönetim tablosu | DataTable bileşeni | ⬜ |

### Öğretmen Dashboard (`/dashboard/teacher`)
| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 2.15 | Ders listesi kartları | CourseCard bileşeni | ⬜ |
| 2.16 | Yaklaşan ödevler paneli | React | ⬜ |
| 2.17 | Öğrenci performans mini grafiği | Recharts | ⬜ |
| 2.18 | Haftalık ders planı widget'ı | React | ⬜ |
| 2.19 | Hızlı eylem butonları (FAB) | React | ⬜ |

### Öğrenci Dashboard (`/dashboard/student`)
| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 2.20 | Kayıtlı dersler kartları | CourseCard bileşeni | ⬜ |
| 2.21 | XP bar & seviye göstergesi | Gamification bileşeni | ⬜ |
| 2.22 | Streak (öğrenme serisi) widget'ı | React | ⬜ |
| 2.23 | Yaklaşan ödevler & sınavlar | React | ⬜ |
| 2.24 | Sınıf sıralaması (leaderboard) | React | ⬜ |
| 2.25 | Günlük hedef kartı | React | ⬜ |

### Öğrenci İşleri Dashboard (`/dashboard/staff`)
| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 2.26 | Öğrenci kayıt tablosu | DataTable | ⬜ |
| 2.27 | Toplu işlem araçları (bulk actions) | React | ⬜ |
| 2.28 | Duyuru yayınlama formu | RHF + Zod | ⬜ |

---

## FAZ 3 — Ders & İçerik Modülü
**Süre:** 3 Hafta | **Katman:** Backend + Frontend

### Backend
| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 3.1 | Course Prisma schema | Prisma | ✅ |
| 3.2 | Section / Lesson hiyerarşisi | Prisma | ⬜ |
| 3.3 | Ders CRUD API | NestJS + Prisma | ✅ |
| 3.4 | Dosya yükleme servisi | AWS S3 / MinIO + Multer | ⬜ |
| 3.5 | Video işleme (HLS dönüşümü) | FFmpeg (opsiyonel) | ⬜ |
| 3.6 | SCORM paketi desteği | NestJS | ⬜ |
| 3.7 | Ders kayıt (enrollment) API | NestJS + Prisma | ⬜ |

### Frontend
| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 3.8 | Ders listesi sayfası (`/courses`) | Next.js | ⬜ |
| 3.9 | Ders detay sayfası (`/courses/[id]`) | Next.js | ⬜ |
| 3.10 | Video ders oynatıcı | React Player / HLS.js | ⬜ |
| 3.11 | Ders oluşturma formu (rich text) | TipTap | ✅ |
| 3.12 | Bölüm & ünite yöneticisi | @dnd-kit (sürükle-bırak) | ⬜ |
| 3.13 | Dosya yükleme bileşeni | React + S3 | ⬜ |
| 3.14 | Ders ilerleme çubuğu | ProgressBar bileşeni | ⬜ |

---

## FAZ 4 — Ödev & Sınav Modülü
**Süre:** 2 Hafta | **Katman:** Backend + Frontend

### Ödev
| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 4.1 | Assignment Prisma schema | Prisma | ⬜ |
| 4.2 | Ödev CRUD API | NestJS | ⬜ |
| 4.3 | Dosya teslimi API | S3 + NestJS | ⬜ |
| 4.4 | Puanlama API | NestJS | ⬜ |
| 4.5 | Ödev listesi sayfası | Next.js | ⬜ |
| 4.6 | Ödev detay & teslim sayfası | Next.js + RHF | ⬜ |
| 4.7 | Kanban ödev panosu (öğretmen) | @dnd-kit | ⬜ |
| 4.8 | Puanlama ekranı (öğretmen) | Next.js | ⬜ |

### Quiz & Sınav
| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 4.9 | Quiz Prisma schema (soru bankası) | Prisma | ⬜ |
| 4.10 | Quiz CRUD API | NestJS | ⬜ |
| 4.11 | Sınav akışı API (başlat / bitir) | NestJS + Redis (timer) | ⬜ |
| 4.12 | Otomatik puanlama | NestJS | ⬜ |
| 4.13 | Quiz builder (öğretmen) | Next.js + DnD | ⬜ |
| 4.14 | Sınav sayfası (öğrenci) | Next.js | ⬜ |
| 4.15 | Sonuç & analiz sayfası | Next.js + Recharts | ⬜ |

---

## FAZ 5 — Takvim, Yoklama & Notlar
**Süre:** 2 Hafta | **Katman:** Backend + Frontend

### Takvim
| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 5.1 | Akademik takvim schema | Prisma | ⬜ |
| 5.2 | Takvim API (etkinlik CRUD) | NestJS | ⬜ |
| 5.3 | Takvim sayfası UI | react-big-calendar | ⬜ |

### Yoklama
| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 5.4 | Attendance schema | Prisma | ⬜ |
| 5.5 | Yoklama alma API | NestJS | ⬜ |
| 5.6 | QR kod yoklama sistemi | `qrcode` + NestJS | ⬜ |
| 5.7 | Yoklama raporu sayfası | Next.js + Recharts | ⬜ |

### Not Sistemi
| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 5.8 | Grade schema (ağırlıklı sistem) | Prisma | ⬜ |
| 5.9 | Not CRUD API | NestJS | ⬜ |
| 5.10 | Transkript API (PDF export) | `puppeteer` / `pdfkit` | ⬜ |
| 5.11 | Notlar sayfası (öğrenci) | Next.js | ⬜ |
| 5.12 | Not giriş ekranı (öğretmen) | Next.js | ⬜ |

---

## FAZ 6 — Mesajlaşma & Bildirimler
**Süre:** 1 Hafta | **Katman:** Backend + Frontend

| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 6.1 | Message schema | Prisma | ⬜ |
| 6.2 | Socket.io bağlantısı (NestJS) | `@nestjs/websockets` | ⬜ |
| 6.3 | Gerçek zamanlı mesajlaşma API | Socket.io | ⬜ |
| 6.4 | Push bildirim servisi | Web Push API | ⬜ |
| 6.5 | E-posta bildirim template'leri | Nodemailer + HTML | ⬜ |
| 6.6 | Mesajlaşma sayfası UI | Next.js + Socket.io-client | ⬜ |
| 6.7 | Bildirim merkezi sayfası | Next.js | ⬜ |
| 6.8 | Bildirim dropdown (TopNav) | React | ⬜ |

---

## FAZ 7 — Canlı Ders Entegrasyonu
**Süre:** 2 Hafta | **Katman:** Backend + Frontend

| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 7.1 | BigBlueButton API servisi | BBB REST API | ⬜ |
| 7.2 | Zoom API servisi | Zoom SDK | ⬜ |
| 7.3 | Canlı ders oluşturma API | NestJS | ⬜ |
| 7.4 | Ders kaydı yönetimi | NestJS + S3 | ⬜ |
| 7.5 | Canlı ders lobby sayfası | Next.js | ⬜ |
| 7.6 | Canlı ders odası embed | BBB iframe / Zoom SDK | ⬜ |
| 7.7 | Ders geçmişi & kayıt listesi | Next.js | ⬜ |

---

## FAZ 8 — AI Modülleri
**Süre:** 2 Hafta | **Katman:** Backend + Frontend

| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 8.1 | OpenAI API entegrasyonu | `openai` SDK | ⬜ |
| 8.2 | AI soru üretici servisi | NestJS + GPT-4 | ⬜ |
| 8.3 | AI içerik özeti servisi | NestJS + GPT-4 | ⬜ |
| 8.4 | AI öğrenme asistanı (chatbot) | NestJS + Streaming | ⬜ |
| 8.5 | AI performans analizi | NestJS + GPT-4 | ⬜ |
| 8.6 | Quiz builder — AI soru ekle butonu | Next.js | ⬜ |
| 8.7 | AI asistan chat UI (öğrenci) | Next.js + streaming | ⬜ |

---

## FAZ 9 — Analitik & Raporlama
**Süre:** 2 Hafta | **Katman:** Backend + Frontend

| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 9.1 | Analytics veri aggregation servisi | NestJS + Prisma | ⬜ |
| 9.2 | Platform geneli istatistik API | NestJS | ⬜ |
| 9.3 | Ders bazlı analitik API | NestJS | ⬜ |
| 9.4 | Öğrenci performans rapor API | NestJS | ⬜ |
| 9.5 | Excel export servisi | `exceljs` | ⬜ |
| 9.6 | PDF rapor export servisi | `puppeteer` | ⬜ |
| 9.7 | Admin analitik sayfası | Next.js + Recharts | ⬜ |
| 9.8 | Öğretmen performans sayfası | Next.js + Recharts | ⬜ |
| 9.9 | Öğrenci kişisel rapor sayfası | Next.js | ⬜ |

---

## FAZ 10 — Mobil Uygulama
**Süre:** 3 Hafta | **Katman:** React Native (Expo)

| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 10.1 | Expo projesi başlat | `create-expo-app` | ⬜ |
| 10.2 | Stack & Tab navigasyon | React Navigation | ⬜ |
| 10.3 | Auth ekranları (login/register) | React Native | ⬜ |
| 10.4 | Öğrenci dashboard ekranı | React Native | ⬜ |
| 10.5 | Ders listesi & detay ekranı | React Native | ⬜ |
| 10.6 | Video ders oynatıcı | `expo-av` | ⬜ |
| 10.7 | Ödev listesi & teslim | React Native | ⬜ |
| 10.8 | Push bildirim sistemi | `expo-notifications` | ⬜ |
| 10.9 | Profil & ayarlar ekranı | React Native | ⬜ |
| 10.10 | Gamification elementleri (XP, streak) | React Native | ⬜ |
| 10.11 | iOS & Android test | Expo Go / EAS Build | ⬜ |

---

## FAZ 11 — Test, Optimizasyon & Lansman
**Süre:** 2 Hafta | **Katman:** Full Stack

### Test
| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 11.1 | Backend unit testleri | Jest | ⬜ |
| 11.2 | API e2e testleri | Jest + Supertest | ⬜ |
| 11.3 | Frontend component testleri | Vitest + Testing Library | ⬜ |
| 11.4 | E2E UI testleri | Playwright | ⬜ |
| 11.5 | Yük testi | k6 | ⬜ |

### Optimizasyon
| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 11.6 | Next.js Image optimizasyonu | `next/image` | ⬜ |
| 11.7 | Lazy loading & code splitting | Next.js dynamic imports | ⬜ |
| 11.8 | API önbelleği (Redis) | Redis + NestJS Cache | ⬜ |
| 11.9 | Database query optimizasyonu | Prisma + indexler | ⬜ |
| 11.10 | Lighthouse skoru ≥ 90 | Chrome DevTools | ⬜ |

### Lansman
| # | Görev | Teknoloji | Durum |
|---|-------|-----------|-------|
| 11.11 | Sunucu kurulumu | VPS / AWS / DigitalOcean | ⬜ |
| 11.12 | SSL sertifikası | Let's Encrypt | ⬜ |
| 11.13 | Nginx reverse proxy yapılandır | Nginx | ⬜ |
| 11.14 | CI/CD pipeline kur | GitHub Actions | ⬜ |
| 11.15 | Monitoring kur | Grafana + Prometheus | ⬜ |
| 11.16 | Yedekleme stratejisi | pg_dump + cron | ⬜ |
| 11.17 | Üretim ortamı son kontrol | — | ⬜ |

---

## 🔗 Bağımlılık Haritası

```
Faz 0 (Altyapı)
  └──► Faz 1 (Auth)
          └──► Faz 2 (Dashboard)
                  └──► Faz 3 (Ders Modülü)
                          ├──► Faz 4 (Ödev & Sınav)
                          ├──► Faz 5 (Takvim & Notlar)
                          └──► Faz 7 (Canlı Ders)
               Faz 6 (Mesajlaşma) — Faz 1 tamamlandıktan sonra başlanabilir
               Faz 8 (AI)         — Faz 3 tamamlandıktan sonra başlanabilir
               Faz 9 (Analitik)   — Faz 4 + 5 tamamlandıktan sonra başlanabilir
               Faz 10 (Mobil)     — Faz 1–5 tamamlandıktan sonra başlanabilir
               Faz 11 (Lansman)   — Tüm fazlar tamamlandıktan sonra
```

---

## 🛠️ Hızlı Başlangıç Komutları

```bash
# Backend başlat
cd backend
npm install
npx prisma migrate dev
npm run start:dev

# Frontend başlat
cd frontend
npm install
npm run dev

# Docker (tüm servisler)
docker-compose up -d

# Prisma Studio (veritabanı görüntüleyici)
npx prisma studio
```

---

*Son güncelleme: Mayıs 2026*
