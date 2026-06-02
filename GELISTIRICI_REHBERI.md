# T-LMS — Geliştirici Rehberi

> **"Öğrenmeyi Birlikte Geliştiriyoruz"**
> Modern eğitim kurumları için yeni nesil Öğrenme Yönetim Sistemi

---

## 📌 Proje Kimliği

| Alan | Detay |
|------|-------|
| **Proje Adı** | T-LMS |
| **Slogan** | Öğrenmeyi Birlikte Geliştiriyoruz |
| **Tip** | SaaS LMS Platformu |
| **Mimari** | Dashboard-First, Multi-Tenant, API-First |
| **Hedef Kitle** | Üniversiteler, Eğitim Kurumları, Kurumsal Şirketler |

---

## 🏗️ Proje Mimarisi

```
T-LMS
├── frontend/                     → Next.js Web Uygulaması (Port: 3000)
│   └── src/
│       ├── app/                  → Sayfa dosyaları (Next.js 14+ App Router)
│       │   ├── page.tsx          → Ana Dashboard
│       │   ├── courses/page.tsx  → Dersler Yönetimi
│       │   ├── students/page.tsx → Öğrenciler Yönetimi
│       │   └── instructors/page.tsx → Eğitmenler Yönetimi
│       ├── components/           → ⭐ Yeniden kullanılabilir UI bileşenleri
│       │   ├── DashboardLayout.tsx  → Sidebar + Header + içerik sarıcı
│       │   └── Modal.tsx            → Evrensel modal bileşeni
│       ├── lib/                  → API servisleri, yardımcı fonksiyonlar
│       ├── hooks/                → Custom React hook'ları
│       └── public/               → Logo, resimler
│
├── backend/                      → NestJS API Sunucusu (Port: 3001)
│   └── src/
│       ├── academic/             → Fakülte, Bölüm, Eğitmen, Ders CRUD
│       │   ├── academic.service.ts      → Tüm akademik iş mantığı
│       │   ├── faculty.controller.ts    → /faculties endpoint
│       │   ├── department.controller.ts → /departments endpoint
│       │   ├── instructor.controller.ts → /instructors endpoint
│       │   └── course.controller.ts     → /courses endpoint
│       ├── students/             → Öğrenci CRUD + Toplu Yükleme
│       │   ├── students.service.ts      → Öğrenci iş mantığı
│       │   └── students.controller.ts   → /students endpoint
│       └── prisma/               → Prisma veritabanı servisi
│   └── prisma/
│       ├── schema.prisma         → SQL Server veri modeli
│       └── seed.ts               → (Devre dışı) Seed verisi yok
│
└── GELISTIRICI_REHBERI.md        → Bu rehber belgesi
```

---

## 🎨 Marka & Görsel Kimlik

### Renk Paleti

```css
/* Ana Marka Renkleri */
--color-primary:      #2563EB;   /* Electric Blue    — Ana renk */
--color-indigo:       #4F46E5;   /* Indigo           — İkincil ana renk */
--color-purple:       #7C3AED;   /* Soft Purple      — Vurgu rengi */
--color-cyan:         #06B6D4;   /* Cyan             — Destek rengi */
--color-mint:         #10B981;   /* Mint Green       — Başarı rengi */
--color-orange:       #F97316;   /* Orange Accent    — Uyarı rengi */
--color-coral:        #EF4444;   /* Coral Red        — Hata rengi */
--color-dark:         #0F172A;   /* Dark Navy        — Koyu arka plan */
--color-light:        #F1F5F9;   /* Soft Gray        — Açık arka plan */

/* Ana Gradient */
--gradient-primary:   linear-gradient(135deg, #2563EB, #7C3AED);
--gradient-secondary: linear-gradient(135deg, #06B6D4, #2563EB);
--gradient-hero:      linear-gradient(135deg, #4F46E5, #7C3AED, #06B6D4);

/* Renk Kullanım Oranı */
/* Electric Blue + Indigo: %60 | Cyan/Mint: %20 | Orange/Coral: %10 | Neutral: %10 */
```

### Tipografi

```css
/* Google Fonts */
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Inter:wght@300;400;500;600&display=swap');

/* Başlık — Sora */
--font-heading: 'Sora', sans-serif;
/* Kullanım: h1-h4, hero başlıklar, dashboard istatistikler, önemli vurgular */

/* Gövde — Inter */
--font-body: 'Inter', sans-serif;
/* Kullanım: paragraflar, formlar, tablolar, menüler, açıklamalar */
```

### Tasarım Token'ları

```css
/* Köşe Yarıçapları */
--radius-sm:   8px;
--radius-md:   12px;
--radius-lg:   16px;
--radius-xl:   24px;
--radius-full: 9999px;

/* Gölgeler */
--shadow-sm:  0 1px 3px rgba(0,0,0,0.08);
--shadow-md:  0 4px 16px rgba(37,99,235,0.10);
--shadow-lg:  0 8px 32px rgba(37,99,235,0.15);
--shadow-glow: 0 0 24px rgba(79,70,229,0.25);

/* Boşluklar */
--space-xs:  4px;
--space-sm:  8px;
--space-md:  16px;
--space-lg:  24px;
--space-xl:  32px;
--space-2xl: 48px;
--space-3xl: 64px;

/* Animasyon Süreleri */
--transition-fast:   150ms ease;
--transition-base:   250ms ease;
--transition-slow:   400ms ease;
--transition-spring: 300ms cubic-bezier(0.34, 1.56, 0.64, 1);
```

### İkon Sistemi

- **Kütüphane:** `lucide-react` veya `phosphor-react`
- **Stil:** Outline (dolgu yok), rounded edges, minimal çizgiler
- **Boyut Skalası:** 16px / 20px / 24px / 32px

---

## 👥 Kullanıcı Rolleri & İzinler

| Rol | Kod | Açıklama |
|-----|-----|----------|
| **Admin** | `ROLE_ADMIN` | Tam sistem erişimi, kullanıcı yönetimi, platform ayarları |
| **Teacher** | `ROLE_TEACHER` | Ders oluşturma, ödev/sınav yönetimi, öğrenci takibi |
| **Student Affairs** | `ROLE_STAFF` | Kayıt işlemleri, not transferi, akademik takvim |
| **Student** | `ROLE_STUDENT` | Ders izleme, ödev teslimi, profil yönetimi |

---

## 📋 Modül Listesi

### 🔐 Auth Modülü
- JWT tabanlı kimlik doğrulama (Access + Refresh token)
- Rol tabanlı yetkilendirme (RBAC)
- Şifremi unuttum / Şifre sıfırlama
- E-posta doğrulama
- Oturum yönetimi

### 📚 Ders Modülü (Courses)
- Ders oluşturma & düzenleme (Rich Text Editör)
- Bölüm / Ünite yapısı (hiyerarşik)
- Video ders desteği (HLS / MP4)
- Dosya yükleme & materyal yönetimi
- SCORM desteği
- Ders kategorileri
- Öğrenci kaydı & ön koşul sistemi

### 📝 Ödev Modülü (Assignments)
- Ödev oluşturma (metin, dosya, çoklu seçenek)
- Teslim tarihi & geç teslim yönetimi
- Dosya yükleme (PDF, Word, ZIP)
- Kanban tarzı ödev panosu (öğretmen görünümü)
- Otomatik & manuel puanlama

### 🧪 Sınav & Quiz Modülü
- Soru bankası sistemi
- Soru tipleri: çoktan seçmeli, doğru/yanlış, açık uçlu, boşluk doldurma
- Zaman sınırlı sınav
- AI destekli soru oluşturma
- Anlık sonuç gösterimi
- Detaylı sınav raporu

### 📅 Takvim & Yoklama
- Akademik takvim (fakülte / bölüm bazlı)
- Ders yoklama takibi (manuel & otomatik)
- QR kod ile yoklama
- Devamsızlık limiti bildirimleri

### 📊 Not & Analitik
- Not girişi & hesaplama (ağırlıklı ortalama)
- Transkript oluşturma
- Öğrenci performans grafikleri
- Sınıf bazlı analitik
- Export: PDF, Excel

### 💬 Mesajlaşma & Bildirim
- Bire bir mesajlaşma
- Ders duyuruları
- Push bildirim (web + mobil)
- E-posta bildirimleri
- Sistem bildirimleri

### 🎮 Gamification Sistemi
- XP puanları
- Seviye sistemi
- Başarı rozetleri
- Öğrenme serisi (streak)
- Sınıf sıralaması (leaderboard)
- Günlük hedefler

### 🤖 AI Modülleri
- AI soru üretici (GPT tabanlı)
- AI öğrenme asistanı (chatbot)
- AI performans analitiği
- Otomatik içerik özeti

### 🎥 Canlı Ders (Live)
- BigBlueButton entegrasyonu
- Zoom API entegrasyonu
- Microsoft Teams entegrasyonu
- Google Meet entegrasyonu
- Ders kayıt yönetimi

---

## 🛠️ Teknoloji Stack'i

### Frontend
| Katman | Teknoloji | Sürüm |
|--------|-----------|-------|
| Framework | Next.js (App Router) | 14+ |
| UI State | Zustand | 4+ |
| Server State | TanStack Query | 5+ |
| Styling | Tailwind CSS | 3+ |
| UI Kütüphanesi | shadcn/ui + özel bileşenler | — |
| Form | React Hook Form + Zod | — |
| Grafikler | Recharts veya Chart.js | — |
| Rich Text | TipTap (Editör) | — |
| Drag & Drop | @dnd-kit/core | — |
| Animasyon | Framer Motion | — |
| İkonlar | lucide-react | — |
| Tarih | date-fns | — |
| HTTP | Axios | — |
| Çoklu dil | next-intl | — |

### Backend
| Katman | Teknoloji | Sürüm |
|--------|-----------|-------|
| Framework | NestJS | 10+ |
| Veritabanı | MSSQL (SQL Server) | 2019+ |
| ORM | Prisma | 5+ |
| Auth | Passport.js (JWT + Local) | — |
| Cache | Redis | 7+ |
| Queue | Bull (Redis tabanlı) | — |
| Dosya | AWS S3 / MinIO | — |
| Mail | Nodemailer / Resend | — |
| Realtime | Socket.io | — |
| Doküman | Swagger / OpenAPI | — |
| Test | Jest + Supertest | — |

### DevOps & Altyapı
| Katman | Teknoloji |
|--------|-----------|
| Container | Docker + Docker Compose |
| CI/CD | GitHub Actions |
| Reverse Proxy | Nginx |
| SSL | Let's Encrypt (Certbot) |
| Monitoring | Grafana + Prometheus |
| Log | Winston + Loki |
| Cloud | AWS / DigitalOcean / Hetzner |

### Mobil (Opsiyonel)
| Katman | Teknoloji |
|--------|-----------|
| Framework | React Native (Expo) |
| Navigation | React Navigation |
| State | Zustand |
| HTTP | Axios |

---

## 🖥️ Dashboard Panel Hisleri

### Admin Paneli
- Koyu tonlar ağırlıklı (Dark Navy: `#0F172A`)
- Veri yoğun, analitik odaklı
- Büyük sayı istatistikleri
- Sistem sağlık göstergeleri
- Gerçek zamanlı grafikler

### Öğretmen Paneli
- Balanced light/dark
- Kanban tarzı görev panosu
- Renkli durum etiketleri (tag)
- Haftalık planlayıcı
- Öğrenci listesi tabloları

### Öğrenci Paneli
- Açık renkler, canlı tonlar
- Gamification elementleri öne çıkar
- XP bar, rozet vitrin
- Motivasyon kartları
- Hızlı erişim butonları

---

## 📄 Temel Sayfalar (Sayfa Haritası)

```
/                         → Landing Page (Public)
/auth/login               → Giriş
/auth/register            → Kayıt
/auth/forgot-password     → Şifre Sıfırlama
/auth/verify-email        → E-posta Doğrulama

/dashboard                → Rol bazlı ana dashboard (redirect)
/dashboard/admin          → Admin Dashboard
/dashboard/teacher        → Öğretmen Dashboard
/dashboard/student        → Öğrenci Dashboard
/dashboard/staff          → Öğrenci İşleri Dashboard

/courses                  → Ders Listesi
/courses/[id]             → Ders Detayı
/courses/[id]/lessons/[lessonId] → Ders İçeriği / Video
/courses/create           → Ders Oluştur (Teacher/Admin)

/assignments              → Ödev Listesi
/assignments/[id]         → Ödev Detayı & Teslim
/assignments/[id]/grade   → Puanlama Ekranı (Teacher)

/quizzes                  → Sınav Listesi
/quizzes/[id]             → Sınav Ekranı
/quizzes/[id]/results     → Sonuç Ekranı

/live                     → Canlı Ders Lobby
/live/[id]                → Canlı Ders Odası

/calendar                 → Akademik Takvim
/messages                 → Mesajlaşma
/grades                   → Notlar & Transkript
/attendance               → Yoklama

/analytics                → Analitik & Raporlar
/users                    → Kullanıcı Yönetimi (Admin)
/settings                 → Platform Ayarları
/profile                  → Profil & Hesap
/notifications            → Bildirim Merkezi
```

---

## 🎯 UI Bileşen Kütüphanesi

### Temel Bileşenler

```tsx
// Buton varyantları
<Button variant="primary" />   // Gradient mavi-mor, glow efekti
<Button variant="secondary" /> // Outline, minimal
<Button variant="ghost" />     // Transparent, hover efekti
<Button variant="danger" />    // Kırmızı, silme işlemleri

// Kart yapısı
<Card>                         // Yumuşak köşe, hafif gölge, beyaz arka plan
<GlassCard>                    // Glassmorphism efekti

// Durum etiketleri
<Badge variant="success" />    // Mint Green
<Badge variant="warning" />    // Orange
<Badge variant="error" />      // Coral Red
<Badge variant="info" />       // Cyan
<Badge variant="purple" />     // Soft Purple

// Veri gösterimi
<StatCard icon label value trend />   // Dashboard istatistik kartı
<ProgressBar value max color />       // İlerleme çubuğu
<ActivityFeed items />                // Aktivite akışı
<Timeline events />                   // Zaman çizelgesi

// Skeleton yükleyici (zorunlu)
<SkeletonCard />
<SkeletonTable />
<SkeletonList />
```

### Animasyon Kuralları

```tsx
// Sayfa geçişi — Framer Motion
const pageVariants = {
  initial:  { opacity: 0, y: 12 },
  animate:  { opacity: 1, y: 0 },
  exit:     { opacity: 0, y: -12 }
};

// Kart hover — CSS
.card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  transition: var(--transition-base);
}

// Buton tıklama — CSS
.btn:active {
  transform: scale(0.97);
}
```

---

## 🔌 API Sözleşmesi (REST)

### Genel Kurallar
- **Base URL:** `https://api.t-lms.com/v1`
- **Auth Header:** `Authorization: Bearer <access_token>`
- **Response Formatı:**
```json
{
  "success": true,
  "data": { ... },
  "meta": { "page": 1, "total": 100 }
}
```
- **Hata Formatı:**
```json
{
  "success": false,
  "error": {
    "code": "COURSE_NOT_FOUND",
    "message": "Ders bulunamadı.",
    "statusCode": 404
  }
}
```

### Endpoint Yapısı
```
GET    /courses              → Ders listesi (filtre, sayfalama)
POST   /courses              → Ders oluştur
GET    /courses/:id          → Ders detayı
PUT    /courses/:id          → Ders güncelle
DELETE /courses/:id          → Ders sil

GET    /users                → Kullanıcı listesi
POST   /auth/login           → Giriş (JWT al)
POST   /auth/refresh         → Token yenile
POST   /auth/logout          → Çıkış
```

---

## 🌐 Çoklu Dil Desteği

- **Kütüphane:** `next-intl`
- **Desteklenen Diller:** Türkçe (`tr`), İngilizce (`en`)
- **Dosya Yapısı:** `/messages/tr.json`, `/messages/en.json`
- **Tarih Formatı:** `date-fns/locale` ile yerel formatlama
- **URL Yapısı:** `/tr/dashboard`, `/en/dashboard`

---

## 🔒 Güvenlik Gereksinimleri

- [ ] JWT (Access: 15dk, Refresh: 7 gün)
- [ ] Refresh token rotation
- [ ] Rate limiting (API Gateway)
- [ ] CORS yapılandırması
- [ ] Helmet.js (HTTP güvenlik başlıkları)
- [ ] Input validation & sanitization (Zod + class-validator)
- [ ] SQL injection koruması (Prisma ORM)
- [ ] XSS koruması
- [ ] RBAC middleware (her route için)
- [ ] Dosya upload güvenliği (MIME type kontrolü)

---

## 📱 Responsive Breakpoint'ler

```css
/* Mobile First */
/* xs: 0px    — Varsayılan */
/* sm: 640px  — Büyük telefon */
/* md: 768px  — Tablet */
/* lg: 1024px — Laptop */
/* xl: 1280px — Desktop */
/* 2xl: 1536px — Geniş ekran */

/* Sidebar davranışı */
/* <lg: Gizli (overlay drawer) */
/* >=lg: Sabit sidebar */

/* Dashboard grid */
/* Mobile: 1 kolon */
/* Tablet: 2 kolon */
/* Desktop: 3-4 kolon */
```

---

## 📦 Alt Ürün Yapısı

| Ürün | Açıklama | Durum |
|------|----------|-------|
| **T-LMS Core** | Ana LMS sistemi (temel modüller) | MVP |
| **T-LMS Live** | Canlı ders altyapısı (BBB/Zoom) | Faz 2 |
| **T-LMS AI** | AI soru üretici + asistan modülü | Faz 3 |
| **T-LMS Campus** | Üniversite paketi (çok fakülte) | Faz 3 |
| **T-LMS Cloud** | Multi-tenant SaaS sürümü | Faz 4 |
| **T-LMS Analytics** | Gelişmiş raporlama & BI | Faz 4 |

---

## 🧩 Kod Standartları

### Dosya İsimlendirme
```
components/CourseCard.tsx      → PascalCase (React bileşeni)
hooks/useCourseData.ts         → camelCase (hook)
lib/api/courses.ts             → camelCase (servis)
app/courses/[id]/page.tsx      → Next.js App Router
types/course.types.ts          → camelCase + .types
constants/routes.ts            → camelCase + .constants
```

### TypeScript Kuralları
- `strict: true` zorunlu
- `any` kullanımı yasak (eslint ile engelle)
- Interface > Type alias (API tipleri için)
- Enum yerine `as const` obje

### Commit Mesajı Formatı
```
feat(courses): ders oluşturma modalı eklendi
fix(auth): refresh token çift gönderim hatası düzeltildi
style(dashboard): kart hover animasyonu güncellendi
refactor(api): servis katmanı ayrıştırıldı
docs(readme): kurulum adımları güncellendi
```

## 🧠 Kritik İş Mantığı & Veritabanı Kuralları

T-LMS platformundaki akademik yapı ve ders yönetimi için aşağıdaki kurallar **kesinlikle** uygulanmalıdır:

1. **Aktif / Pasif Durum Zorunluluğu (`isActive`):**
   - Sistemdeki tüm temel tanımlamalar (**Fakülte**, **Bölüm**, **Eğitmen**, **Ders**) mutlaka bir `isActive` (Boolean) alanına sahip olmalıdır.
   - Tanımlama formlarında ve listelerinde, kullanıcının bu durumu yönetebileceği ve görebileceği açık bir Aktif/Pasif arayüz seçeneği bulunmalıdır.
   - Pasif durumdaki birimler (örneğin pasif bir fakülte veya eğitmen) ilişkili diğer alt formlarda (örneğin bölüm veya ders ekleme dropdown listelerinde) gösterilmemeli ve seçilememelidir.

2. **Ders Kodu ve Eğitmen Tekilliği (`@@unique([code, instructorId])`):**
   - Ders kodları küresel olarak tekil değildir. Aynı ders kodu farklı eğitmenler için tanımlanabilir.
   - Ancak, **aynı ders kodu (`code`) ve eğitmen (`instructorId`) kombinasyonu tekil olmalıdır.** Bir eğitmen, aynı kodlu dersi birden fazla kez açamaz.
   - Bu durum veritabanı seviyesinde `@@unique` indeksiyle, backend tarafında ise `ConflictException` kontrolüyle güvenceye alınmıştır.

3. **Fakülte & Eğitmen İlişkisi:**
   - Eğitmen tanımlanırken mutlaka bağlı olduğu **Fakülte** seçilmelidir.
   - Ders eklenirken, seçilen fakülteye göre eğitmen listesi dinamik olarak filtrelenmelidir.

---

## 🧩 Frontend Bileşen Mimarisi

### 1. Temel Kural: Modüler Geliştirme

Her yeni sayfa dosyası (`app/*/page.tsx`), büyüdüğünde aşağıdaki kurallara göre bölünmelidir:

```
Bir bileşen dosyası 400 satırı geçerse → Parçalara bölünmeli
Birden fazla sayfada aynı UI tekrar ediyorsa → components/ klasörüne alınmalı
Modal, form veya filtre paneli → Ayrı bileşen dosyası olmalı
```

### 2. Mevcut Bileşenler (`frontend/src/components/`)

| Bileşen | Dosya | Açıklama | Prop'lar |
|---------|-------|----------|----------|
| **DashboardLayout** | `DashboardLayout.tsx` | Tüm sayfaları saran sidebar + header layout | `children` |
| **Modal** | `Modal.tsx` | Evrensel, erişilebilir modal bileşeni | `isOpen`, `onClose`, `title`, `subtitle`, `badge`, `footer`, `maxWidth` |
| **StatusBadge** | `StatusBadge.tsx` | Aktif/Pasif durum rozeti (tıklanabilir veya salt okunur) | `isActive`, `onClick?`, `size?`, `activeLabel?`, `passiveLabel?` |
| **EmptyState** | `EmptyState.tsx` | Boş liste / içerik yok durumu göstergesi | `icon?`, `title`, `description?`, `action?` |
| **FacultyFilterBar** | `FacultyFilterBar.tsx` | Fakülteye göre filtre buton çubuğu | `faculties`, `selectedFacultyId`, `onChange`, `label?` |

### 3. Modal Bileşeni Kullanım Kılavuzu

`Modal` bileşeni tüm popup/dialog ihtiyaçları için kullanılmalıdır. **Sayfalarda inline olarak kendi `fixed div` modal'ı oluşturulmamalıdır.**

```tsx
import Modal from "@/components/Modal";

// Temel Kullanım
<Modal
  isOpen={showModal}
  onClose={() => setShowModal(false)}
  title="Modal Başlığı"
  subtitle="Alt açıklama metni"
  badge="ROZET METNİ"
  maxWidth="2xl"     // "sm" | "md" | "lg" | "xl" | "2xl"
  footer={           // İsteğe bağlı footer (yoksa varsayılan "Kapat" butonu gelir)
    <>
      <span>Sol taraf bilgi</span>
      <button onClick={() => setShowModal(false)}>Kapat</button>
    </>
  }
>
  {/* Modal içeriği buraya */}
  <div>...</div>
</Modal>
```

**Özellikler:**
- ESC tuşu ile kapatma (otomatik)
- Backdrop tıklaması → Modal kapanmaz (güvenli)
- Body scroll kilitleme (otomatik)
- Responsive `maxWidth` desteği
- `footer` prop'u verilmezse varsayılan "Kapat" butonu gösterilir

### 4. Sayfa Yapısı Kuralları

Her `page.tsx` dosyası şu katmanlı yapıyı takip etmelidir:

```tsx
"use client";

// 1. İmportlar: React hooks, bileşenler, ikonlar
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import Modal from "@/components/Modal";

// 2. Fallback verisi (backend offline iken görsel sürekliliği için)
const fallbackData = [...];

// 3. Ana bileşen
export default function XxxPage() {
  // a. State tanımları
  const [data, setData] = useState([]);

  // b. useEffect: API veri çekme
  useEffect(() => { fetchData(); }, []);

  // c. Handler fonksiyonları
  const handleSubmit = async () => { ... };

  // d. Türetilmiş/hesaplanan değerler
  const filteredData = data.filter(...);

  // e. JSX return: DashboardLayout içinde
  return (
    <DashboardLayout>
      {/* Modal'lar en üste (portal yerine sibling olarak) */}
      <Modal isOpen={showModal} ...>...</Modal>

      {/* Sayfa içeriği */}
      <div>...</div>
    </DashboardLayout>
  );
}
```

### 5. Fallback Veri Deseni

Backend'e bağlanılamazsa frontend tamamen çalışmaya devam etmelidir:

```tsx
// Sayfa dosyasının en üstünde fallback tanımla
const fallbackFaculties = [
  { id: 1, name: "...", code: "...", isActive: true }
];

// API çekme fonksiyonunda:
try {
  const res = await fetch("http://localhost:3001/faculties");
  if (res.ok) {
    const data = await res.json();
    setFaculties(data);  // ✅ Gerçek veri
  } else {
    setFaculties(fallbackFaculties);  // ⚠️ Fallback
  }
} catch {
  setFaculties(fallbackFaculties);  // ⚠️ Fallback
}
```

---

## 🔌 Gerçekleştirilen API Endpoint'leri

Backend base URL: `http://localhost:3001`

### Fakülteler (`/faculties`)
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| `GET` | `/faculties` | Tüm fakülteleri listele (departments + instructors dahil) |
| `POST` | `/faculties` | Yeni fakülte oluştur |
| `PATCH` | `/faculties/:id` | Fakülte güncelle |
| `PATCH` | `/faculties/:id/toggle` | Aktif/Pasif durumu değiştir |

### Bölümler (`/departments`)
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| `GET` | `/departments` | Tüm bölümleri listele (fakülte + dersler dahil) |
| `GET` | `/departments?facultyId=1` | Fakülteye göre filtrele |
| `POST` | `/departments` | Yeni bölüm oluştur |
| `PATCH` | `/departments/:id` | Bölüm güncelle |
| `PATCH` | `/departments/:id/toggle` | Aktif/Pasif durumu değiştir |

### Eğitmenler (`/instructors`)
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| `GET` | `/instructors` | Tüm eğitmenleri listele (fakülte + dersler dahil) |
| `POST` | `/instructors` | Yeni eğitmen oluştur |
| `PATCH` | `/instructors/:id` | Eğitmen güncelle |
| `PATCH` | `/instructors/:id/toggle` | Aktif/Pasif durumu değiştir |

### Dersler (`/courses`)
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| `GET` | `/courses` | Tüm dersleri listele (bölüm > fakülte + eğitmen dahil) |
| `POST` | `/courses` | Yeni ders oluştur |
| `PATCH` | `/courses/:id` | Ders güncelle |
| `PATCH` | `/courses/:id/toggle` | Aktif/Pasif durumu değiştir |

### Öğrenciler (`/students`)
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| `GET` | `/students` | Tüm öğrencileri listele (fakülte + bölüm dahil) |
| `POST` | `/students` | Tekil öğrenci kaydı |
| `POST` | `/students/bulk` | Toplu öğrenci yükleme (Excel'den) |
| `PATCH` | `/students/:id` | Öğrenci güncelle |
| `PATCH` | `/students/:id/toggle` | Aktif/Pasif durumu değiştir |

> **Not:** Duplicate kayıt kontrolleri backend tarafında gerçekleştirilir. Aynı öğrenci numarası veya e-posta adresi ile kayıt girişiminde `ConflictException` (HTTP 409) fırlatılır.

---

## 🗄️ Veritabanı Şeması (Özet)

```
Faculties ──< Departments ──< Courses
     │                └────────────────< Students
     └──< Instructors ──> Courses
```

### Ortak Alanlar (Tüm tablolarda)
```prisma
isActive    Boolean  @default(true)   // Aktif/Pasif kontrolü
createdAt   DateTime @default(now())  // Kayıt oluşturma tarihi
updatedAt   DateTime @updatedAt       // Son güncelleme tarihi
createdBy   String?  // Kaydı oluşturan kullanıcı
updatedBy   String?  // Kaydı güncelleyen kullanıcı
```

### Önemli Kısıtlamalar
- `Courses.@@unique([code, instructorId])` → Aynı eğitmene aynı kod ile iki ders açılamaz
- `Students.studentNo` → `@unique` (sistem genelinde tekil)
- `Departments.code` → `@unique` (sistem genelinde tekil)
- `Faculties.code` → `@unique` (sistem genelinde tekil)

---

## ✅ Geliştirme Kuralları (Checklist)

Her yeni özellik için:
- [ ] TypeScript tipleri tanımlandı (`types/`)
- [ ] API endpoint belgelendi (Swagger)
- [ ] Loading state (skeleton) eklendi
- [ ] Error state (empty state) eklendi
- [ ] Mobile responsive kontrol yapıldı
- [ ] Dark mode uyumluluğu test edildi
- [ ] RBAC izinleri kontrol edildi
- [ ] Unit test yazıldı (kritik logic için)
- [ ] i18n çeviri anahtarları eklendi
- [ ] Performans: lazy loading / code splitting

---

*Bu doküman T-LMS projesinin tüm geliştirme sürecinde referans alınacak ana rehber belgesidir.*  
*Son güncelleme: Mayıs 2026 — Frontend bileşen mimarisi, API endpoint dokümantasyonu ve veritabanı şeması eklendi.*
