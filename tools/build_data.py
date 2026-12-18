"""squads.txt -> web/data.js  (oyuncu gucu, yas, ozellikler, deger)"""
import json, hashlib, sys, os

STARS = {  # isim: (genel guc 1-99, yas)
 # Galatasaray
 "Victor Osimhen":(87,27),"Rafael Leão":(85,27),"Leroy Sané":(83,30),"İlkay Gündoğan":(80,36),
 "Uğurcan Çakır":(81,30),"Lucas Torreira":(79,30),"Gabriel Sara":(80,27),"Davinson Sánchez":(78,30),
 "Mario Lemina":(77,33),"Barış Yılmaz":(77,26),"Yunus Akgün":(76,26),"Wilfried Singo":(79,25),
 "Abdülkerim Bardakcı":(76,32),"Roland Sallai":(77,29),"Ismail Jakobs":(76,27),"Aleksey Batrakov":(76,21),
 "Eren Elmalı":(74,26),"Kaan Ayhan":(74,31),"Lesley Ugochukwu":(75,22),"Chadaille Bitshiabu":(74,21),
 "Günay Güvenç":(70,35),"Deniz Gül":(70,22),"Eyüp Aydın":(68,22),"Kazımcan Karataş":(70,23),
 "Renato Nhaga":(70,20),"Arda Ünyay":(64,19),"Ada Yüzgeç":(62,18),"Berat Luş":(60,18),
 # Fenerbahce
 "Ederson":(84,33),"Milan Škriniar":(80,31),"N'Golo Kanté":(79,35),"Marco Asensio":(81,30),
 "Mason Greenwood":(83,25),"Romelu Lukaku":(79,33),"Mattéo Guendouzi":(80,27),"Kerem Aktürkoğlu":(79,28),
 "Nathan Aké":(79,31),"Nélson Semedo":(76,32),"Jayden Oosterwolde":(76,25),"Vedat Muriqi":(75,32),
 "Dorgeles Nene":(76,28),"İsmail Yüksek":(75,27),"Archie Brown":(76,24),"Mert Müldür":(74,27),
 "İrfan Kahveci":(74,31),"Mert Hakan Yandaş":(72,31),"Oğuz Aydın":(73,26),"Levent Mercan":(72,26),
 "Yiğit Demir":(70,24),"Mert Günok":(74,37),"Tarık Çetin":(67,30),"Bartuğ Elmaz":(68,23),
 "Amara Diouf":(66,18),"Ognjen Mimović":(70,22),"Kojo Peprah Oppong":(71,22),
 # Besiktas
 "Dušan Vlahović":(84,26),"Leandro Trossard":(81,31),"Orkun Kökçü":(80,25),"Wilfred Ndidi":(79,29),
 "Alexander Nübel":(80,30),"Emmanuel Agbadou":(78,25),"Oh Hyeon-gyu":(75,25),"Milot Rashica":(76,30),
 "Václav Černý":(76,28),"Fabio Miretti":(75,23),"Tiago Djaló":(76,26),"Amir Murillo":(75,30),
 "Junior Olaitan":(74,24),"Salih Özcan":(74,28),"Rıdvan Yılmaz":(73,25),"Taylan Bulut":(72,20),
 "Semih Kılıçsoy":(73,21),"Emirhan Topçu":(73,26),"Kartal Yılmaz":(70,25),"Ernest Poku":(75,22),
 "Kassoum Ouattara":(72,23),"Doğan Alemdar":(72,24),"İlhan Fakılı":(70,20),"Mustafa Hekimoğlu":(66,19),
 "Ümit Akdağ":(70,23),"Emir Yaşar":(58,19),
 # Trabzonspor
 "Mohamed Salah":(84,34),"André Onana":(80,30),"Ruslan Malinovskyi":(76,33),"Paul Onuachu":(76,32),
 "Stefan Savić":(76,35),"Fabinho":(76,32),"Okay Yokuşlu":(74,32),"Batista Mendy":(74,26),
 "Ernest Muçi":(75,25),"Benjamin Bouchouari":(73,26),"Chibuike Nwaiwu":(73,23),"Ozan Tufan":(71,31),
 "Arseniy Batagov":(73,24),"Wagner Pina":(73,24),"Sidny Lopes Cabral":(72,24),"Tim Jabol-Folcarelli":(72,26),
 "Franculino":(72,22),"Umut Nayir":(70,33),"Cenk Özkacar":(71,26),"Mustafa Eskihellaç":(70,28),
 "Noah Saviolo":(68,21),"Samet Akaydin":(71,32),"Ahmet Doğan Yıldırım":(66,22),
 # Digerleri
 "Ianis Hagi":(74,27),"Hwang Ui-jo":(70,34),"Cenk Tosun":(70,35),"Çağlar Söyüncü":(74,30),
 "Cengiz Ünder":(74,29),"Kerem Demirbay":(73,33),"Alban Lafont":(75,27),"Mbaye Diagne":(70,35),
 "Ermal Krasniqi":(71,26),"Gift Orban":(72,24),"Davie Selke":(71,31),"Edin Višća":(71,36),
 "Eldor Shomurodov":(73,31),"Andreas Skov Olsen":(74,27),"Abbosbek Fayzullaev":(72,23),
 "Bruno Petković":(72,32),"Olivier Ntcham":(72,30),"Enis Bardhi":(72,31),"Alexandru Maxim":(71,36),
 "Abdelhamid Sabiri":(71,30),"Valentin Mihăilă":(72,26),"Juan":(73,24),"Peter Etebo":(70,31),
 "Salih Uçan":(70,32),"Serdar Dursun":(69,35),"Rick van Drongelen":(71,27),"Cafú":(70,33),
 "Haris Hajradinović":(70,32),"Kacper Kozłowski":(72,23),"Kacper Tobiasz":(71,23),
 "Andreas Gianniotis":(71,33),"Volkan Babacan":(70,38),"Marcos Felipe":(72,30),"Okan Kocuk":(71,31),
 "Jackson Muleka":(71,27),"Carlo Holse":(72,27),"Logi Tómasson":(72,26),"Marius Mouandilmadji":(71,28),
 "Festy Ebosele":(71,24),"Qazim Laçi":(71,30),"Massadio Haïdara":(69,34),"Alexis Antunes":(72,26),
 "Luka Gugeshashvili":(71,27),"Fidan Aliti":(71,33),"Florent Hadergjonaj":(70,32),"Samuel Ballet":(70,24),
 "Yira Sor":(71,26),"Umut Meraş":(69,31),"Gökhan Gül":(69,28),"David Bates":(70,30),
 "Yusuf Sarı":(71,28),"Umut Bozok":(68,30),"Berkay Özcan":(70,28),"Onur Bulut":(68,32),
 "Halil Dervişoğlu":(70,27),"Ahmed Kutucu":(70,26),"Metehan Baltacı":(68,24),"Ali Sowe":(70,32),
 "Taylan Antalyalı":(69,31),"Yahia Fofana":(71,26),"Jawad El Yamiq":(70,34),"Lenny Pintor":(69,26),
 "Deniz Türüç":(68,33),"Pedrinho":(70,28),"Riechedly Bazoer":(70,30),"Blaž Kramer":(69,30),
 "Juninho Bacuna":(69,29),"Deian Sorescu":(70,29),"Dimitrios Goutas":(69,32),"Pedro Pereira":(68,28),
 "Franco Tongya":(70,24),"Sékou Koïta":(70,26),"Emre Kılınç":(68,32),"Tanguy Coulibaly":(69,25),
 "Afonso Sousa":(71,26),"Toni Borevković":(70,29),"Ľubomír Šatka":(69,31),"Antoine Makoumbou":(70,28),
 "Emre Taşdemir":(67,31),"Kubilay Kanatsızkuş":(67,29),"Florian Ayé":(69,29),"Rigoberto Rivas":(69,28),
 "Matej Maglica":(69,28),"Dan Agyei":(68,29),"Show":(69,27),"Gyrano Kerk":(70,31),"Eren Tozlu":(66,36),
 "Mustafa Yumlu":(66,38),"Ertuğrul Taşkıran":(67,37),"Mame Thiam":(69,34),"Ylber Ramadani":(70,30),
 "Andrei Borza":(70,21),"Hrvoje Smolčić":(69,26),"Berat Özdemir":(69,28),"Tino Anjorin":(70,25),
 "Sinclair Armstrong":(69,23),"Allan Godói":(69,30),"Efkan Bekiroğlu":(68,31),"Rhaldney":(70,26),
 "Arda Okan Kurtulan":(68,24),"Mahmut Can Kara":(66,25),"Paulo Victor":(68,30),"Meschak Elia":(70,29),
 "Gaius Makouta":(69,29),"Nuno Lima":(69,25),"Bilal Demirağ":(64,19),"Ruan":(69,28),
 "Zak Jules":(67,29),"Emre Bilgin":(67,22),"Konrad Michalak":(68,29),"Christ Sadia":(66,23),
 "Burak Bozan":(62,22),"Ali Turap Bülbül":(65,22),"Gökhan Akkan":(67,31),"İrfan Can Eğribayat":(69,28),
}

POS_MAP = {"GK":"K","DF":"D","MF":"OS","FW":"F"}

def h(s, salt=""):
    return int(hashlib.md5((s+salt).encode()).hexdigest(), 16)

def rnd(s, salt, lo, hi):
    return lo + h(s, salt) % (hi - lo + 1)

def clamp(v, lo, hi):
    return max(lo, min(hi, v))

def attrs(name, pos, ovr):
    """CM tarzi 1-20 ozellikler"""
    base = (ovr - 40) / 50 * 20  # 40->0, 90->20
    def a(key, w):
        v = base + w + (rnd(name, key, 0, 60) - 30) / 10
        return int(clamp(round(v), 1, 20))
    if pos == "GK":
        return dict(kal=a("kal",2.5), ref=a("ref",2), sav=a("sav",-9), pas=a("pas",-6), tek=a("tek",-8),
                    hiz=a("hiz",-6), bit=a("bit",-14), fiz=a("fiz",-1), kaf=a("kaf",-8), zek=a("zek",0))
    if pos == "DF":
        return dict(kal=a("kal",-16), ref=a("ref",-12), sav=a("sav",2.5), pas=a("pas",-2), tek=a("tek",-3),
                    hiz=a("hiz",0), bit=a("bit",-7), fiz=a("fiz",1.5), kaf=a("kaf",1.5), zek=a("zek",0))
    if pos == "MF":
        return dict(kal=a("kal",-16), ref=a("ref",-12), sav=a("sav",-2), pas=a("pas",2.5), tek=a("tek",1.5),
                    hiz=a("hiz",0), bit=a("bit",-2), fiz=a("fiz",-0.5), kaf=a("kaf",-3), zek=a("zek",1.5))
    return dict(kal=a("kal",-16), ref=a("ref",-12), sav=a("sav",-8), pas=a("pas",-1), tek=a("tek",1.5),
                hiz=a("hiz",1.5), bit=a("bit",2.5), fiz=a("fiz",0), kaf=a("kaf",0), zek=a("zek",0))

def value(ovr, age):
    v = 0.05 * (1.17 ** (ovr - 55))  # milyon EUR
    if age <= 21: v *= 1.6
    elif age <= 24: v *= 1.3
    elif age >= 33: v *= 0.35
    elif age >= 30: v *= 0.7
    return round(max(0.1, v), 2)

def main():
    src = os.path.join(os.path.dirname(__file__), "squads.txt")
    teams, cur, seen = [], None, set()
    pid = 0
    for line in open(src, encoding="utf-8"):
        line = line.strip()
        if not line or line.startswith("# "):
            continue
        if line.startswith("#"):
            tid, name, short, city, stad, coach, guc, c1, c2, bud = line[1:].split("|")
            cur = dict(id=tid, ad=name, kisa=short, sehir=city, stad=stad, td=coach, guc=int(guc),
                       r1=c1, r2=c2, butce=float(bud), oyuncular=[])
            teams.append(cur); continue
        no, pos, nat, name = line.split("|")
        if name in seen:
            print("TEKRAR atlandi:", name, file=sys.stderr); continue
        seen.add(name)
        if name in STARS:
            ovr, age = STARS[name]
        else:
            n = int(no)
            young = n >= 50 and pos != "GK"
            ovr = cur["guc"] - 6 + rnd(name, "o", -5, 5) - (4 if young else 0)
            if pos == "GK" and n not in (1,):
                ovr -= 3
            age = rnd(name, "y", 18, 23) if young else rnd(name, "y", 20, 32)
        ovr = clamp(ovr, 45, 92)
        pot = clamp(ovr + max(0, (24 - age)) * rnd(name, "p", 1, 3), ovr, 92)
        pid += 1
        cur["oyuncular"].append(dict(id=pid, no=int(no), mevki=POS_MAP[pos], uyruk=nat, ad=name, yas=age,
            guc=ovr, pot=pot, deger=value(ovr, age), maas=round(value(ovr, age) * 0.09, 2),
            soz=2027 + rnd(name, "c", 0, 3), oz=attrs(name, pos, ovr)))
    out = os.path.join(os.path.dirname(__file__), "..", "app", "src", "main", "assets", "www", "data.js")
    with open(out, "w", encoding="utf-8") as f:
        f.write("// Otomatik uretildi: tools/build_data.py  (kaynak: Wikipedia kadro sayfalari, Aralik 2026)\n")
        f.write("window.LIG_VERI = " + json.dumps(dict(sezon="2026/27", takimlar=teams), ensure_ascii=False) + ";\n")
    for t in teams:
        ps = sorted(t["oyuncular"], key=lambda p: -p["guc"])[:11]
        print(t["kisa"], len(t["oyuncular"]), round(sum(p["guc"] for p in ps) / 11, 1))
    print(sum(len(t["oyuncular"]) for t in teams), "oyuncu")

main()
