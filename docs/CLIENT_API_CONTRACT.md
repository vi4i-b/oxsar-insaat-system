# 🏠 "OXŞAR İNŞAAT" — MÜŞTƏRİ MAGIC-LINK PORTALI (`/p/:magicToken`) API CONTRACT
**Versiya:** 1.0.0  
**Tarix:** 2026-11-29  
**Saat Qurşağı:** `Asia/Baku` (UTC+04:00)  
**Təyinat:** Frontend (`React + TypeScript + Vite` — Məhəmməd) və Backend (`Node.js + Express + Prisma` — Cəlil) arasında **şifrəsiz və qeydiyyatsız Müştəri İzləmə Kabineti (`/p/:magicToken`)** üçün 100% uyğun texniki müqavilə sənədi.

---

## 1. Qlobal Qaydalar və Təhlükəsizlik Sərhədi

### 1.1. Baza URL və Marşrut Prefiksi
- **Frontend Müştəri Linki:** `https://oxsarinsaat.az/p/:magicToken` *(lokal: `http://localhost:5173/p/:magicToken`)*
- **Backend API Baza URL:** `http://localhost:5000/api/public` *(istehsalat: `https://api.oxsarinsaat.az/api/public`)*
- Express qoşulması (`backend/src/index.js`):
  ```js
  app.use('/api/public', publicClientRoutes);
  ```

### 1.2. Autentifikasiya və Məxfilik Qaydaları (Kritik!)
- **Qeydiyyatsız Giriş:** Müştəri heç bir şifrə və ya JWT token daxil etmir. Giriş açarı yalnız `projects.magic_token` (12+ simvollu kriptoqrafik təsadüfi sətir) dəyəridir.
- **Məlumat İzolyasiyası:** Hər `magic_token` yalnız tək bir layihənin icazə verilən məlumatlarını qaytarır. `status === 'PASSIV'` olan (ləğv/arxiv edilmiş) layihələr müştəriyə bağlı/arxivləşmiş kimi göstərilir (`404 PROJECT_LINK_INACTIVE`).
- **Kommersiya Sirri Qoruması (Backend cavaba DAXİL ETMƏMƏLİDİR):**
  - `project_materials` (alınmış materialların alış qiymətləri və maya dəyəri)
  - `labor_cost`, `net_profit`, `profit_margin_percent`, `daily_wage`
  - Ustaların və fəhlələrin şəxsi telefon nömrələri, avansları, `is_below_norm` daxili audit bayraqları
- **4 Rəqəmli OTP Məxfiliyi:**
  - Layihənin ümumi icrası **100%-ə çatana qədər** (`total_completed_m2 < total_target_m2`) cavabda `otp_code: null` qaytarılmalıdır.
  - Yalnız bütün mərhələlər 100% bitdikdə (`is_ready_for_handover === true`) müştərinin ekranında `otp_code` (məs: `"8492"`) aktivləşir ki, müştəri işi yoxlayıb kodu ustaya desin və ya özü təsdiqləsin.

---

## 2. Endpoint Detalları

### 2.1. Müştəri Kabineti Məlumatları (`GET /api/public/p/:magicToken`)
- **Təyinat:** Müştəri WhatsApp-dan gələn linkə toxunduqda layihənin cari statusuna uyğun bütün 4 bloku (Təklif sənədi, Canlı proqres barı, Gündəlik səhər/axşam foto-video lenti, OTP təhvil və Elektron Zəmanət Talonu) göstərmək.
- **Auth:** Public (Magic-Link Token ilə)
- **URL Params:** `magicToken` *(string, required)*
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "message": "Müştəri izləmə kabineti məlumatları təqdim edildi.",
    "data": {
      "id": "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      "magic_token": "ox-9k2m8a1b3c",
      "name": "Badamdar Villa",
      "address": "Bakı şəhəri, Səbail rayonu, Badamdar qəs. 3-cü massiv ev 14",
      "client_name": "Rüstəm Şirinov",
      "status": "AKTIV",
      "pause_reason": null,
      "supply_type": "MATERIALLI",
      "material_brand": "TechnoNICOL Premium",
      "price_per_m2": 50.00,
      "total_amount": 90000.00,
      "warranty_years": 5,
      "created_at": "2026-11-10T09:30:00+04:00",
      "completed_at": null,
      "warranty_expires_at": null,
      "is_ready_for_handover": false,
      "otp_code": null,
      "company": {
        "name": "Oxşar İnşaat",
        "field": "Hidroizolyasiya və Dam Örtükləri",
        "phone": "+994501234567"
      },
      "progress": {
        "total_target_m2": 1800.00,
        "total_completed_m2": 1050.00,
        "percentage": 58.3,
        "estimated_days_total": 8.0,
        "worked_days_so_far": 2
      },
      "stages": [
        {
          "id": "stage-01",
          "work_type_name": "Astar və Təmizlik",
          "stage_name": "Mərhələ 1: Astar və səthin təmizlənməsi",
          "target_m2": 600.00,
          "completed_m2": 600.00,
          "progress_percent": 100.0,
          "is_completed": true
        },
        {
          "id": "stage-02",
          "work_type_name": "Sürmə İzolyasiya",
          "stage_name": "Mərhələ 2: Sürmə izolyasiya 1-ci və 2-ci qat",
          "target_m2": 600.00,
          "completed_m2": 450.00,
          "progress_percent": 75.0,
          "is_completed": false
        }
      ],
      "daily_logs": [
        {
          "id": "log-01",
          "work_date": "2026-11-18",
          "stage_name": "Mərhələ 2: Sürmə izolyasiya 1-ci və 2-ci qat",
          "usta_name": "Rüstəm Usta",
          "crew_count": 2,
          "morning_time": "08:45:12",
          "morning_media_url": "https://.../badamdar_20261118_morning.jpg",
          "evening_time": "18:15:40",
          "evening_media_url": "https://.../badamdar_20261118_evening.jpg",
          "done_m2": 300.00,
          "material_note": "6 vedrə sürmə mastika sərf olundu, səth tam qurudu."
        }
      ]
    }
  }
  ```
  - **Qeyd (`daily_logs`):** Müştəriyə yalnız `status === 'CLOSED'` olan (tamamlanmış) gündəlik hesabatlar `work_date DESC` sırası ilə göstərilir.
  - **Qeyd (`warranty_expires_at`):** Layihə `TAMAMLANDI` olduqda `completed_at` tarixinin üzərinə `warranty_years` il əlavə edilərək ISO tarix və ya `YYYY-MM-DD` kimi qaytarılır (Frontend özü də `completed_at + warranty_years` olaraq ehtiyat hesablama aparır).
- **Xətalar:**
  - `404 PROJECT_NOT_FOUND`: Bu linkə uyğun layihə tapılmadı.
  - `404 PROJECT_LINK_INACTIVE`: Layihə passiv/arxiv statusundadır.

---

### 2.2. Blok 1: Rəsmi Təklifin Müştəri Tərəfindən Onlayn Təsdiqi (`POST /api/public/p/:magicToken/approve`)
- **Təyinat:** Layihə `GOZLEMEDE` statusunda olduqda müştəri **"Təklifi Təsdiqləyirəm"** düyməsini sıxır.
- **Atomar Backend Məntiqi (`prisma.$transaction`):**
  1. Layihəni `magic_token` ilə tapır və `status === 'GOZLEMEDE'` olduğunu yoxlayır (`AKTIV` və ya digər statusdadırsa `409 PROPOSAL_ALREADY_PROCESSED`).
  2. `projects.status` dəyərini `'AKTIV'` edir (bu an obyekt avtomatik ustaların `/usta` ekranına düşür!).
  3. `audit_logs` cədvəlinə qeyd yazır: `action: 'CLIENT_APPROVED_PROPOSAL'`, `target_table: 'projects'`, `actor_id: null`, `details: { client_name, magic_token }`.
- **Request Body (`application/json`):** Boş `{}` (və ya istəyə bağlı `{ "client_comment": "..." }`).
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "message": "Təklif uğurla təsdiqləndi! Layihəniz icra qrafikinə əlavə olundu.",
    "data": {
      "id": "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      "status": "AKTIV",
      "updated_at": "2026-11-29T16:10:00+04:00"
    }
  }
  ```

---

### 2.3. Blok 4: Müştərinin Birbaşa Təhvil Təsdiqi (`POST /api/public/p/:magicToken/confirm-handover`)
- **Təyinat:** Bütün mərhələlər 100% bitdikdə (`total_completed_m2 >= total_target_m2` və `status === 'AKTIV'`), müştəri ya ekrandakı 4 rəqəmli OTP kodunu ustaya deyir (`/api/usta/projects/:id/complete-otp`), ya da öz telefonunda birbaşa **"İşi Təhvil Aldım və Təsdiqləyirəm"** düyməsini sıxaraq layihəni rəsmən bağlayır və **Rəsmi Elektron Zəmanət Talonunu** aktivləşdirir.
- **Atomar Backend Məntiqi (`prisma.$transaction`):**
  1. `total_completed_m2 >= total_target_m2` olduğunu yoxlayır (`400 PROJECT_NOT_100_PERCENT`).
  2. `projects.status = 'TAMAMLANDI'`, `projects.completed_at = new Date()` yazır.
  3. `audit_logs` cədvəlinə `action: 'CLIENT_CONFIRMED_HANDOVER'` qeydi əlavə edir.
- **Request Body (`application/json`):**
  ```json
  {
    "otp_code": "8492"
  }
  ```
  *(Frontend təsadüfi klikləmənin qarşısını almaq üçün müştəridən təsdiq pəncərəsində ekrandakı OTP kodunu təsdiqləməsini və ya birbaşa göndərilməsini təmin edir).*
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "message": "Təbriklər! İşin təhvili rəsmən təsdiqləndi və Elektron Zəmanət Talonunuz aktivləşdirildi.",
    "data": {
      "id": "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      "status": "TAMAMLANDI",
      "completed_at": "2026-11-29T16:25:00+04:00",
      "warranty_years": 5
    }
  }
  ```

---

## 3. Endpoint Xülasə Cədvəli

| HTTP Metodu | URL | Təyinat | İcazə |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/public/p/:magicToken` | Müştəri izləmə kabineti (Təklif, %, Foto/Video lenti, OTP, Zəmanət) | Public (Magic-Link) |
| `POST` | `/api/public/p/:magicToken/approve` | `GOZLEMEDE` olan rəsmi təklifi təsdiqləyib `AKTIV` etmək | Public (Magic-Link) |
| `POST` | `/api/public/p/:magicToken/confirm-handover` | 100% bitmiş işi təhvil alıb `TAMAMLANDI` və Zəmanət Talonunu açmaq | Public (Magic-Link) |
