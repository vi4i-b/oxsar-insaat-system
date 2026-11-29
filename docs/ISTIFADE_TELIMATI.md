# "Oxşar İnşaat" İdarəetmə Sistemi — İstifadə Təlimatı

Bu təlimat **Oxşar İnşaat** komandası (müdür, sahədə işləyən ustalar) və sifarişçilər üçün gündəlik işdə dərhal istifadə olunmaq məqsədilə hazırlanıb.

**Sistemin əsas ünvanları:**
- **Əsas sayt:** https://oxsar-insaat-system-frontend-62yg.vercel.app
- **Müdür girişi:** https://oxsar-insaat-system-frontend-62yg.vercel.app/admin/login
- **Usta girişi:** https://oxsar-insaat-system-frontend-62yg.vercel.app/usta/login

---

## 1. Ümumi Məlumat (Sistem nə üçündür və kimlər istifadə edir?)

**Oxşar İnşaat** idarəetmə sistemi tikinti və hidroizolyasiya işlərini kağız-qələm olmadan, şəffaf və səliqəli şəkildə idarə etmək üçün yaradılıb. Sistem 3 sadə hissədən ibarətdir:
1. **Müdür Portalı:** Direktor bütün obyektləri, qiymət təkliflərini, işçilərin maaşını, avansları və sahədən gələn gündəlik hesabatları buradan idarə edir.
2. **Usta Portalı:** Sahədə işləyən ustalar telefonla daxil olub səhər işə başlamaqlarını, axşam görülən m² işini canlı foto-video ilə göndərir və öz yığılan maaşlarına baxa bilirlər.
3. **Müştəri İzləmə Linki:** Sifarişçi heç bir şifrə yazmadan və proqram yükləmədən WhatsApp-a göndərilən linkə toxunub təklifi təsdiqləyir, hər gün obyektin neçə faiz bitdiyini canlı kamera görüntüləri ilə izləyir və sonda Elektron Zəmanət Talonunu alır.

---

## 2. Müdür Portalı (Direktor üçün addım-addım təlimat)

### 2.1. Sistemə giriş
1. Telefon və ya kompüter brauzerindən **https://oxsar-insaat-system-frontend-62yg.vercel.app/admin/login** səhifəsini açın.
2. **"Telefon Nömrəsi"** xanasına öz nömrənizi yazın (məsələn: `0553015100`).
3. **"Şifrə"** xanasına müdir şifrənizi daxil edin (göz işarəsinə basaraq yazdığınız şifrəni yoxlaya bilərsiniz).
4. **"Müdir Panelinə Daxil Ol"** düyməsini sıxın.

> Giriş etdikdən sonra sol tərəfdə (telefonda isə aşağıda və menyuda) 5 əsas bölmə görünür: **"Analitika & Xülasə"**, **"Layihələr və Təkliflər"**, **"İşçilər, Avans və Maaş"**, **"İş Növləri & Normalar"** və **"Audit Jurnalı"**.

---

### 2.2. Yeni işçi (Usta və Fəhlə) əlavə etmək
1. Sol menyudan **"İşçilər, Avans və Maaş"** bölməsinə daxil olun.
2. Yuxarı sağdakı **"Yeni İşçi"** düyməsini sıxın.
3. Açılan pəncərədə məlumatları doldurun:
   - **"Ad, Soyad, Ata adı"**: işçinin tam adını yazın.
   - **"Vəzifə"**: **"Usta (Mobil PIN-li)"** və ya **"Fəhlə (PIN-siz)"** seçin.
   - **"Telefon"**: işçinin əlaqə nömrəsini yazın (məsələn: `0507776655`).
   - **"Günlük Maaş (₼)"**: bir iş günü üçün maaş məbləğini yazın (məsələn, usta üçün `50`, fəhlə üçün `30`).
   - **Yalnız Usta seçdikdə:** **"4 Rəqəmli Mobil PIN"** xanasına ustanın telefonda giriş üçün istifadə edəcəyi 4 rəqəmli kodu yazın (məsələn: `4821`). Fəhlələr sistemə daxil olmadığı üçün onlara PIN lazım deyil.
4. **"Qeydiyyata Al"** düyməsini sıxın.

> Lazım gələrsə işçi kartının sağ yuxarısındakı qələm işarəsi ilə maaşı və ya PIN kodu yeniləmək, yanında olan güc düyməsi ilə isə işçini müvəqqəti deaktiv etmək olar.

---

### 2.3. Yeni layihə və təklif yaratmaq
1. Sol menyuda **"Layihələr və Təkliflər"** bölməsinə keçin (və ya istənilən səhifədən **"+ Yeni Təklif"** / **"+ Yeni Təklif Yarat"** düyməsini sıxın).
2. **"Yeni Təklif / Layihə Yarat"** düyməsinə toxunun və formanı doldurun:
   - **Obyekt və müştəri:** **"Obyektin Adı"**, **"Sifarişçinin Adı və Soyadı"**, **"Ünvan"** və **"Müştəri WhatsApp Nömrəsi"** xanalarını doldurun.
   - **Qiymət və material:** **"Təchizat Növü"** (**"Materiallı"** və ya **"Yalnız İşçilik"**), materiallıdırsa **"Material Markası"**, **"1 m² Satış Qiyməti (₼)"** və **"Rəsmi Zəmanət (İl)"** rəqəmlərini yazın.
   - **"Layihə Mərhələləri (m²)"**: hər mərhələ üçün **"İş Növü"** seçin (məsələn: Astar, Sürmə, Tol), **"Mərhələ Adı"** və **"Hədəf m²"** həcmini yazın. Əlavə mərhələ lazımdırsa **"Mərhələ Əlavə Et"** düyməsini sıxın.
3. Aşağıdakı **"Canlı Təklif Kalkulyatoru"** avtomatik olaraq ümumi m², təxmini iş günü və yekun məbləği hesablayıb göstərəcək.
4. Sonda **"Təklifi Yarat və Magic-Link Al"** düyməsini sıxın.

---

### 2.4. Təklifi PDF kimi çap etmək, WhatsApp-la göndərmək və "Aktiv" etmək
Layihə yaradılan kimi **"Təklif Sənədi Hazırdır!"** pəncərəsi açılır. Burada müştəri üçün unikal izləmə linki və **"Təhvil OTP Kodu"** avtomatik hazırlanır:
- **PDF kimi yadda saxlamaq / çap etmək:** Aşağıdakı **"PDF / Çap Et"** düyməsini sıxın (sonradan obyektin daxilində də **"PDF Təklif"** düyməsi var).
- **WhatsApp-la müştəriyə göndərmək:** Yaşıl **"WhatsApp-da Göndər"** düyməsini sıxın — hazır təklif mətni və izləmə linki birbaşa müştərinin WhatsApp söhbətində açılacaq. İstəsəniz **"Müştəri Magic-Link Ünvanı"** yanındakı **"Kopyala"** düyməsi ilə də linki götürə bilərsiniz.
- **Layihəni "Aktiv" statusuna keçirmək (2 üsul var):**
  1. **Müştəri özü təsdiqləyir:** Müştəri WhatsApp-dakı linki açıb **"Təklifi Təsdiqləyirəm"** düyməsini sıxsa, layihə avtomatik **"Aktiv"** olur və ustaların telefonunda görünür.
  2. **Müdür özü keçirir:** Müştəri şifahi və ya zənglə razılaşdıqdan sonra **"Layihələr və Təkliflər"** siyahısından həmin obyekti açın, yuxarıda **"Statusu Dəyiş"** düyməsini sıxın, siyahıdan **"Aktiv (İcra gedir — ustalara görünür)"** seçib **"Statusu Təsdiqlə"** düyməsinə toxunun. *(Əgər iş müvəqqəti dayanarsa, **"Müvəqqəti Dayandırılıb"** seçib **"Dayandırılma Səbəbi"** yazmaq mütləqdir.)*

---

### 2.5. Avans vermək və dövr sonunda maaş hesablaşmasını bağlamaq
**Avans vermək:**
1. İstənilən səhifənin yuxarısından **"+ Avans Ver"** düyməsini sıxın (və ya **"İşçilər, Avans və Maaş"** bölməsində konkret işçinin kartında **"+ Avans"** düyməsinə toxunun).
2. İşçini seçin, hazır məbləğlərdən (`20 ₼`, `25 ₼`, `50 ₼`, `100 ₼`) birini seçin və ya istədiyiniz məbləği yazın.
3. **"Verilmə Tarixi"** və istəyə bağlı **"Qeyd"** əlavə edib **"Avansı Təsdiqlə"** düyməsini sıxın. Verilən avans dərhal işçinin cari balansından çıxılır.

**Maaş hesablaşmasını bağlamaq (Ay / Dövr sonu):**
1. **"İşçilər, Avans və Maaş"** bölməsində hər işçinin kartında cari dövr üzrə **"İş Günü"**, **"Ümumi Maaş"**, **"Avanslar"** və ələ ödəniləcək **"Xalis Qalıq"** avtomatik hesablanıb görünür.
2. İşçinin maaşını əlbəəl ödədikdə kartdakı yaşıl **"Ödə və Bağla"** düyməsini sıxın.
3. Tarix aralığını yoxlayıb **"Ödənildi və Dövrü Bağla"** düyməsinə toxunun.
4. Ödəniş **"Keçmiş Maaş Ödənişləri Arxivi"** bölməsinə düşür və işçinin yeni dövrü sıfır balansla açılır.

---

### 2.6. Gündəlik hesabatlara baxmaq və düzəliş etmək
1. **"Layihələr və Təkliflər"** bölməsindən istədiyiniz obyekti açın.
2. **"Gündəlik Kamera Hesabatları"** vərəqinə keçin. Burada ustaların göndərdiyi bütün günlərin tarixi, briqada heyəti, görülən m², səhər və axşam canlı foto/videoları görünür (üzərinə toxunaraq böyüdüb baxa və ya videonu izləyə bilərsiniz).
3. Əgər usta görülən m² rəqəmini səhv yazıbsa, həmin günün hesabatında **"Müdir Düzəlişi (m²)"** düyməsini sıxın:
   - **"Düzəldilmiş Real Kvadratmetr (m²)"** xanasına düzgün rəqəmi yazın;
   - **"Düzəliş Səbəbi"** xanasını doldurun (ən azı 10 hərf olmalıdır — bütün düzəlişlər **"Audit Jurnalı"** bölməsində yadda qalır);
   - **"Düzəlişi Təsdiqlə"** düyməsini sıxın. Obyektin ümumi faizi avtomatik yenilənəcək.

---

## 3. Usta Portalı (Sahədə işləyən ustalar üçün addım-addım təlimat)

> **Vacib qayda:** Sistemə yalnız briqada başçısı olan **Usta** daxil olur. Fəhlələrin telefonla giriş etməsinə ehtiyac yoxdur.

### 3.1. Telefondan giriş qaydası
1. Telefonun brauzerində **https://oxsar-insaat-system-frontend-62yg.vercel.app/usta/login** ünvanını açın.
2. **"Telefon Nömrəniz"** xanasına öz nömrənizi yazın.
3. Ekrandakı rəqəmlərlə müdürün sizə verdiyi **4 rəqəmli PIN kodu** yığın.
4. **"Daxil Ol"** düyməsini sıxın. *(İlk dəfə kamera icazəsi istənsə, mütləq **"İcazə ver"** seçin.)*

---

### 3.2. Səhər işə başlayanda ("Addım 1: Səhər Çekini (İşə Başladım)")
1. **"1. Bu Gün Getdiyiniz Aktiv Obyekt"** siyahısından bu gün işlədiyiniz obyektin üzərinə toxunun.
2. **"2. Yanınızda İşləyən Fəhlə / Usta"** bölməsində bu gün sizinlə sahədə olan fəhlələri və ya köməkçi ustaları işarələyin *(bu çox vacibdir — işarələməsəniz, həmin günün maaşı fəhləyə yazılmır)*. Tək işləyirsinizsə, heç kimi seçmədən davam edin.
3. **"Canlı Kameranı Aç (Foto və ya 5–10 san. Video)"** düyməsinə toxunun:
   - Şəkil çəkmək üçün **"Foto"** → **"Şəkli İndi Çək"**, qısa video üçün **"5–10 san. Video"** → **"Video Çəkilişi Başlat (maks. 10 san.)"** və sonra **"Videonu Saxla"** düyməsini sıxın.
   - *(Qalereyadan köhnə şəkil seçmək bağlıdır — yalnız canlı kamera işləyir.)*
4. Sonda mavi **"İŞƏ BAŞLADIM"** düyməsini sıxın. İş gününüz açılır.

---

### 3.3. Axşam işi bitirəndə ("Addım 2: Axşam Çekini (İş Gününü Bitir)")
Gün ərzində işinizi yekunlaşdırdıqda yenidən Usta Portalını açın — ekranda **"İŞ GÜNÜ AÇIQDIR"** xəbərdarlığı və axşam forması hazır görünəcək:
1. **"1. İşlədiyiniz Mərhələni Seçin"** hissəsindən bu gün gördüyünüz iş mərhələsinə toxunun.
2. **"2. Bu Gün Görülən Həcm (m²)"** xanasına bu gün gördüyünüz kvadratmetr həcmini yazın. *(Qalıq həcmdən artıq rəqəm yazılsa, sistem qəbul etmir.)*
3. **"3. İşlənən Material və ya Qeyd"** xanasına sərf olunan material və ya işlə bağlı qısa məlumat yazın (məsələn: *"6 vedrə sürmə mastika vuruldu"*).
4. **"Canlı Kameranı Aç (Foto və ya 5–10 san. Video)"** düyməsi ilə görülən işin canlı fotosunu və ya videosunu çəkin.
5. Yaşıl **"TƏSDİQLƏ VƏ İŞ GÜNÜNÜ BİTİR"** düyməsini sıxın. Həm o günkü m², həm də sizin və seçdiyiniz fəhlələrin günlük maaşı avtomatik hesablanır.

> **Qeyd:** Göndərilmiş hesabat **Kilidlənib** statusuna düşür və usta tərəfindən silinə və ya dəyişdirilə bilməz. Səhv yazmısınızsa, müdürə məlumat verin.

---

### 3.4. Layihə tam (100%) bitəndə təhvil vermək
1. Obyektin bütün mərhələləri 100%-ə çatdıqda həmin obyektin kartının altında sarı **"100% Bitib — Müştəri OTP Kodu ilə Təhvil Ver"** düyməsi açılır.
2. Müştəridən onun telefonundakı **4 rəqəmli təhvil kodunu** soruşun.
3. Sarı düyməyə toxunub kodu daxil edin və **"Təhvili Təsdiqlə"** düyməsini sıxın. Obyekt rəsmi şəkildə **Tamamlandı** sayılır.

---

### 3.5. Pul kisəsi ("Mənim Hesabım") bölməsi
Aşağı menyudakı yaşıl **"Mənim Hesabım"** düyməsinə toxunaraq öz maaş cədvəlinizi canlı görə bilərsiniz (bu bölmə yalnız baxmaq üçündür):
- Yuxarıda ələ alacağınız **"Alınacaq Xalis Qalıq Maaş"** məbləği görünür.
- Onun altında **"İş Günü"**, **"Ümumi Maaş"** və çıxılan **"Avanslar"** cəmi göstərilir.
- Aşağıdakı 3 vərəqdən detallara baxa bilərsiniz:
  - **"Avanslar"**: nə vaxt və nə qədər avans götürmüsünüz;
  - **"Günlərim"**: hansı tarixdə, hansı obyektdə neçə m² işləmisiniz;
  - **"Arxiv"**: əvvəlki dövrlərdə bağlanmış və tam ödənilmiş maaşlar.

---

## 4. Müştəri Portalı (Sifarişçi üçün qısa izah — WhatsApp-la göndərmək üçün hazır mətn)

Müştəriyə **WhatsApp-da Göndər** düyməsi ilə linki atdıqdan sonra aşağıdakı hazır izahı da kopyalayıb göndərə bilərsiniz:

> **Salam! "Oxşar İnşaat" tərəfindən obyektiniz üçün şəxsi Canlı İzləmə Kabineti yaradılıb.**
>
> Sizə göndərilən linkin üzərinə toxunmaqla **heç bir proqram yükləmədən və şifrə yazmadan** bütün prosesi izləyə bilərsiniz:
> 1. **Təklifin təsdiqi:** Açılan səhifədə qiymət təklifi, zəmanət müddəti və iş planı ilə tanış olub **"Təklifi Təsdiqləyirəm"** düyməsini sıxa bilərsiniz (lazım olarsa **"PDF Təklifi Çap Et"** ilə sənədi saxlaya bilərsiniz).
> 2. **Gündəlik canlı izləmə:** İşlər başlayandan sonra eyni linkdə obyektin neçə faiz tamamlandığını və **"Gündəlik Şəffaflıq Lenti"** bölməsində ustaların hər gün səhər-axşam canlı kamera ilə çəkdiyi foto və videoları görə bilərsiniz.
> 3. **İşin təhvili və Zəmanət Talonu:** İşlər 100% bitdikdə həmin səhifədə sizin üçün **4 rəqəmli təsdiq kodu (OTP)** açılacaq. İşi yoxlayıb bəyəndikdən sonra bu 4 rəqəmli kodu (və ya sizə təqdim olunan təhvil kodunu) sahədəki ustaya deyin, yaxud elə öz telefonunuzda **"İşi Təhvil Aldım və Təsdiqləyirəm"** düyməsini sıxın — bununla iş rəsmən təhvil alınır və **Rəsmi Elektron Zəmanət Talonunuz** aktivləşir.
