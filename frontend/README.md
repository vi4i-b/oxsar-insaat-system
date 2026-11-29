# Oxşar İnşaat — 3 Portallı Vahid Frontend (`/admin`, `/usta`, `/p/:magicToken`)

`docs/API_CONTRACT.md`, `docs/USTA_API_CONTRACT.md` və `docs/CLIENT_API_CONTRACT.md` sənədlərinə 100% uyğun hazırlanmış **React + TypeScript + Vite + Tailwind CSS** veb-tətbiqi (PWA).

## İşə Salma

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

- **1. Müdir Portalı (`/admin`):** `http://localhost:5173/admin/login`
- **2. İşçi / Usta Sahə Portalı (`/usta`):** `http://localhost:5173/usta/login`
- **3. Müştəri Magic-Link Portalı (`/p/:magicToken`):** `http://localhost:5173/p/<unikal-token>`

## Backend İnteqrasiyası (`VITE_API_URL=http://localhost:5000/api`)

- **Müdir Portalı:** `/api/admin/*` — 25 Endpoint (`oxsar_admin_token`)
- **İşçi (Usta) Portalı:** `/api/usta/*` — 9 Endpoint (`oxsar_usta_token`)
- **Müştəri Magic-Link Portalı:** `/api/public/p/:magicToken/*` — 3 Public Endpoint (şifrəsiz və qeydiyyatsız)

## Bütün 3 Portalın İmkanları

### Portal 1 — Müdir Portalı (`/admin`)
- Analitika Dashboard, Layihələr & 5 dəqiqəlik PDF/WhatsApp Təklif Generatoru, Gündəlik Kamera Loqlarına Müdir düzəlişi (foto + video dəstəyi), Obyekt Materialları, İşçilər/Avans/Maaş bağlanışı, İş Növləri & Normativlər, Audit Jurnalı.

### Portal 2 — İşçi (Usta) Mobil Portalı (`/usta`)
- 4 rəqəmli sensor PIN klaviaturası, WebRTC **Canlı Kamera Audit Kilidi** (qalereya bağlıdır), Səhər Çekini (`İŞƏ BAŞLADIM`), Axşam Çekini (`İŞ GÜNÜNÜ BİTİR` + qalıq m² kilidi), 100% bitmiş obyekti müştəri OTP kodu ilə təhvil vermə və Read-Only şəxsi balans (`Mənim Hesabım`).

### Portal 3 — Müştəri Magic-Link Kabineti (`/p/:magicToken`)
- **Blok 1:** Rəsmi qiymət təklifi cədvəli, çap edilə bilən PDF təklif və birbaşa **"Təklifi Təsdiqləyirəm"** onlayn təsdiq düyməsi (`GOZLEMEDE` → `AKTIV`).
- **Blok 2:** Canlı ümumi hazırlıq faizi (`%`), mərhələlər üzrə ayrı-ayrı proqres barları və hava/texnoloji fasilə bildirişi.
- **Blok 3:** Gündəlik Şəffaflıq Lenti — ustanın səhər və axşam çəkdiyi zaman damğalı foto və videolar.
- **Blok 4:** İş 100% bitdikdə **4 rəqəmli Təhvil OTP Kodu** + birbaşa təhvil təsdiqi və **`TAMAMLANDI`** olduqda çap edilə bilən **Oxşar İnşaat Rəsmi Elektron Zəmanət Talonu**.
