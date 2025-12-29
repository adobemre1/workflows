# eCy Revenue Engine - Platform Notları

## ✅ Mevcut Hesaplar

### Fiverr
- Profil: https://www.fiverr.com/emrecy
- Durum: ✅ Aktif (Buyer mode görünüyor)
- Seller mode'a geçmek için: Settings → Selling

### Upwork
- Profil: https://www.upwork.com/nx/find-work/best-matches
- Durum: ✅ Aktif (Job search sayfası)
- Freelancer hesabı hazır

## 📋 Yapılacaklar

### Fiverr
1. Seller hesabı aktive et
2. İlk 5 gig oluştur:
   - AI Logo Design ($50) emrecy@gmail.com emreecy123
   - Blog Writing ($100)
   - Voice-Over ($30/min)
   - Social Media Content ($40)
   - Business Plan ($200)

### Upwork
1. Profile'ı tamamla
2. Portfolio samples ekle
3. İlk 10 proposal gönder

### Credentials .env'e Ekle
Fiverr ve Upwork email/password bilgilerinizi `.env` dosyasına ekleyin:
```
FIVERR_EMAIL=your_email@example.com
FIVERR_PASSWORD=your_password
UPWORK_EMAIL=your_email@example.com  
UPWORK_PASSWORD=your_password
```

## 🚀 Sistem Başlatma
```bash
npm run dev
```

Sistem otomatik olarak:
- Her 5 dakikada Fiverr kontrol edecek
- Siparişleri AI ile işleyecek
- Otomatik teslim edecek
