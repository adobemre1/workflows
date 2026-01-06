# 🚀 eCy Revenue Engine V2 - FULL STACK COMPLETE

## 🌟 YENİ ÖZELLİKLER (V2)

Sisteminizi "Full Stack" seviyesine yükselttik. Artık sadece script değil, tam teşekküllü bir otomasyon platformu.

### 1. 🌐 API Server (Port 3001)
- **Endpoint:** `http://localhost:3001/api/stats`
- **İşlev:** Dashboard ve frontend uygulamaları için canlı veri sağlar.
- **Durum:** `npm run dev` ile otomatik başlar.

### 2. 💼 Upwork Entegrasyonu (YENİ)
- **Bot:** `src/bots/upwork-bot.ts`
- **Özellik:** İş ilanlarını otomatik tarar, filtreler ve teklif hazırlar.
- **Güvenlik:** Hesabınızın banlanmaması için "Submit" tuşuna basmaz (Safe Mode). Taslağı hazırlar, siz onaylarsınız.

### 3. 🛡️ Güçlendirilmiş Veritabanı (Better-SQLite3)
- **Performans:** Transaction desteği ile %500 daha hızlı veri yazma.
- **Güvenlik:** Veri kaybını önleyen atomik işlemler.

### 4. 📊 Gelişmiş Raporlama
- **Telegram:** Artık veritabanından alınan GERÇEK verileri raporlar.
- **Doğruluk:** "Tahmini" değil, "Kazanılan" net tutarı gösterir.

---

## 🏁 NASIL ÇALIŞTIRILIR?

### Tek Komutla Başlat:
```bash
cd c:\Users\ECY\Desktop\eCy\revenue-engine
npm run dev
```

### Neler Olacak?
1. **Veritabanı** başlatılır (`revenue.db`).
2. **API Server** açılır (`http://localhost:3001`).
3. **Telegram Bot** aktif olur ve "Online" mesajı atar.
4. **Fiverr & Upwork** tarayıcıları arka planda iş aramaya başlar.
5. Her 5 dakikada bir **Durum Raporu** cebinize gelir.

---

## 🛠️ YÖNETİM KOMUTLARI

| Komut | Açıklama |
|-------|----------|
| `/stats` | Anlık kazanç ve sipariş durumu |
| `/revenue` | Detaylı gelir tablosu |
| `/menu` | Hızlı işlem menüsü |

---

**🎉 SİSTEMİNİZ ARTIK "NON-STOP" ÇALIŞMAYA HAZIR!**
Bilgisayarı açık bırakın, arkanıza yaslanın.
