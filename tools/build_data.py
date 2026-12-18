"""tools/raw/kadrolar.json (Wikipedia, guncel kadrolar) + EA FC 26 oyuncu veri seti -> www/data.js

Kullanim: python3 tools/build_data.py /yol/players.csv
Veri seti: https://github.com/ismailoksuz/EAFC26-DataHub (data/players.csv)
Eslesmeyen oyuncularin (or. 1. Lig) gucleri takim/lig ortalamasina gore tahmin edilir."""
import csv, json, hashlib, os, re, sys, unicodedata
from collections import Counter, defaultdict

KOK = os.path.dirname(os.path.abspath(__file__))
CIKTI = os.path.join(KOK, "..", "app", "src", "main", "assets", "www", "data.js")
SEZON_BASI = (2026, 8, 1)

def h(s):
    return int(hashlib.md5(s.encode()).hexdigest(), 16)

def hr(s, lo, hi):
    return lo + h(s) % (hi - lo + 1)

def norm(s):
    s = s.replace("ı", "i").replace("İ", "I").replace("ø", "o").replace("Ø", "O").replace("æ", "ae").replace("ß", "ss").replace("đ", "d").replace("Đ", "D").replace("ł", "l").replace("Ł", "L")
    s = unicodedata.normalize("NFKD", s)
    s = "".join(c for c in s if not unicodedata.combining(c)).lower()
    return re.sub(r"[^a-z0-9]+", " ", s).strip()

def kis(v, a, b):
    return max(a, min(b, v))

# ---------------- veri seti ----------------
def fc_yukle(yol):
    rows = list(csv.DictReader(open(yol, encoding="utf-8")))
    idx = defaultdict(list)
    for r in rows:
        r["_lt"] = set(norm(r["long_name"]).split())
        r["_st"] = norm(r["short_name"])
        r["_kulup"] = norm(r["club_name"] or "")
        for tok in r["_lt"] | set(r["_st"].split()):
            if len(tok) > 1:
                idx[tok].append(r)
    return rows, idx

def aday_bul(ad, idx):
    toks = norm(ad).split()
    if not toks:
        return []
    son = toks[-1]
    adaylar = {id(r): r for r in idx.get(son, [])}
    if len(toks) == 1:
        return list(adaylar.values())
    sonuc = []
    for r in adaylar.values():
        tumu = r["_lt"] | set(r["_st"].split())
        if all(t in tumu for t in toks):
            sonuc.append(r)
    return sonuc

def eslestir(ad, nat_ad, kulup_norm, idx, nat_harita):
    c = aday_bul(ad, idx)
    if not c:
        return None
    na = norm(ad)
    def puan(r):
        p = 0
        if r["_st"] == na or norm(r["long_name"]) == na: p += 3
        if nat_ad and r["nationality_name"] == nat_ad: p += 2
        if kulup_norm and r["_kulup"] and (r["_kulup"] in kulup_norm or kulup_norm in r["_kulup"]): p += 2
        return p
    c.sort(key=lambda r: (puan(r), int(r["overall"])), reverse=True)
    en = c[0]
    if len(norm(ad).split()) == 1:  # tek isim (Ederson, Juan...) icin daha siki
        if puan(en) < 4:
            return None
    elif len(c) > 1 and puan(en) == puan(c[1]) and puan(en) < 2:
        return None
    return en

# ---------------- mevkiler ----------------
FC_ROL = {"GK": "GK", "CB": "CB", "LB": "LB", "RB": "RB", "LWB": "LWB", "RWB": "RWB", "CDM": "CDM", "CM": "CM", "LM": "LM", "RM": "RM", "CAM": "CAM", "LW": "LW", "RW": "RW", "ST": "ST", "CF": "ST", "LF": "LW", "RF": "RW"}
WIKI_ROL = {"GK": "GK", "DF": "CB", "MF": "CM", "FW": "ST"}

def oz_fc(r):
    g = lambda k: kis(round(int(float(r[k] or 25)) / 5), 1, 20)
    return dict(bit=g("attacking_finishing"), uzk=g("power_long_shots"), kaf=g("attacking_heading_accuracy"), pas=g("attacking_short_passing"),
                ort=g("attacking_crossing"), drp=g("skill_dribbling"), tek=g("skill_ball_control"), frk=g("skill_fk_accuracy"), pen=g("mentality_penalties"),
                kap=g("defending_standing_tackle"), mrk=g("defending_marking_awareness"), viz=g("mentality_vision"), kon=g("mentality_positioning"),
                ons=g("movement_reactions"), sgk=g("mentality_composure"), agr=g("mentality_aggression"), hiz=g("movement_sprint_speed"),
                cev=g("movement_acceleration"), day=g("power_stamina"), kuv=g("power_strength"), zip=g("power_jumping"),
                ref=g("goalkeeping_reflexes"), ell=g("goalkeeping_handling"), bir=g("goalkeeping_diving"), kkon=g("goalkeeping_positioning"), deg=g("goalkeeping_kicking"))

PROFIL = {  # tahmini oyuncular icin ozellik egilimleri (genel guce gore +/-)
    "GK": dict(bit=-14, uzk=-12, kaf=-9, pas=-5, ort=-10, drp=-10, tek=-7, frk=-10, pen=-9, kap=-11, mrk=-11, viz=-5, kon=-12, ons=1, sgk=-1, agr=-5, hiz=-6, cev=-5, day=-6, kuv=-1, zip=-2, ref=2, ell=1, bir=2, kkon=1, deg=-1),
    "D": dict(bit=-7, uzk=-6, kaf=1, pas=-2, ort=-3, drp=-4, tek=-3, frk=-6, pen=-6, kap=2, mrk=2, viz=-4, kon=-6, ons=0, sgk=-1, agr=1, hiz=-1, cev=-1, day=0, kuv=1, zip=1, ref=-15, ell=-15, bir=-15, kkon=-15, deg=-15),
    "OS": dict(bit=-2, uzk=-1, kaf=-3, pas=2, ort=0, drp=0, tek=1, frk=-2, pen=-2, kap=-2, mrk=-2, viz=1, kon=-1, ons=0, sgk=0, agr=-1, hiz=0, cev=0, day=1, kuv=-1, zip=-2, ref=-15, ell=-15, bir=-15, kkon=-15, deg=-15),
    "F": dict(bit=2, uzk=0, kaf=0, pas=-1, ort=-2, drp=1, tek=1, frk=-2, pen=0, kap=-8, mrk=-8, viz=-1, kon=2, ons=0, sgk=0, agr=-2, hiz=1, cev=1, day=-1, kuv=0, zip=-1, ref=-15, ell=-15, bir=-15, kkon=-15, deg=-15),
}
GRUP = {"GK": "K", "CB": "D", "LB": "D", "RB": "D", "LWB": "D", "RWB": "D", "CDM": "OS", "CM": "OS", "LM": "OS", "RM": "OS", "CAM": "OS", "LW": "F", "RW": "F", "ST": "F"}

def oz_tahmin(ad, rol, ovr):
    base = (ovr - 30) / 3.5 / 5 * 5 / 5 * 1.0
    base = (ovr - 25) / 3.6  # 61 -> 10, 79 -> 15
    pr = PROFIL["GK" if rol == "GK" else GRUP[rol]]
    return {k: int(kis(round(base / 1.0 * 0.95 + w * 0.9 + (hr(ad + k, 0, 40) - 20) / 10), 1, 20)) for k, w in pr.items()}

# ---------------- isimler ----------------
OZEL_AD = {"Galatasaray S.K. (football)": ("Galatasaray", "GS"), "Fenerbahçe S.K. (football)": ("Fenerbahçe", "FB"), "Beşiktaş J.K.": ("Beşiktaş", "BJK"),
    "Trabzonspor": ("Trabzonspor", "TS"), "İstanbul Başakşehir F.K.": ("Başakşehir", "İBFK"), "Amed S.F.K.": ("Amedspor", "AMED"), "Çaykur Rizespor": ("Ç. Rizespor", "RİZE"),
    "Ankara Keçiörengücü S.K.": ("Keçiörengücü", "KEÇ"), "Fatih Karagümrük S.K.": ("Karagümrük", "FKG"), "Esenler Erokspor": ("Erokspor", "ERK"),
    "Paris Saint-Germain FC": ("Paris SG", "PSG"), "Brighton & Hove Albion F.C.": ("Brighton", "BHA"), "Borussia Mönchengladbach": ("M'gladbach", "BMG"),
    "Manchester United F.C.": ("Man. United", "MUN"), "Manchester City F.C.": ("Man. City", "MCI"), "Tottenham Hotspur F.C.": ("Tottenham", "TOT"),
    "Nottingham Forest F.C.": ("N. Forest", "NFO"), "Newcastle United F.C.": ("Newcastle", "NEW"), "FC Bayern Munich": ("Bayern Münih", "FCB"),
    "Bayer 04 Leverkusen": ("Leverkusen", "B04"), "Borussia Dortmund": ("Dortmund", "BVB"), "Inter Milan": ("Inter", "INT"), "AC Milan": ("Milan", "MİL"),
    "Juventus FC": ("Juventus", "JUV"), "Real Madrid CF": ("Real Madrid", "RMA"), "FC Barcelona": ("Barcelona", "BAR"), "Atlético Madrid": ("Atlético Madrid", "ATM"),
    "Olympique de Marseille": ("Marsilya", "OM"), "Olympique Lyonnais": ("Lyon", "OL"), "AS Monaco FC": ("Monaco", "ASM"), "Deportivo de A Coruña": ("Deportivo", "DEP"),
    "RC Strasbourg Alsace": ("Strasbourg", "RCS"), "TSG 1899 Hoffenheim": ("Hoffenheim", "TSG"), "1. FC Union Berlin": ("Union Berlin", "FCU"), "1. FC Köln": ("Köln", "KOE"),
    "1. FSV Mainz 05": ("Mainz", "M05"), "SV Werder Bremen": ("Werder Bremen", "SVW"), "FC Schalke 04": ("Schalke", "S04"), "Stade Brestois 29": ("Brest", "SB29"),
    "Gaziantep F.K.": ("Gaziantep FK", "GFK"), "Gençlerbirliği S.K.": ("Gençlerbirliği", "GB"), "Erzurumspor F.K.": ("Erzurumspor", "ERZ"), "Çorum F.K.": ("Çorum FK", "ÇOR"),
    "Mardin 1969 S.K.": ("Mardin 1969", "MAR"), "Iğdır F.K.": ("Iğdır FK", "IĞD"), "Bodrum F.K.": ("Bodrum FK", "BOD"), "Vanspor F.K.": ("Vanspor", "VAN"), "Manisa F.K.": ("Manisa FK", "MAN"),
    "Sarıyer S.K.": ("Sarıyer", "SAR"), "Paris FC": ("Paris FC", "PFC"), "Le Havre AC": ("Le Havre", "HAC"), "Le Mans FC": ("Le Mans", "LMF"), "Lille OSC": ("Lille", "LOSC"),
}
RENK_OZEL = {"GS": ("#A90432", "#FDB912"), "FB": ("#002D72", "#FFED00"), "BJK": ("#111111", "#FFFFFF"), "TS": ("#7B1C2E", "#5CB6E4"), "İBFK": ("#F37021", "#1D2E5C"),
    "AMED": ("#00843D", "#D2232A"), "GÖZ": ("#FFD200", "#D2232A"), "FCB": ("#DC052D", "#FFFFFF"), "RMA": ("#FFFFFF", "#FEBE10"), "BAR": ("#A50044", "#004D98"),
    "JUV": ("#111111", "#FFFFFF"), "INT": ("#0068A8", "#111111"), "MİL": ("#FB090B", "#111111"), "PSG": ("#004170", "#DA291C"), "LIV": ("#C8102E", "#F6EB61"),
    "MCI": ("#6CABDD", "#FFFFFF"), "MUN": ("#DA291C", "#FBE122"), "ARS": ("#EF0107", "#FFFFFF"), "CHE": ("#034694", "#FFFFFF"), "TOT": ("#FFFFFF", "#132257"),
    "BVB": ("#FDE100", "#111111"), "ATM": ("#CB3524", "#FFFFFF")}
SIL = r"\b(F\.?C\.?|S\.?K\.?|J\.?K\.?|A\.?F\.?C\.?|F\.?K\.?|S\.?F\.?K\.?|C\.?F\.?|SC|CFC|BC|SSC|SS|US|ACF|AC|AS|OGC|RC|RCD|CA|UD|SV|ES|AJ|SCO|OSC|Calcio|1909|1907|1913|1899)\b"

def takim_adi(sayfa):
    if sayfa in OZEL_AD:
        return OZEL_AD[sayfa]
    ad = re.sub(r"\s*\(.*?\)", "", sayfa)
    ad = re.sub(SIL, "", ad)
    ad = re.sub(r"\s+", " ", ad).strip(" .")
    ad = {"Athletic Bilbao": "Athletic Bilbao"}.get(ad, ad)
    kisa = re.sub(r"[^A-Za-zÇĞİÖŞÜçğıöşü]", "", ad)[:3].upper().replace("I", "I")
    return ad, kisa

def temiz_alan(s):
    if not s or re.search(r"[|={}]", s):
        return ""
    return s.split(",")[0].strip()

def renk_uret(ad):
    palet = ["#C8102E", "#0057B8", "#1B7F3B", "#111111", "#6A1B9A", "#F28C00", "#00A3E0", "#8B0000", "#FFD100", "#004D40"]
    return palet[h(ad) % len(palet)], "#FFFFFF"

# ---------------- ana ----------------
def main():
    fc_yol = sys.argv[1] if len(sys.argv) > 1 else "/home/claude/ismailoksuz/eafc26-datahub/data/players.csv"
    rows, idx = fc_yukle(fc_yol)
    ham = json.load(open(os.path.join(KOK, "raw", "kadrolar.json"), encoding="utf-8"))
    # 1. tur: uyruk kodu -> veri seti ulke adi esleme haritasi ogren
    sayac = defaultdict(Counter)
    for lig in ham.values():
        for t in lig["takimlar"]:
            for o in t["oyuncular"]:
                c = aday_bul(o["ad"], idx)
                if len(c) == 1 and len(norm(o["ad"]).split()) >= 2:
                    sayac[o["uyruk"]][c[0]["nationality_name"]] += 1
    nat_harita = {k: v.most_common(1)[0][0] for k, v in sayac.items() if v}

    ligler, takimlar = [], []
    pid = 0
    istat = Counter()
    kullanildi = set()
    TABAN = {"TR1": 66, "TR2": 60, "ENG": 73, "ESP": 72, "ITA": 71, "GER": 71, "FRA": 69}
    for lid, lig in ham.items():
        ligler.append(dict(id=lid, ad=lig["ad"], ulke=lig["ulke"]))
        for t in lig["takimlar"]:
            ad, kisa = takim_adi(t["sayfa"])
            kn = norm(ad)
            oyuncular = []
            for o in t["oyuncular"]:
                o["ad"] = re.sub(r"\s*[\(\[][^)\]]*[\)\]]", "", o["ad"]).replace("*", "").strip()
                nat_ad = nat_harita.get(o["uyruk"], "")
                r = eslestir(o["ad"], nat_ad, kn, idx, nat_harita)
                if r is not None and r["player_id"] in kullanildi:
                    r = None
                pid += 1
                no = int(o["no"]) if o["no"].isdigit() else 0
                if r is not None:
                    kullanildi.add(r["player_id"])
                    istat[lid + "_eslesti"] += 1
                    pozlar = []
                    for p in r["player_positions"].split(","):
                        p = FC_ROL.get(p.strip())
                        if p and p not in pozlar:
                            pozlar.append(p)
                    y, a, g = map(int, r["dob"].split("-"))
                    yas = SEZON_BASI[0] - y - ((SEZON_BASI[1], SEZON_BASI[2]) < (a, g))
                    ovr, pot = int(r["overall"]), int(r["potential"])
                    gel = round((pot - ovr) * 0.3) if yas <= 24 else (-1 if yas >= 33 else 0)
                    ovr = kis(ovr + gel, 40, 95)
                    oz = oz_fc(r)
                    oyuncular.append(dict(id=pid, no=no, ad=o["ad"], uyruk=o["uyruk"], yas=yas, poz=pozlar or ["CM"], guc=ovr, pot=max(pot, ovr),
                                          ayak="Sol" if r["preferred_foot"] == "Left" else "Sağ", boy=int(r["height_cm"] or 180),
                                          maas=round(int(float(r["wage_eur"] or 0)) * 52 / 1e6, 2), soz=None, oz=oz, k=1))
                else:
                    istat[lid + "_tahmin"] += 1
                    oyuncular.append(dict(id=pid, no=no, ad=o["ad"], uyruk=o["uyruk"], yas=None, poz=[WIKI_ROL.get(o["mevki"], "CM")], guc=None, pot=None,
                                          ayak="Sol" if hr(o["ad"] + "f", 0, 3) == 0 else "Sağ", boy=hr(o["ad"] + "b", 170, 194), maas=None, soz=None, oz=None, k=0))
            # takim gucu: eslesen oyunculardan
            es = sorted([p["guc"] for p in oyuncular if p["k"]], reverse=True)
            if len(es) >= 8:
                ref = sum(es[:11]) / min(11, len(es))
            else:
                ref = TABAN[lid] + (sum(es[:3]) / len(es[:3]) - TABAN[lid] - 6) * 0.25 if es else TABAN[lid]
            for p in oyuncular:
                if not p["k"]:
                    n = p["no"]
                    genc = n >= 50 and p["poz"][0] != "GK"
                    p["yas"] = hr(p["ad"] + "y", 18, 22) if genc else hr(p["ad"] + "y", 20, 32)
                    dus = 10 if len(es) >= 14 else 7 if len(es) >= 8 else 5   # bilinen kadrolarda eslesmeyenler genelde yedek/altyapi
                    if p["poz"][0] == "GK" and n != 1: dus += 3
                    p["guc"] = int(kis(round(ref - dus + hr(p["ad"] + "o", -5, 4) - (4 if genc else 0)), 42, 84))
                    p["pot"] = int(kis(p["guc"] + max(0, 24 - p["yas"]) * hr(p["ad"] + "p", 1, 3), p["guc"], 90))
                    p["oz"] = oz_tahmin(p["ad"], p["poz"][0], p["guc"])
                if p["maas"] is None or p["maas"] <= 0:
                    p["maas"] = round(max(0.03, 0.4 * 1.188 ** (p["guc"] - 55) * 0.09), 2)
                p["soz"] = 2027 + hr(p["ad"] + "c", 0, 3)
                del p["k"]
            ilk11 = sorted([p["guc"] for p in oyuncular], reverse=True)[:11]
            guc = round(sum(ilk11) / max(1, len(ilk11)), 1)
            r1, r2 = (t["r1"], t["r2"] if t["r2"] and t["r2"] != t["r1"] else "#FFFFFF") if t["r1"] else renk_uret(ad)
            if kisa in RENK_OZEL:
                r1, r2 = RENK_OZEL[kisa]
            takimlar.append(dict(id=f"T{len(takimlar) + 1}", lig=lid, ad=ad, kisa=kisa, sayfa=t["sayfa"], stad=temiz_alan(t["stad"]),
                                 kap=re.sub(r"[^0-9]", "", (t["kapasite"] or "").split("[")[0].split("(")[0])[:6], td=temiz_alan(t["td"]),
                                 sehir=temiz_alan(t["sehir"]), r1=r1, r2=r2, guc=guc, oyuncular=oyuncular))
    # gercek puan tablolari -> takim id eslemesi
    for lg in ligler:
        tb = (ham[lg["id"]].get("tablo") or {})
        satir = []
        lt = [t for t in takimlar if t["lig"] == lg["id"]]
        for r in tb.get("satirlar", []):
            if r["g"] + r["b"] + r["m"] == 0:
                continue
            hedef = None
            for t, hamt in ((t, next(x for x in ham[lg["id"]]["takimlar"] if x["sayfa"] == t["sayfa"])) for t in lt):
                if r["sayfa"] in (hamt["ad"], hamt["sayfa"]):
                    hedef = t; break
            if not hedef:
                nr = norm(r["ad"] or r["sayfa"])
                for t in lt:
                    if nr and (nr in norm(t["sayfa"]) or norm(t["ad"]) in nr):
                        hedef = t; break
            if hedef:
                satir.append(dict(id=hedef["id"], g=r["g"], b=r["b"], m=r["m"], ag=r["ag"], yg=r["yg"], ek=r.get("ek", 0)))
            else:
                print("  !! tablo eslesmedi:", lg["id"], r["sayfa"])
        lg["gercek"] = dict(guncelleme=tb.get("guncelleme", ""), satirlar=satir)
        print(lg["id"], "gercek tablo:", len(satir), "takim,", tb.get("guncelleme", ""))
    veri = dict(sezon="2026/27", kaynak="Wikipedia (Aralık 2026) + EA FC 26 veri seti", ligler=ligler, takimlar=takimlar)
    with open(CIKTI, "w", encoding="utf-8") as f:
        f.write("// Otomatik uretildi: tools/build_data.py\n")
        f.write("window.LIG_VERI=" + json.dumps(veri, ensure_ascii=False, separators=(",", ":")) + ";\n")
    for lid in ham:
        e, tt = istat[lid + "_eslesti"], istat[lid + "_tahmin"]
        print(f"{lid}: {e} eslesti, {tt} tahmin (%{100 * e // max(1, e + tt)})")
    for lid in ham:
        ts = sorted([t for t in takimlar if t["lig"] == lid], key=lambda t: -t["guc"])
        print(lid, " | ".join(f"{t['ad']} {t['guc']}" for t in ts))
    print("boyut KB:", os.path.getsize(CIKTI) // 1024)

main()
