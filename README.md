# Global University Rankings API

Bu dokümantasyon, `akapi` projesi kapsamında sağlanan API'nin detaylı kullanım klavuzudur.

## 📡 Genel Endpoint: `/api/the/universities`

### Parametreler

| Parametre | Açıklama | Örnek |
| :--- | :--- | :--- |
| `year` | Veri yılı | 2025 |
| `location` | Ülke ismi (bkz: Ülkeler listesi) | Turkey |
| `search` | Üniversite adı (İçerir) | Koç |
| `minStudents` | Minimum öğrenci sayısı | 5000 |
| `sortBy` | Sıralanacak metrik (bkz: Metrikler) | scores_research |
| `order` | Sıralama yönü | asc, desc |

### Ülkeler Listesi
`GET /api/the/countries` endpoint'inden dinamik olarak alabilirsiniz. Mevcut bazı ülkeler:
`Afghanistan, Albania, Algeria, Australia, Austria, Azerbaijan, Brazil, Canada, China, Egypt, France, Germany, India, Italy, Japan, Turkey, United Kingdom, United States, ...`

### Metrikler (Sıralama için `sortBy`)
*   `scores_teaching` (Eğitim Puanı)
*   `scores_research` (Araştırma Puanı)
*   `scores_citations` (Atıf Puanı)
*   `scores_industry_income` (Sanayi Geliri)
*   `scores_international_outlook` (Uluslararası Görünüm)
*   `stats_number_students` (Öğrenci Sayısı)

---

## 💻 Kullanım Örnekleri

### cURL
```bash
curl "http://localhost:3000/api/the/universities?location=Turkey&year=2025&sortBy=scores_research&order=desc"
```

### Python
```python
import requests
params = {
    "location": "Turkey",
    "year": "2025",
    "sortBy": "scores_teaching",
    "order": "desc"
}
response = requests.get("http://localhost:3000/api/the/universities", params=params)
print(response.json())
```

### JavaScript (Fetch)
```javascript
fetch('/api/the/universities?location=Turkey&year=2025&sortBy=scores_teaching&order=desc')
  .then(res => res.json())
  .then(data => console.log(data));
```
