# Kişisel Portfolyo Web Sitesi Proje Planı (`yeni_plan.md`)

**Proje Sahibi:** Cemal Gürsel Kar  
**Hedef Alan Adı / Kullanıcı:** `visitor@cemalgurselkar:~$`  
**Konsept:** Tek Ekran (16:9) Retro CRT / Pixel-Art İnteraktif Terminal Portfolyo  

---

## 1. Genel Bakış ve Tasarım Felsefesi

Bu proje, klasik CV veya kaydırmalı (scroll) portfolyo siteleri yerine; ziyaretçiyi doğrudan bir **Linux/Bash terminal ortamında** karşılayan, retro CRT monitör estetiğine ve pixel-art detaylara sahip interaktif bir web uygulamasıdır.

### Temel Tasarım İlkeleri
* **Tek Ekran (16:9) Odaklı Yapı:** Sayfa dikey olarak uzamaz; masaüstü ekranlarda tam `100vh` (16:9 çerçeve oranı korunarak) tek bir retro monitör ekranı içinde çalışır.
* **Hibrit Kullanım (Hem Klavye Hem Fare):** Teknik ziyaretçiler komut yazabilir (`cat`, `ls`, `clear`, `help`), teknik olmayan ziyaretçiler (İK, yöneticiler) ise ekrandaki renkli dosya ve dizinlere **tıklayarak** aynı komutları otomatik çalıştırabilir.
* **Sade ve Yönlendirici:** Üst menü/buton kalabalığı yoktur. Projeler ve dış kaynaklar için kısa tek satırlık özetler sunulur ve doğrudan ilgili **GitHub** depolarına yönlendirme yapılır.

---

## 2. Görsel Kimlik ve UI Bileşenleri

### 2.1. Renk Paleti ve Tipografi
* **Arka Plan (CRT Ekran):** Koyu antrasit/siyah (`#0A0E12` - `#11161C` arası hafif radyal degrade).
* **Çerçeve:** Koyu gri/siyah retro plastik monitör kasası ve hafif iç gölge.
* **Metin Renkleri:**
  * Komut İstemi (`visitor@cemalgurselkar:~$`): Parlak Fosfor Yeşili (`#39FF14` / `#4AF626`)
  * Tıklanabilir Dizinler & Linkler (`projects/`, `[GitHub ->]`): Parlak Cyan / Turkuaz (`#00E5FF`)
  * Standart Çıktı Metinleri: Kırık Beyaz / Açık Gri (`#E2E8F0`)
  * Vurgular & Etiketler (`[Tıkla]`, `[ML / AI]`): Sıcak Sarı / Amber (`#FFB000`)
* **Font Ailesi:** `JetBrains Mono`, `Fira Code` veya retro piksel hissi için `VT323` / `Press Start 2P` (başlık ve rozetlerde).
* **CRT Efektleri:** Hafif tarama çizgileri (CSS `scanlines`), düşük opaklıklı fosfor parlaması (`text-shadow`) ve yanıp sönen blok imleç (`█`).

### 2.2. Ekran Yerleşimi (Layout)
1. **Üst Pencere Çubuğu:** Sol tarafta terminal ikonu ve `visitor@cemalgurselkar:~` başlığı; sağ tarafta `CLI v3.5-AI-PORTFOLIO` bilgisi.
2. **Hero / Header Alanı:**
   * Sol tarafta ASCII/Pixel çerçeve içinde **`CEMAL GÜRSEL KAR`** ve altında `[ Artificial Intelligence & Data ]` etiketi.
   * Sağ tarafta kod yazan geliştirici, robot kolu ve `AI` ekranı içeren özel **Pixel-Art illüstrasyon** (SVG veya Canvas/PNG).
3. **Ana Terminal Akışı (Interactive Viewport):** Komutların ve çıktıların listelendiği alan.
4. **Alt Durum Çubuğu (Status Bar):** `[ MODE: INTERACTIVE ] | [ SHELL: BASH ] | [ Tıklanabilir Linkler Aktif ] | Yazın veya öğelere tıklayın...`

---

## 3. Açılış Senaryosu ve Komut Mimarisi

### 3.1. Sayfa İlk Açıldığında Çalışacak Komutlar
Site yüklendiğinde ekran boş gelmez; **ilk iki komut otomatik olarak çalışmış** (veya hızlı typewriter efektiyle yazılmış) şekilde görünür:

1. **`cat personal.txt`**
   ```text
   CEMAL GÜRSEL KAR | AI & Data Engineering
   Çukurova University - Computer Engineering (2021-2026)
   E-posta: cemalgurselkar@gmail.com | Tel: +90 551 110 8559 | Adana/Mersin
   Makine öğrenmesi, veri mühendisliği ve LLM tabanlı otonom sistemler üzerine çalışıyorum.
   Komutları yazabilir veya doğrudan tıklayabilirsiniz.
   ```

2. **`ls -la`** (Tüm öğeler tıklanabilir linklerdir)
   ```text
   total 48
   drwxr-xr-x  projects/        [Tıkla] -> AI, LLM & Data Pipelines
   drwxr-xr-x  experience/      [Tıkla] -> Tech House & FlyRank AI
   -rw-r--r--  personal.txt     [Tıkla] -> İletişim & Eğitim Detayları
   -rw-r--r--  skills.txt       [Tıkla] -> PyTorch, Python, Spark, Kafka...
   -rwxr-xr-x  github_profile   [GitHub ->] -> github.com/cemalgurselkar
   ```

### 3.2. Desteklenen Komutlar ve Tıklama Etkileşimleri

| Tetikleyici (Tıklama veya Yazma) | Çalışan Komut | Çıktı ve Davranış |
| :--- | :--- | :--- |
| `projects/` tıklanınca | `ls projects/` | Projelerin tek satırlık özetlerini ve `[GitHub ->]` linklerini listeler. |
| `experience/` tıklanınca | `cat experience/recent` | Staj ve iş deneyimlerini özetler. |
| `skills.txt` tıklanınca | `cat skills.txt` | Teknik yetkinlikleri kategorize edilmiş şekilde gösterir. |
| `personal.txt` tıklanınca | `cat personal.txt` | Kişisel bilgileri ve iletişim detaylarını tekrar yazdırır. |
| `github_profile` tıklanınca | *(Dış Bağlantı)* | Yeni sekmede `https://github.com/cemalgurselkar` adresini açar. |
| `help` yazılınca | `help` | Kullanılabilir tüm terminal komutlarının listesini gösterir. |
| `clear` yazılınca | `clear` | Terminal geçmişini temizler ve başlangıç prompt'una döner. |

### 3.3. Ekran Taşmasını Önleme Kuralı (16:9 Tek Ekran Koruma)
* Terminal çıktıları 16:9 çerçeve yüksekliğini aşmaya başladığında:
  * **Seçenek A (Önerilen):** Yeni bir dizin/dosya tıklandığında mevcut eski çıktılar otomatik temizlenir (üstteki `cat personal.txt` ve `ls -la` sabit kalır, sadece en alttaki aktif çıktı güncellenir). Böylece sayfa asla aşağı kaymaz.
  * **Seçenek B:** Terminal iç alanında gizli scrollbar (`overflow-y: auto`) ile otomatik en alta odaklanma (`scrollIntoView`).

---

## 4. İçerik Veritabanı (CV Verileri)

### 4.1. Projeler (`ls projects/`)
Her proje tek satırda özetlenir ve doğrudan GitHub reposuna bağlanır:
* **`[01] LLM-Autonomous-Robot`** — LLM tabanlı doğal dil ile otonom robot kontrol sistemi (Graduation Thesis) `[GitHub ->]`
* **`[02] Financial-Research-Agent`** — LangGraph ve Gemini tabanlı çoklu ajan finansal araştırma sistemi `[GitHub ->]`
* **`[03] Vectorch`** — NumPy tabanlı kalıcı vektör veritabanı (1M vektör benchmark, 19.97ms p50) `[GitHub ->]`
* **`[04] astraRag`** — Hibrit arama (BM25 + Qdrant HNSW) ve adaptif yönlendirmeli RAG motoru `[GitHub ->]`
* **`[05] Qwen2.5-Coder-PEFT`** — LoRA ile alana özgü kodlama görevleri için ince ayar (Fine-Tuning) `[GitHub ->]`
* **`[06] MarketStream`** — Apache Kafka, PySpark, Airflow ve DuckDB ile uçtan uca piyasa veri hattı `[GitHub ->]`

### 4.2. Deneyimler (`cat experience/recent`)
* **AI Engineering Intern @ Technology House**
  * Endüstriyel üretim hatlarında balık tespiti ve sayımı için **YOLOv11** tabanlı bilgisayarlı görü pipeline'ı geliştirildi (**%89 doğruluk** ve özel takip algoritması).
* **AI & Data Engineer @ FlyRank AI**
  * **MarketStream** projesi kapsamında Kafka, PySpark, Airflow, PostgreSQL, Parquet ve DuckDB kullanarak gerçek zamanlı veri akışı ve analitik depolama mimarisi kuruldu.

### 4.3. Yetkinlikler (`cat skills.txt`)
* **`[ML / AI]`**: PyTorch, Scikit-Learn, XGBoost, LangChain, LangGraph, Ollama, YOLOv11, PEFT/LoRA, RAG
* **`[Data / Ops]`**: Python, Apache Spark, Kafka, Airflow, SQL, PostgreSQL, Qdrant, DuckDB, Parquet, Docker, Linux, FastAPI

---

## 5. Teknik Geliştirme ve Yol Haritası

### 5.1. Önerilen Teknoloji Yığını
* **Framework:** React (Vite) veya Next.js (Static Export ile ücretsiz GitHub Pages / Vercel yayını için ideal).
* **Stil:** Tailwind CSS + Özel CRT/Scanline CSS sınıfları.
* **İkon & Pixel Art:** Özel tasarlanmış SVG pixel-art karakter/robot bileşeni.
* **Veri Yönetimi:** Tüm proje, deneyim ve yetkinlik verilerinin kolayca güncellenebilmesi için tek bir `src/data/portfolioData.ts` dosyası.

### 5.2. Geliştirme Adımları
1. **Adım 1 (Kurulum & İskelet):** Vite + React + TypeScript + Tailwind CSS kurulumu; 16:9 CRT monitör çerçevesi ve scanline efektlerinin oluşturulması.
2. **Adım 2 (Veri Yapısı):** CV bilgilerinin (`personal`, `projects`, `experience`, `skills`) JSON/TS formatında yapılandırılması ve gerçek GitHub repo linklerinin eklenmesi.
3. **Adım 3 (Terminal Motoru):** Komut ayrıştırıcı (command parser), `Tab` ile otomatik tamamlama, ok tuşları ile komut geçmişi (`ArrowUp` / `ArrowDown`) ve tıklanabilir komut tetikleyicilerinin kodlanması.
4. **Adım 4 (Mobil Uyumluluk):** Küçük ekranlarda (mobil/tablet) klavye yazma zorluğunu aşmak için dokunmatik tıklanabilir öğelerin büyük ve erişilebilir hale getirilmesi.
5. **Adım 5 (Yayınlama):** Vercel veya GitHub Pages üzerinden canlıya alma ve performans/SEO ayarları.