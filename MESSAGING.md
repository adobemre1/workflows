# 📱 Ücretsiz Mesajlaşma Entegrasyonları

## ✅ Desteklenen Platformlar

- **Telegram** - Hızlı bildirimler (ÖNERİLİR)
- **WhatsApp** - Müşteri iletişimi
- **Discord** - Team notifications
- **Slack** - İş takibi

**HEPSI %100 ÜCRETSIZ!**

---

## 🤖 Telegram Bot Kurulumu (5 DK - ÖNERİLİR)

### Adım 1: Bot Oluştur
1. Telegram'da [@BotFather](https://t.me/BotFather)'ı aç
2. `/newbot` komutunu gönder
3. Bot adı ver (örn: "eCy Revenue Bot")
4. Username ver (örn: "ecy_revenue_bot")
5. **Token'ı kopyala** (örn: `123456:ABC-DEF...`)

### Adım 2: Chat ID Al
1. Bot'unuzu başlatın → /start gönderin
2. Browser'da şu URL'i açın:
```
https://api.telegram.org/bot<TOKEN>/getUpdates
```
3. `"chat":{"id": XXXXXX` kısmındaki sayıyı kopyalayın

### Adım 3: .env'e Ekle
```
TELEGRAM_BOT_TOKEN=123456:ABC-DEF...
TELEGRAM_CHAT_ID=123456789
```

### ✅ HAZIR!
Artık her sipariş geldiğinde Telegram'a bildirim alacaksınız!

---

## 💬 WhatsApp Kurulumu (OPSİYONEL)

### Adım 1: Aktive Et
`.env` dosyasında:
```
WHATSAPP_ENABLED=true
WHATSAPP_NUMBER=905551234567
```

### Adım 2: QR Code ile Giriş
```bash
npm run dev
```
Terminal'de QR code gösterilecek, WhatsApp ile tarayın.

### ✅ HAZIR!
WhatsApp üzerinden bildirim alacaksınız!

---

## 🎮 Discord Webhook (OPSİYONEL)

### Adım 1: Webhook URL Al
1. Discord server → Settings → Integrations
2. Webhooks → "New Webhook"
3. Kanal seç, "Copy Webhook URL"

### Adım 2: .env'e Ekle
```
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
```

### ✅ HAZIR!

---

## 📊 Slack Webhook (OPSİYONEL)

### Adım 1: App Oluştur
1. https://api.slack.com/messaging/webhooks
2. "Create App" → "From scratch"
3. "Incoming Webhooks" aktive et
4. "Add New Webhook to Workspace"
5. URL'i kopyala

### Adım 2: .env'e Ekle
```
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/...
```

---

## 🎯 Bildirim Tipleri

### 1. Yeni Sipariş
```
🎉 YENİ SİPARİŞ!
Sipariş: #12345
Müşteri: John Doe
Fiyat: $50
🤖 AI otomatik işliyor...
```

### 2. Teslimat
```
✅ TESLİMAT TAMAMLANDI!
Sipariş: #12345
Kazanç: $50
⭐ Review bekleniyor...
```

### 3. Günlük Rapor (Saat 23:00)
```
📊 GÜNLÜK RAPOR
💰 Bugün: $150
📦 Siparişler: 3
📈 Bu Hafta: $500
🎯 Bu Ay: $2,000
```

---

## 💡 ÖNERİLER

1. **Telegram** → En hızlı ve kolay, mutlaka kurun!
2. **WhatsApp** → Sadece önemli bildirimler için
3. **Discord** → Team ile çalışıyorsanız
4. **Slack** → Business kullanımı için

**Minimum:** Sadece Telegram yeterli!

---

## 🚀 HEMEN BAŞLA

```bash
# 1. Dependencies yükle
npm install telegraf whatsapp-web.js qrcode-terminal node-fetch

# 2. Telegram bot kur (5 dk)
# @BotFather → Token al

# 3. .env'e ekle
TELEGRAM_BOT_TOKEN=your_token
TELEGRAM_CHAT_ID=your_chat_id

# 4. Çalıştır!
npm run dev
```

**İlk siparişte Telegram'a bildirim gelecek!** 🎉
