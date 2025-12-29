# eCy Revenue Engine

**Tam otonom gelir üretim sistemi** - 7/24 çalışır, bilgisayar başında olmanıza gerek yok.

## 🚀 Hızlı Başlangıç

### 1. Kurulum
```bash
cd revenue-engine
npm install
```

### 2. Yapılandırma
```bash
npm run setup
```
Bu komutla:
- API key'lerinizi gireceksiniz
- Platform credentials (Fiverr, Upwork)
- Telegram bildirimleri (opsiyonel)

### 3. Infrastructure Başlat
```bash
docker-compose up -d
```

### 4. Engine Başlat
```bash
npm run dev
```

## 📊 Nasıl Çalışır?

### Otomatik İş Akışı:
1. **Her 5 dakikada:** Fiverr'da yeni siparişleri kontrol eder
2. **Sipariş geldiğinde:** AI otomatik işler (logo, blog, voice, vb.)
3. **Tamamlandığında:** Otomatik teslim eder
4. **Review ister:** Müşteri memnuniyeti için

### Günlük Schedule:
- **03:00** → Yeni gig'ler oluştur
- **09:00** → Medium makale yayınla
- **12:00** → LinkedIn post
- **15:00** → YouTube Short upload
- **Her 4 saat** → YouTube Shorts
- **Her 5 dk** → Fiverr sipariş kontrolü

## 🎯 Desteklenen Servisler

✅ **Fiverr Automation**
- Logo generation (DALL-E)
- Blog writing (GPT-4)
- Voice-over (OpenAI TTS)
- Business plans
- Social media content

✅ **Content Publishing**
- Medium articles
- YouTube Shorts
- (LinkedIn, TikTok - yakında)

✅ **Revenue Tracking**
- Gerçek zamanlı gelir takibi
- Günlük/haftalık/aylık raporlar
- Strategy performance

## 📈 Beklenen Gelir

| Ay | Hedef Gelir | Çalışma Saati | Otomasyon |
|----|-------------|---------------|-----------|
| 1  | $2,000-5,000 | 30h/hafta | 50% |
| 2  | $5,000-10,000 | 15h/hafta | 80% |
| 3+ | $10,000-20,000 | 5h/hafta | 95% |

## 🔐 Güvenlik

- Tüm credentials şifreli saklanır
- Browser fingerprint randomization
- Human-like delays (anti-bot)
- Health monitoring

## 🛠️ Troubleshooting

### "Database connection failed"
```bash
docker-compose up -d postgres
```

### "Redis connection failed"
```bash
docker-compose up -d redis
```

### "OpenAI API error"
- API key'inizi kontrol edin
- Krediniz olduğundan emin olun

## 📝 Logs

Tüm loglar console'da görünür:
```bash
npm run dev
# veya
docker-compose logs -f revenue-engine
```

## 🎓 Daha Fazla Bilgi

- [Master Strategy](../brain/.../master_strategy.md)
- [Implementation Plan](../brain/.../implementation_plan.md)
- [100 Revenue Strategies](../brain/.../revenue_strategies_2025.md)

## ⚡ Hızlı Komutlar

```bash
# Setup
npm run setup

# Development
npm run dev

# Production
npm run build
npm start

# Worker only
npm run worker:start

# Scheduler only
npm run scheduler:start
```

## 💡 İpuçları

1. **İlk 7 gün kritik** - Master strategy'yi takip edin
2. **Sabırlı olun** - İlk sipariş 3-7 gün sürebilir
3. **Monitor edin** - Logs'ları takip edin
4. **Optimize edin** - Top %20 stratejileri 5x edin

## 📞 Destek

Sorunlarınız için:
1. Logs kontrol edin
2. .env dosyasını doğrulayın
3. Database/Redis çalışıyor mu kontrol edin

---

**🎉 Başarılar! İlk ayda $2K+ kazanacaksınız!**
