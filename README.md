# Menajer 03/04 — Süper Lig 2026/27

Championship Manager 03/04 havasında, yazı tabanlı bir futbol menajerliği oyunu (Android).
Trendyol Süper Lig 2026/27'nin 18 takımı ve Aralık 2026 itibarıyla güncel kadroları içerir.

## İndir
Her `main` push'unda GitHub Actions APK'yı derler ve **Releases → son-surum** altına koyar:
`https://github.com/byakut21/Menejer-0304/releases/tag/son-surum`

## Özellikler
- **7 lig, 136 kulüp, ~3.770 oyuncu:** Trendyol Süper Lig, Trendyol 1. Lig, Premier League, La Liga, Serie A, Bundesliga, Ligue 1. Hepsi oynanabilir, hepsi her hafta simüle edilir.
- **Güncel kadrolar:** `tools/scrape_wiki.py` GitHub Actions'ta Wikipedia'dan lig takımlarını ve A takım kadrolarını çeker (Aralık 2026).
- **Ayrıntılı oyuncular:** EA FC 26 açık veri setinden uyarlanan CM tarzı 1-20 özellikler (Teknik / Zihinsel / Fiziksel / Kalecilik), mevkiler, yaş, boy, ayak, değer, maaş. Veri setinde olmayan oyuncular (çoğu 1. Lig) tahmin edilir.
- **2D maç motoru:** CM 03/04 gibi boncuklu saha, skor bandı, anlatım çubuğu; Genel, İstatistik, 2D Saha, Puanlar, Anlatım ve Diğer Maçlar (canlı skorlar) sekmeleri. Tam maç / önemli anlar / sadece sonuç modları.
- **Taktik ekranı:** oyuncuları sahada sürükleyerek serbest yerleşim, mevki uyumu uyarısı, 8 hazır diziliş, oyun anlayışı / pres / tempo.
- **Maç içi taktik:** istediğin an durdur, diziliş ve oyuncu yerleşimini değiştir, 5 değişiklik. Kırmızı kart veya sakatlıkta oyun durur ve taktik ekranı açılır; 10 kişiyle dizilişi yeniden kurabilirsin.
- **Gol animasyonu:** ağ dalgalanması, GOOOL yazısı, köşe bayrağına kutlama koşusu, yanıp sönen skor.
- **Gerçek form:** 7 ligin gerçek puan tabloları Wikipedia'dan çekilir. Takımların gerçek sonuçları kadro gücüne göre beklenenden iyiyse/kötüyse maç motorunda "takım formu" olarak etki eder. "Güncel durumdan başla" ile gerçek puan durumundan, devre arasından devam edilir.
- **Takım anlayışı:** Önde bas, Geride karşıla, Ofsayt tuzağı, Kontra atak, Kanatlardan oyna, Kısa pas / Uzun top, Zaman geçir.
- **Oyuncu talimatları:** İleri çık, Geride kal, Serbest rol, Daha çok şut çek, Orta yap, Ara pası, Dripling, Sert müdahale, Baskı yap.
- **Antrenman ve gelişim:** bireysel odak (hücum, teknik, savunma, fizik, kalecilik, duran top) ve yoğunluk; haftalık gelişim yaşa, potansiyele ve maç süresine bağlı; kiralık gönderme.
- **Pazarlık:** kulüple bonservis pazarlığı (karşı teklif, sabır), oyuncuyla maaş / süre / imza parası pazarlığı, satışta karşı teklif, sözleşme yenileme pazarlığı.
- **Lig yapısı:** Süper Lig'den 3 takım düşer; 1. Lig'den ilk 2 direkt çıkar, 3-6 arası play-off oynar.
- Transfer (tüm liglerden oyuncu arama, takip listesi, gelen teklifler), sözleşmeler, yönetim hedefi ve güveni, sezon sonu yaşlanma/gelişim, altyapıdan gençler.

## Kadroları güncellemek
1. Actions → "Kadrolari Guncelle (Wikipedia)" → Run workflow (Wikipedia'dan yeniden çeker, `tools/raw/` güncellenir)
2. `python3 tools/build_data.py /yol/EAFC26-DataHub/data/players.csv` → `www/data.js` üretilir
3. Push → APK otomatik derlenir

> Championship Manager 03/04'ten esinlenmiş bağımsız bir hayran projesidir; Sports Interactive, Eidos veya Square Enix ile bağlantısı yoktur. Oyuncu özellikleri EA FC 26 açık veri setinden (ismailoksuz/EAFC26-DataHub) uyarlanmıştır.
>
> Not: APK, repodaki `app/menajer.keystore` ile imzalanır (şifre build.gradle'da). Bu, güncellemelerin kayıt silinmeden üstüne kurulabilmesi içindir; hobi projesi için uygundur, Play Store'a koyarken gizli bir anahtar kullan.
