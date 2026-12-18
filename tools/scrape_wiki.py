"""Wikipedia'dan lig takim listelerini ve guncel A takim kadrolarini ceker.
GitHub Actions'ta calisir; cikti: tools/raw/kadrolar.json + tools/raw/rapor.txt"""
import json, re, time, urllib.parse, urllib.request, os, sys

API = "https://en.wikipedia.org/w/api.php"
UA = "Menajer0304-kadro-botu/1.0 (https://github.com/byakut21/Menejer-0304)"
LIGLER = json.load(open(os.path.join(os.path.dirname(__file__), "ligler.json"), encoding="utf-8"))
OUT = os.path.join(os.path.dirname(__file__), "raw")
os.makedirs(OUT, exist_ok=True)
rapor = []

def api(**p):
    p.update(format="json", formatversion="2")
    url = API + "?" + urllib.parse.urlencode(p)
    for deneme in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except Exception as e:
            time.sleep(2 + deneme * 3)
    raise RuntimeError("API hatasi: " + url)

def wikitext(title):
    d = api(action="parse", page=title, prop="wikitext", redirects="1")
    if "error" in d:
        return None, title
    return d["parse"]["wikitext"], d["parse"]["title"]

LINK = re.compile(r"\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]")

def temizle(s):
    s = re.sub(r"<ref[^>]*/>", "", s)
    s = re.sub(r"<ref.*?</ref>", "", s, flags=re.S)
    s = re.sub(r"<!--.*?-->", "", s, flags=re.S)
    s = re.sub(r"\{\{\s*(?:sortname|sname)\s*\|([^|}]*)\|([^|}]*)[^}]*\}\}", r"\1 \2", s, flags=re.I)
    s = re.sub(r"\{\{\s*(?:nowrap|small)\s*\|([^}]*)\}\}", r"\1", s, flags=re.I)
    s = LINK.sub(lambda m: (m.group(2) or m.group(1)).strip(), s)
    s = re.sub(r"\{\{[^{}]*\}\}", "", s)
    s = re.sub(r"'{2,}", "", s)
    s = re.sub(r"<[^>]+>", "", s)
    return re.sub(r"\s+", " ", s).strip()

def bolumler(wt):
    """(baslik, seviye, icerik) listesi"""
    parcalar = re.split(r"^(={2,6})\s*(.*?)\s*\1\s*$", wt, flags=re.M)
    out = [("", 1, parcalar[0])]
    for i in range(1, len(parcalar), 3):
        out.append((temizle(parcalar[i + 1]), len(parcalar[i]), parcalar[i + 2]))
    return out

def takim_listesi(lig):
    wt, _ = wikitext(lig["sezon_sayfa"])
    if not wt:
        rapor.append(f"!! sezon sayfasi yok: {lig['sezon_sayfa']}")
        return []
    adaylar = []
    for baslik, sev, icerik in bolumler(wt):
        if not re.search(r"stadium|team|club|venue|location|particip", baslik, re.I):
            continue
        for tablo in re.findall(r"\{\|.*?\n\|\}", icerik, flags=re.S):
            satirlar = re.split(r"\n\|-[^\n]*", tablo)
            takimlar = []
            for s in satirlar[1:]:
                m = LINK.search(s)
                if not m:
                    continue
                t = m.group(1).strip()
                if re.search(r"^(File|Image|Category):", t, re.I):
                    m2 = [x for x in LINK.finditer(s) if not re.search(r"^(File|Image):", x.group(1), re.I)]
                    if not m2: continue
                    t = m2[0].group(1).strip()
                if t not in takimlar:
                    takimlar.append(t)
            if lig["takim"] - 2 <= len(takimlar) <= lig["takim"] + 2:
                adaylar.append((baslik, takimlar))
    if not adaylar:
        rapor.append(f"!! takim tablosu bulunamadi: {lig['sezon_sayfa']}")
        return []
    baslik, takimlar = adaylar[0]
    rapor.append(f"{lig['ad']}: {len(takimlar)} takim ('{baslik}' tablosu)")
    return takimlar

def infobox(wt, alan):
    m = re.search(r"^\s*\|\s*(?:" + alan + r")\s*=\s*(.*)$", wt, flags=re.M | re.I)
    return temizle(m.group(1)) if m and temizle(m.group(1)) else ""

def renk(wt, alan):
    m = re.search(r"\|\s*" + alan + r"\s*=\s*#?([0-9A-Fa-f]{6})", wt)
    return "#" + m.group(1).upper() if m else ""

def kadro(wt):
    secilen = None
    for baslik, sev, icerik in bolumler(wt):
        b = baslik.lower()
        if "loan" in b or "reserve" in b or "youth" in b or "academy" in b or "women" in b or "former" in b or "retired" in b or "notable" in b or "u-" in b or "under" in b:
            continue
        if re.search(r"(current|first[- ]team)\s*squad|^squad$|^players$|^current players|^first team$", b):
            if re.search(r"\{\{\s*(fs|football squad) player", icerik, re.I):
                secilen = icerik
                break
    if secilen is None:  # yedek plan: Fs player iceren ilk bolum
        for baslik, sev, icerik in bolumler(wt):
            if "loan" in baslik.lower():
                continue
            if len(re.findall(r"\{\{\s*(fs|football squad) player", icerik, re.I)) >= 15:
                secilen = icerik
                break
    if secilen is None:
        return []
    oyuncular = []
    for m in re.finditer(r"\{\{\s*(?:fs|football squad) player\s*\|(.*?)\}\}(?=\s*(?:\{\{|\n|$))", secilen, flags=re.S | re.I):
        govde = m.group(1)
        # ic ice sablonlari koru: parametreleri ayir
        derin, parca, alanlar = 0, "", []
        for ch in govde:
            if ch in "{[": derin += 1
            if ch in "}]": derin -= 1
            if ch == "|" and derin == 0:
                alanlar.append(parca); parca = ""
            else:
                parca += ch
        alanlar.append(parca)
        d = {}
        for a in alanlar:
            if "=" in a:
                k, v = a.split("=", 1)
                d[k.strip().lower()] = v.strip()
        ad = temizle(d.get("name", ""))
        if not ad:
            continue
        diger = temizle(d.get("other", ""))
        oyuncular.append(dict(no=temizle(d.get("no", "")), uyruk=temizle(d.get("nat", "")), mevki=temizle(d.get("pos", "")).upper(), ad=ad, not_=diger))
    return oyuncular


# ---------------- puan tablosu (Module:Sports table) ----------------
def tablo_bul(wt, derinlik=0):
    m = re.search(r"\{\{\s*#invoke:\s*sports table(.*?)\n\}\}", wt, flags=re.S | re.I)
    if m:
        return m.group(1)
    if derinlik > 1:
        return None
    # tablo ayri bir sablon/sayfada olabilir: {{2026–27 Premier League table}} veya {{#section-h:...}}
    for ad in re.findall(r"\{\{\s*([^{}|#]*?table[^{}|]*)\s*[|}]", wt, flags=re.I) + re.findall(r"\{\{\s*#section-h:\s*([^|}]+)", wt, flags=re.I):
        ad = ad.strip()
        if not ad or ad.lower().startswith(("legend", "fb ", "football")):
            continue
        for baslik in ([ad] if ":" in ad else ["Template:" + ad, ad]):
            wt2, _ = wikitext(baslik)
            if wt2:
                t = tablo_bul(wt2, derinlik + 1)
                if t:
                    return t
    return None

def puan_tablosu(lig):
    wt, _ = wikitext(lig["sezon_sayfa"])
    if not wt:
        return None
    govde = tablo_bul(wt)
    if not govde:
        rapor.append(f"!! puan tablosu yok: {lig['ad']}")
        return None
    govde = re.sub(r"<!--.*?-->", "", govde, flags=re.S)
    # ust seviye "|" ile bol ([[...]] ve {{...}} icindekileri koru)
    par, derin, parca, alanlar = {}, 0, "", []
    i = 0
    while i < len(govde):
        iki = govde[i:i + 2]
        if iki in ("[[", "{{"): derin += 1; parca += iki; i += 2; continue
        if iki in ("]]", "}}"): derin -= 1; parca += iki; i += 2; continue
        ch = govde[i]
        if ch == "|" and derin == 0: alanlar.append(parca); parca = ""
        else: parca += ch
        i += 1
    alanlar.append(parca)
    for a in alanlar:
        if "=" in a:
            k, v = a.split("=", 1)
            par[k.strip()] = v.strip()
    open(os.path.join(OUT, "tablo_debug.txt"), "a", encoding="utf-8").write(f"== {lig['ad']}\n{govde[:1200]}\n")
    sira = [x.strip() for x in re.split(r"[,\n]", par.get("team_order", "")) if x.strip()]
    if not sira:
        sira = [k[5:] for k in par if k.startswith("name_")]
    # otomatik siralama: match_A_B = skor parametrelerinden W/D/L hesapla
    hesap = {}
    for k, v in par.items():
        m = re.match(r"match_([A-Za-z0-9]+)_([A-Za-z0-9]+)$", k)
        if not m:
            continue
        sk = re.search(r"(\d+)\s*[–—-]\s*(\d+)", temizle(v))
        if not sk:
            continue
        a_, b_, x, y = m.group(1), m.group(2), int(sk.group(1)), int(sk.group(2))
        for kod, ag, yg in ((a_, x, y), (b_, y, x)):
            h_ = hesap.setdefault(kod, dict(g=0, b=0, m=0, ag=0, yg=0))
            h_["ag"] += ag; h_["yg"] += yg
            h_["g" if ag > yg else "b" if ag == yg else "m"] += 1

    satirlar = []
    for kod in sira:
        isim = par.get("name_" + kod, "")
        lm = LINK.search(isim)
        hedef = lm.group(1).strip() if lm else temizle(isim)
        def sayi(k):
            m = re.match(r"\s*(-?\d+)", par.get(k + "_" + kod, "") or "")
            return int(m.group(1)) if m else 0
        h_ = hesap.get(kod)
        if h_ and sayi("win") + sayi("draw") + sayi("loss") == 0:
            satirlar.append(dict(kod=kod, sayfa=hedef, ad=temizle(isim), ek=sayi("adjust_points"), **h_))
        else:
            satirlar.append(dict(kod=kod, sayfa=hedef, ad=temizle(isim), g=sayi("win"), b=sayi("draw"), m=sayi("loss"), ag=sayi("gf"), yg=sayi("ga"), ek=sayi("adjust_points")))
    tarih = temizle(par.get("update", ""))
    rapor.append(f"{lig['ad']} tablosu: {len(satirlar)} takim, guncelleme: {tarih}")
    return dict(guncelleme=tarih, satirlar=satirlar)

def guvenli_tablo(lig):
    try:
        return puan_tablosu(lig)
    except Exception as e:
        rapor.append(f"!! {lig['ad']} tablo hatasi: {e}")
        return None

def main():
    if len(sys.argv) > 1 and sys.argv[1] == "--tablo":  # sadece puan tablolarini guncelle
        yol = os.path.join(OUT, "kadrolar.json")
        sonuc = json.load(open(yol, encoding="utf-8"))
        for lig in LIGLER:
            try:
                sonuc[lig["id"]]["tablo"] = puan_tablosu(lig)
            except Exception as e:
                rapor.append(f"!! {lig['ad']} tablo hatasi: {e}")
        json.dump(sonuc, open(yol, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        open(os.path.join(OUT, "rapor_tablo.txt"), "w", encoding="utf-8").write("\n".join(rapor) + "\n")
        return
    sonuc = {}
    for lig in LIGLER:
        takimlar = takim_listesi(lig)
        liste = []
        for t in takimlar:
            wt, gercek = wikitext(t)
            time.sleep(0.25)
            if not wt:
                rapor.append(f"   !! sayfa yok: {t}")
                continue
            # kulup ana sayfasi futbol takimi degilse "(football)" dene
            k = kadro(wt)
            if len(k) < 12:
                for ek in [gercek + " (football)", gercek.replace(" S.K.", " S.K. (football)")]:
                    wt2, g2 = wikitext(ek)
                    if wt2 and len(kadro(wt2)) >= 12:
                        wt, gercek, k = wt2, g2, kadro(wt2)
                        break
            bilgi = dict(sayfa=gercek, ad=t, kisa_ad=infobox(wt, "short ?name|nickname"), tam_ad=infobox(wt, "clubname|fullname|full_name"),
                         stad=infobox(wt, "ground|stadium"), kapasite=infobox(wt, "capacity"), td=infobox(wt, "manager|head_coach|headcoach|coach"),
                         sehir=infobox(wt, "city|location"), r1=renk(wt, "body1"), r2=renk(wt, "shorts1"), r3=renk(wt, "socks1"), oyuncular=k)
            liste.append(bilgi)
            rapor.append(f"   {gercek}: {len(k)} oyuncu, TD: {bilgi['td']}, stad: {bilgi['stad']}")
        sonuc[lig["id"]] = dict(ad=lig["ad"], ulke=lig["ulke"], takimlar=liste, tablo=guvenli_tablo(lig))
        print(lig["ad"], len(liste), file=sys.stderr)
    json.dump(sonuc, open(os.path.join(OUT, "kadrolar.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    open(os.path.join(OUT, "rapor.txt"), "w", encoding="utf-8").write("\n".join(rapor) + "\n")

main()
