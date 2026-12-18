# Menajer 03/04 — Süper Lig 2026/27

Championship Manager 03/04 havasında, yazı tabanlı bir futbol menajerliği oyunu (Android).
Trendyol Süper Lig 2026/27'nin 18 takımı ve Aralık 2026 itibarıyla güncel kadroları içerir.

## İndir
Her `main` push'unda GitHub Actions APK'yı derler ve **Releases → son-surum** altına koyar:
`https://github.com/byakut21/Menejer-0304/releases/tag/son-surum`

## Özellikler
- 18 takım, 469 oyuncu (Galatasaray, Fenerbahçe, Beşiktaş, Trabzonspor, Amedspor, Başakşehir, Kasımpaşa, Kocaelispor, Erzurumspor, Çorum FK, Göztepe, Alanyaspor, Rizespor, Konyaspor, Gaziantep FK, Gençlerbirliği, Samsunspor, Eyüpspor)
- CM tarzı 1-20 oyuncu özellikleri, yetenek/potansiyel yıldızları
- Taktik: 6 diziliş, oyun anlayışı, pres; dokun-değiştir kadro düzeni
- Canlı yazılı maç anlatımı, devre arası konuşması, 5 oyuncu değişikliği, maç içi taktik
- 34 haftalık fikstür, puan durumu, gol/asist krallığı, oyuncu puanları
- Sarı/kırmızı kart cezaları, sakatlıklar, kondisyon, moral, form
- Transfer (yaz ve ara dönem), gelen teklifler, sözleşme uzatma, serbest bırakma
- Yönetim hedefi ve güveni (kovulma var), sezon sonu yaşlanma/gelişim, altyapıdan gençler
- Otomatik kayıt (cihazda)

## Yapı
- `app/src/main/assets/www/` — oyunun kendisi (HTML/CSS/JS)
- `tools/squads.txt` — kadro verisi (düzenlenebilir), `tools/build_data.py` → `data.js` üretir
- `app/src/main/java/.../MainActivity.java` — WebView kabuğu
- `.github/workflows/apk.yml` — APK derleme

Kadroyu güncellemek için `tools/squads.txt` dosyasını düzenleyip push etmen yeterli; Actions veriyi yeniden üretip APK'yı derler.

> Championship Manager 03/04'ten esinlenmiş bağımsız bir hayran projesidir; Sports Interactive, Eidos veya Square Enix ile bağlantısı yoktur. Oyuncu güçleri tahminidir.
>
> Not: APK, repodaki `app/menajer.keystore` ile imzalanır (şifre build.gradle'da). Bu, güncellemelerin kayıt silinmeden üstüne kurulabilmesi içindir; hobi projesi için uygundur, Play Store'a koyarken gizli bir anahtar kullan.
