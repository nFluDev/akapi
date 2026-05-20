# Global University Rankings API & Scraper

Bu proje, **Times Higher Education (THE)** ve diğer global üniversite sıralama sitelerinden veri çeken, bunları devasa bir JSON havuzunda birleştiren ve yüksek fonksiyonelliğe sahip bir API üzerinden servis eden profesyonel bir araçtır.

## 🚀 Özellikler

*   **Geniş Kapsam:** 3,900+ üniversite ve 144+ ülke verisi.
*   **Derin Geçmiş:** 2019 - 2025 arası 7 yıllık tarihsel veri havuzu.
*   **Çoklu Sıralama:** Dünya Sıralaması, Etki (Impact), Asya, Genç Üniversiteler ve Bölüm Bazlı (CS, Mühendislik vb.) sıralamalar.
*   **Gelişmiş API:** Sayısal filtreleme (min/max öğrenci, puan vb.) ve dinamik sıralama desteği.
*   **Namespace Yapısı:** `/api/the` gibi kaynağa özel endpointler ile ölçeklenebilir mimari.

## 🛠️ Kurulum

1.  Bağımlılıkları yükleyin:
    ```bash
    npm install
    ```

2.  Veri havuzunu oluşturun (Scrape):
    ```bash
    npm run scrape
    ```

3.  API Sunucusunu başlatın:
    ```bash
    npm start
    ```

## 📡 API Kullanımı (THE - Times Higher Education)

### Base URL: `http://localhost:3000/api/the`

#### 1. Üniversiteleri Listele & Filtrele
`GET /universities`

**Parametreler:**
*   `year`: (Zorunlu değil ama önerilir) `2025`, `2024` ...
*   `location`: Ülke adı (örn: `Turkey`, `United Kingdom`).
*   `search`: Üniversite adında arama.
*   `minStudents` / `maxStudents`: Öğrenci sayısı aralığı.
*   `minIntl` / `maxIntl`: Uluslararası öğrenci % aralığı.
*   `minTeaching` / `minResearch`: Teknik puan filtreleri.
*   `sortBy`: Sıralama kriteri (`stats_number_students`, `scores_research` vb.).
*   `order`: `desc` (azalan) veya `asc` (artan).

**Örnek:**
`GET /api/the/universities?location=Turkey&year=2025&minStudents=10000&sortBy=stats_number_students&order=desc`

#### 2. Desteklenen Ülkeler
`GET /countries`

#### 3. Mevcut Yıllar
`GET /years`

## 📂 Dosya Yapısı

*   `scraper.ts`: THE web sitesinden verileri çeken ana script.
*   `api.ts`: Express.js tabanlı gelişmiş API sunucusu.
*   `public/`: Dokümantasyon ve kullanıcı arayüzü (Frontend).
*   `data/`: Çekilen tüm verilerin saklandığı JSON havuzu.

## ⚠️ Hata Mesajları
Veri bulunamadığında alanlarda **`err_dataNotFound`** etiketi döner. Bu, kaynağın o yıl için ilgili veriyi sağlamadığı anlamına gelir.
