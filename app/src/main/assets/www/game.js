/* Menajer 03/04 - Süper Lig 2026/27
   CM 03/04 havasında, yazı tabanlı futbol menajerliği oyunu. */
"use strict";

// ---------- yardımcılar ----------
const $ = s => document.querySelector(s);
const R = () => Math.random();
const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
const sec = arr => arr[Math.floor(R() * arr.length)];
const kis = (v, a, b) => Math.max(a, Math.min(b, v));
const para = m => (m >= 1 ? "€" + m.toFixed(m >= 10 ? 0 : 1) + "M" : "€" + Math.round(m * 1000) + "K");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function agirlikliSec(liste, w) { let t = 0; liste.forEach(x => t += w(x)); let r = R() * t; for (const x of liste) { r -= w(x); if (r <= 0) return x; } return liste[liste.length - 1]; }

const KAYIT = "menajer0304_kayit_v1";
const MEVKI_AD = { K: "KL", D: "DEF", OS: "OS", F: "FV" };
const OZ_AD = { kal: "Kalecilik", ref: "Refleks", sav: "Savunma", pas: "Pas", tek: "Teknik", hiz: "Hız", bit: "Bitiricilik", fiz: "Fizik", kaf: "Kafa", zek: "Oyun Zekası" };
const DIZILIS = {
  "4-4-2":   { s: ["K","D","D","D","D","OS","OS","OS","OS","F","F"], e: ["KL","SĞB","STP","STP","SLB","SĞO","MO","MO","SLO","FV","FV"] },
  "4-3-3":   { s: ["K","D","D","D","D","OS","OS","OS","F","F","F"], e: ["KL","SĞB","STP","STP","SLB","MO","MO","MO","SĞK","SNT","SLK"] },
  "4-2-3-1": { s: ["K","D","D","D","D","OS","OS","OS","OS","OS","F"], e: ["KL","SĞB","STP","STP","SLB","DOS","DOS","SĞK","OOS","SLK","FV"] },
  "4-5-1":   { s: ["K","D","D","D","D","OS","OS","OS","OS","OS","F"], e: ["KL","SĞB","STP","STP","SLB","SĞO","MO","MO","MO","SLO","FV"] },
  "3-5-2":   { s: ["K","D","D","D","OS","OS","OS","OS","OS","F","F"], e: ["KL","STP","STP","STP","SĞK","MO","DOS","MO","SLK","FV","FV"] },
  "5-3-2":   { s: ["K","D","D","D","D","D","OS","OS","OS","F","F"], e: ["KL","SĞB","STP","STP","STP","SLB","MO","MO","MO","FV","FV"] },
};
const MENTALITE = { "Çok Savunma": [0.88, 1.10], "Savunma": [0.94, 1.05], "Dengeli": [1, 1], "Hücum": [1.06, 0.95], "Çok Hücum": [1.11, 0.89] };
const PRES = { "Düşük": [0.97, 0.8], "Normal": [1, 1], "Yüksek": [1.04, 1.3] };
const AYLAR = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const GUNLER = ["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"];
const ISIM = ["Emir","Yusuf","Mert","Kerem","Arda","Efe","Berat","Ömer","Eren","Can","Burak","Alp","Baran","Deniz","Kaan","Onur","Umut","Batuhan","Furkan","Enes","Hakan","Oğuz","Talha","Yiğit","Çağan","Doruk","Ege","Mirza","Poyraz","Atakan"];
const SOYAD = ["Yılmaz","Kaya","Demir","Şahin","Çelik","Yıldız","Aydın","Öztürk","Arslan","Doğan","Kılıç","Aslan","Çetin","Kara","Koç","Kurt","Özdemir","Polat","Erdoğan","Güneş","Aksoy","Bulut","Tekin","Karaca","Uçar","Akın","Bozkurt","Tunç","Sarı","Toprak"];

let S = null;        // oyun durumu
let aktifEkran = "haberler";
let secimOyuncu = null; // taktik ekranı takas seçimi

// ---------- tarih ----------
function haftaTarih(h, sezonYil) {
  const bas = new Date(sezonYil, 7, 8); // 8 Ağustos
  let gun = h * 7;
  if (h >= 17) gun += 28; // devre arası
  const d = new Date(bas.getTime() + gun * 864e5);
  return d;
}
function tarihYaz(d) { return GUNLER[d.getDay()] + ", " + d.getDate() + " " + AYLAR[d.getMonth()] + " " + d.getFullYear(); }
function transferAcik() { return S.hafta <= 2 || (S.hafta >= 17 && S.hafta <= 19) || S.sezonBitti; }

// ---------- kurulum ----------
function yeniOyun(menajer, takimId) {
  const v = JSON.parse(JSON.stringify(window.LIG_VERI));
  S = { surum: 1, menajer, takimId, sezonYil: 2026, hafta: 0, sezonBitti: false, haberler: [], teklifler: [], sonId: 0, sezonSayi: 1, guven: 60, kupaGecmis: [], oyuncuSonId: 0 };
  S.takimlar = v.takimlar.map(t => {
    t.oyuncular.forEach(p => { yeniOyuncuAlan(p); S.oyuncuSonId = Math.max(S.oyuncuSonId, p.id); });
    t.taktik = { diz: sec(["4-2-3-1", "4-3-3", "4-4-2", "4-2-3-1"]), men: "Dengeli", pres: "Normal", ilk: [], yedek: [] };
    t.bakiye = t.butce; t.puan = tabloSifir();
    return t;
  });
  benimTakim().taktik.diz = "4-2-3-1";
  S.takimlar.forEach(t => otoKadro(t));
  S.fikstur = fiksturUret(S.takimlar.map(t => t.id));
  const t = benimTakim();
  const sira = siraliGuc().indexOf(t.id) + 1;
  t.hedef = sira <= 2 ? 1 : sira <= 4 ? 3 : sira <= 8 ? 7 : sira <= 12 ? 11 : 15;
  haberEkle("Yönetim", "Yeni teknik direktörümüz " + menajer, `${t.ad} yönetim kurulu ${menajer}'i yeni teknik direktör olarak açıkladı. Yönetimin bu sezonki beklentisi: <b>${hedefYazi(t.hedef)}</b>. Transfer bütçesi: <b>${para(t.bakiye)}</b>.`);
  haberEkle("Lig", "Süper Lig 2026/27 başlıyor", "18 takımlı Trendyol Süper Lig'de 34 hafta oynanacak. Transfer dönemi 2. haftanın sonuna kadar, ara transfer dönemi 17-19. haftalar arasında açık.");
  kaydet();
}
function yeniOyuncuAlan(p) { Object.assign(p, { kond: 100, moral: 70, form: 6.5, sakat: 0, ceza: 0, sari: 0, gol: 0, asist: 0, mac: 0, puanTop: 0, satilik: false }); }
function tabloSifir() { return { o: 0, g: 0, b: 0, m: 0, ag: 0, yg: 0, p: 0, form: [] }; }
function benimTakim() { return takim(S.takimId); }
function takim(id) { return S.takimlar.find(t => t.id === id); }
function oyuncuBul(id) { for (const t of S.takimlar) { const p = t.oyuncular.find(x => x.id === id); if (p) return [p, t]; } return [null, null]; }
function siraliGuc() { return S.takimlar.slice().sort((a, b) => takimGucu(b) - takimGucu(a)).map(t => t.id); }
function takimGucu(t) { const s = t.oyuncular.slice().sort((a, b) => b.guc - a.guc).slice(0, 14); return s.reduce((x, p) => x + p.guc, 0) / s.length; }
function hedefYazi(h) { return h === 1 ? "Şampiyonluk" : h === 3 ? "İlk 3 (Avrupa)" : h === 7 ? "İlk 7" : h === 11 ? "Orta sıralar (ilk 11)" : "Ligde kalmak (ilk 15)"; }

function fiksturUret(ids) {
  const a = ids.slice().sort(() => R() - 0.5), n = a.length, ilk = [];
  for (let r = 0; r < n - 1; r++) {
    const hafta = [];
    for (let i = 0; i < n / 2; i++) {
      let ev = a[i], dep = a[n - 1 - i];
      if ((r + i) % 2 === 1) [ev, dep] = [dep, ev];
      hafta.push({ ev, dep, s: null });
    }
    ilk.push(hafta);
    a.splice(1, 0, a.pop());
  }
  const ikinci = ilk.map(h => h.map(m => ({ ev: m.dep, dep: m.ev, s: null })));
  return ilk.concat(ikinci);
}

// ---------- kadro ----------
function oynayabilir(p) { return p.sakat === 0 && p.ceza === 0; }
function mevkiCarpan(oyMevki, slot) {
  if (oyMevki === slot) return 1;
  if (slot === "K" || oyMevki === "K") return 0.35;
  const k = { "D-OS": 0.86, "OS-D": 0.84, "OS-F": 0.9, "F-OS": 0.88, "D-F": 0.7, "F-D": 0.65 };
  return k[oyMevki + "-" + slot] || 0.7;
}
function etkinGuc(p, slot) { return p.guc * mevkiCarpan(p.mevki, slot) * (0.7 + 0.3 * p.kond / 100) * (0.95 + p.moral / 1000); }
function otoKadro(t) {
  const d = DIZILIS[t.taktik.diz], kul = new Set(), ilk = [];
  const adaylar = t.oyuncular.filter(oynayabilir);
  // önce doğal mevkiler
  d.s.forEach((slot, i) => {
    const en = adaylar.filter(p => !kul.has(p.id) && p.mevki === slot).sort((a, b) => etkinGuc(b, slot) - etkinGuc(a, slot))[0];
    ilk[i] = en ? en.id : null; if (en) kul.add(en.id);
  });
  d.s.forEach((slot, i) => {
    if (ilk[i]) return;
    const en = adaylar.filter(p => !kul.has(p.id)).sort((a, b) => etkinGuc(b, slot) - etkinGuc(a, slot))[0];
    ilk[i] = en ? en.id : null; if (en) kul.add(en.id);
  });
  const yedek = [];
  const k = adaylar.filter(p => !kul.has(p.id) && p.mevki === "K").sort((a, b) => b.guc - a.guc)[0];
  if (k) { yedek.push(k.id); kul.add(k.id); }
  adaylar.filter(p => !kul.has(p.id)).sort((a, b) => b.guc * b.kond - a.guc * a.kond).slice(0, 9 - yedek.length).forEach(p => yedek.push(p.id));
  t.taktik.ilk = ilk; t.taktik.yedek = yedek;
}
function kadroDuzelt(t) { // sakat/cezalı oyuncuları çıkar, boşlukları doldur
  const d = DIZILIS[t.taktik.diz];
  const varMi = id => t.oyuncular.some(p => p.id === id);
  t.taktik.yedek = t.taktik.yedek.filter(id => varMi(id) && oynayabilir(oyuncuBul(id)[0]));
  const kul = new Set(t.taktik.yedek);
  t.taktik.ilk = d.s.map((slot, i) => {
    const id = t.taktik.ilk[i];
    if (id && varMi(id) && oynayabilir(oyuncuBul(id)[0]) && !kul.has(id)) { kul.add(id); return id; }
    return null;
  });
  t.taktik.ilk.forEach((id, i) => {
    if (id) return;
    const slot = d.s[i];
    const aday = t.oyuncular.filter(p => oynayabilir(p) && !kul.has(p.id) && !t.taktik.ilk.includes(p.id)).sort((a, b) => etkinGuc(b, slot) - etkinGuc(a, slot))[0]
      || t.oyuncular.filter(p => oynayabilir(p) && t.taktik.yedek.includes(p.id)).sort((a, b) => etkinGuc(b, slot) - etkinGuc(a, slot))[0];
    if (aday) { t.taktik.ilk[i] = aday.id; t.taktik.yedek = t.taktik.yedek.filter(x => x !== aday.id); kul.add(aday.id); }
  });
  const ekle = t.oyuncular.filter(p => oynayabilir(p) && !t.taktik.ilk.includes(p.id) && !t.taktik.yedek.includes(p.id)).sort((a, b) => b.guc - a.guc);
  while (t.taktik.yedek.length < 9 && ekle.length) t.taktik.yedek.push(ekle.shift().id);
}

// ---------- maç motoru ----------
function birimler(t, sahadakiler) {
  const d = DIZILIS[t.taktik.diz]; let D = 0, nD = 0, O = 0, nO = 0, F = 0, nF = 0, K = 50;
  sahadakiler.forEach((p, i) => {
    if (!p) return; const slot = d.s[i]; const g = etkinGuc(p, slot);
    if (slot === "K") K = g; else if (slot === "D") { D += g; nD++; } else if (slot === "OS") { O += g; nO++; } else { F += g; nF++; }
  });
  const ort = (x, n) => n ? x / n : 40;
  const [mA, mD] = MENTALITE[t.taktik.men], [pr] = PRES[t.taktik.pres];
  const eksik = 11 - sahadakiler.filter(Boolean).length;
  const ceza = 1 - eksik * 0.07;
  return {
    def: ((D + 0.3 * O) / Math.max(1, nD + 0.3 * nO)) * (1 + (nD - 4) * 0.035) * mD * ceza,
    orta: ort(O, nO) * (1 + (nO - 4) * 0.035) * pr * ceza,
    hucum: ((F + 0.35 * O) / Math.max(1, nF + 0.35 * nO)) * (1 + (nF - 2) * 0.04) * mA * ceza,
    kaleci: K,
  };
}
const Y = {
  atak: ["{o} topla ilerliyor.", "{t} hızlı bir atak geliştiriyor.", "{o} sağ kanattan bindiriyor.", "{o} sol kanattan ortaya çevirmek istiyor.", "{o} araya pasını gönderdi.", "{t} sabırla pas yapıyor, boşluk arıyor.", "{o} iki oyuncuyu geçti!", "Uzun top {o}'a doğru..."],
  sut: ["{o} şutunu çekti...", "{o} ceza sahası dışından denedi...", "{o} kafayı vurdu...", "{o} yerden sert vurdu...", "{o} plase vuruş yaptı..."],
  aut: ["ama top az farkla auta gitti.", "top üstten dışarıda.", "direğin yanından auta.", "savunmadan sekti, korner.", "top tribünlere gitti!"],
  kurtar: ["{k} topu kornere çeldi!", "{k} rahat kontrol etti.", "{k} müthiş bir refleksle kurtardı!", "{k} iki hamlede topu aldı.", "top direkten döndü!"],
  gol: ["GOOOL! {o} ağları sarstı!", "GOL! {o} topu filelere gönderdi!", "GOOOOL! Muhteşem bir vuruş, {o}!", "GOL! {o} kaleciyi avlamayı bildi!"],
  savunma: ["{o} araya girip topu kaptı.", "{t} savunması iyi kapattı.", "{o} kayarak müdahale etti.", "Ofsayt bayrağı kalktı.", "{o} topu taca gönderdi."],
};
function yz(sablon, m) { return sablon.replace("{o}", m.o || "").replace("{t}", m.t || "").replace("{k}", m.k || ""); }

function macHazirla(evT, depT) {
  [evT, depT].forEach(t => { kadroDuzelt(t); });
  const mk = t => ({
    t, saha: t.taktik.ilk.map(id => id ? oyuncuBul(id)[0] : null), yedek: t.taktik.yedek.slice(), degis: 0, gol: 0, sut: 0, isabet: 0, kart: [],
    puan: {}, golcu: [], oynayan: new Set(t.taktik.ilk.filter(Boolean)),
  });
  const M = { ev: mk(evT), dep: mk(depT), dk: 0, olaylar: [], bitti: false, topSahip: [0, 0] };
  [M.ev, M.dep].forEach(x => x.saha.forEach(p => { if (p) M[x === M.ev ? "ev" : "dep"].puan[p.id] = 6.3 + R() * 0.4; }));
  return M;
}
function sahaOyuncu(taraf, filtre) { return taraf.saha.filter(p => p && (!filtre || filtre(p))); }
function oyuncuSec(taraf, tur) {
  const d = DIZILIS[taraf.t.taktik.diz];
  const liste = taraf.saha.map((p, i) => [p, d.s[i]]).filter(x => x[0] && x[1] !== "K");
  if (!liste.length) return null;
  const w = tur === "gol" ? x => (x[1] === "F" ? 3.2 : x[1] === "OS" ? 1.6 : 0.5) * (x[0].oz.bit + 9)
    : tur === "asist" ? x => (x[1] === "OS" ? 3 : x[1] === "F" ? 2 : 0.8) * (x[0].oz.pas + 4)
    : tur === "def" ? x => (x[1] === "D" ? 4 : x[1] === "OS" ? 1.5 : 0.3)
    : tur === "kart" ? x => (x[1] === "D" ? 3 : x[1] === "OS" ? 2.2 : 1)
    : x => 1;
  return agirlikliSec(liste, w)[0];
}
function kaleci(taraf) { const d = DIZILIS[taraf.t.taktik.diz]; const i = d.s.indexOf("K"); return taraf.saha[i] || sahaOyuncu(taraf)[0]; }
function puanEkle(taraf, p, v) { if (p && taraf.puan[p.id] !== undefined) taraf.puan[p.id] = kis(taraf.puan[p.id] + v, 3, 10); }

function dakikaOyna(M) {
  M.dk++;
  const dk = M.dk, olay = [];
  const e = birimler(M.ev.t, M.ev.saha), d = birimler(M.dep.t, M.dep.saha);
  e.orta *= 1.04; e.hucum *= 1.03; // ev sahibi avantajı
  // kondisyon düşüşü
  [M.ev, M.dep].forEach(x => { const dus = 0.2 * PRES[x.t.taktik.pres][1]; x.saha.forEach(p => { if (p) p.kond = Math.max(20, p.kond - dus * (1.25 - p.oz.fiz / 40)); }); });
  const pEv = Math.pow(e.orta, 2.2) / (Math.pow(e.orta, 2.2) + Math.pow(d.orta, 2.2));
  M.topSahip[0] += pEv; M.topSahip[1] += 1 - pEv;
  if (R() < 0.56) {
    const evAtak = R() < pEv;
    const A = evAtak ? M.ev : M.dep, B = evAtak ? M.dep : M.ev, a = evAtak ? e : d, b = evAtak ? d : e;
    const q = Math.pow(a.hucum, 1.9) / (Math.pow(a.hucum, 1.9) + Math.pow(b.def, 1.9));
    const atakci = oyuncuSec(A, "asist");
    if (R() < 0.18) olay.push({ c: "", y: yz(sec(Y.atak), { o: atakci && atakci.ad, t: A.t.ad }) });
    if (R() < 0.27 + (q - 0.5) * 0.6) {
      const sutcu = oyuncuSec(A, "gol"); if (!sutcu) return olay;
      A.sut++;
      const isabet = R() < 0.4 + (sutcu.oz.bit - 10) * 0.015;
      const kl = kaleci(B);
      if (isabet) {
        A.isabet++;
        const kg = kl ? (kl.oz.kal + kl.oz.ref) / 2 : 5;
        const golP = 0.41 + (sutcu.oz.bit - kg) * 0.018 + (q - 0.5) * 0.25;
        if (R() < golP) {
          A.gol++; const asist = R() < 0.7 ? oyuncuSec(A, "asist") : null;
          const as = asist && asist.id !== sutcu.id ? asist : null;
          A.golcu.push({ dk, ad: sutcu.ad, id: sutcu.id, as: as && as.id });
          puanEkle(A, sutcu, 1.1); puanEkle(A, as, 0.6); puanEkle(B, kl, -0.45);
          sahaOyuncu(A).forEach(p => puanEkle(A, p, 0.08)); sahaOyuncu(B).forEach(p => puanEkle(B, p, -0.08));
          olay.push({ c: "gol", y: yz(sec(Y.sut), { o: sutcu.ad }) });
          olay.push({ c: "gol", y: yz(sec(Y.gol), { o: sutcu.ad }) + (as ? ` (Asist: ${as.ad})` : "") + `  ${M.ev.t.kisa} ${M.ev.gol}-${M.dep.gol} ${M.dep.t.kisa}`, gol: true });
        } else {
          puanEkle(B, kl, 0.18); puanEkle(A, sutcu, 0.03);
          olay.push({ c: "", y: yz(sec(Y.sut), { o: sutcu.ad }) + " " + yz(sec(Y.kurtar), { k: kl ? kl.ad : "kaleci" }) });
        }
      } else {
        puanEkle(A, sutcu, -0.04);
        if (R() < 0.5) olay.push({ c: "", y: yz(sec(Y.sut), { o: sutcu.ad }) + " " + sec(Y.aut) });
      }
    } else if (R() < 0.12) {
      const sv = oyuncuSec(B, "def"); puanEkle(B, sv, 0.07);
      olay.push({ c: "", y: yz(sec(Y.savunma), { o: sv && sv.ad, t: B.t.ad }) });
    }
  }
  // kart
  [M.ev, M.dep].forEach(x => {
    if (R() < 0.021) {
      const p = oyuncuSec(x, "kart"); if (!p) return;
      const once = x.kart.filter(k => k.id === p.id && k.tur === "S").length;
      if (once || R() < 0.04) {
        x.kart.push({ id: p.id, tur: "K", dk }); puanEkle(x, p, -1.2);
        x.saha[x.saha.indexOf(p)] = null;
        olay.push({ c: "kirmiziKart", y: `KIRMIZI KART! ${p.ad} (${x.t.kisa}) oyundan atıldı!` });
      } else { x.kart.push({ id: p.id, tur: "S", dk }); puanEkle(x, p, -0.25); olay.push({ c: "kart", y: `Sarı kart: ${p.ad} (${x.t.kisa}).` }); }
    }
    if (R() < 0.0022) {
      const p = sec(sahaOyuncu(x)); if (!p) return;
      p.sakatYeni = ri(1, 6);
      olay.push({ c: "kart", y: `${p.ad} (${x.t.kisa}) sakatlandı! Sağlık ekibi sahada.`, sakat: p.id, taraf: x === M.ev ? "ev" : "dep" });
    }
  });
  return olay;
}
function degistir(taraf, cikanId, girenId) {
  const i = taraf.saha.findIndex(p => p && p.id === cikanId); if (i < 0 || taraf.degis >= 5) return false;
  const [g] = oyuncuBul(girenId); if (!g || !taraf.yedek.includes(girenId)) return false;
  taraf.saha[i] = g; taraf.yedek = taraf.yedek.filter(x => x !== girenId); taraf.degis++;
  taraf.oynayan.add(g.id); taraf.puan[g.id] = 6.3 + R() * 0.3; return true;
}
function aiDegisiklik(M, taraf) {
  const dk = M.dk; if (taraf.degis >= 5 || dk < 55) return [];
  const olay = [];
  const sakatlar = taraf.saha.filter(p => p && p.sakatYeni);
  const yorgun = taraf.saha.filter(p => p && p.kond < 62).sort((a, b) => a.kond - b.kond);
  const aday = sakatlar.concat(dk > 60 && R() < 0.12 ? yorgun.slice(0, 1) : []);
  aday.forEach(c => {
    if (taraf.degis >= 5) return;
    const slot = DIZILIS[taraf.t.taktik.diz].s[taraf.saha.indexOf(c)];
    const g = taraf.yedek.map(id => oyuncuBul(id)[0]).filter(p => p && slot !== "K" ? p.mevki !== "K" : true).sort((a, b) => etkinGuc(b, slot) - etkinGuc(a, slot))[0];
    if (g && degistir(taraf, c.id, g.id)) olay.push({ c: "", y: `Oyuncu değişikliği (${taraf.t.kisa}): ${c.ad} çıktı, ${g.ad} girdi.` });
  });
  return olay;
}
function macBitir(M) {
  const ev = M.ev, dep = M.dep;
  const sonuc = (A, B) => A.gol > B.gol ? "G" : A.gol === B.gol ? "B" : "M";
  [[ev, dep], [dep, ev]].forEach(([A, B]) => {
    const s = sonuc(A, B), tb = A.t.puan;
    tb.o++; tb.ag += A.gol; tb.yg += B.gol;
    if (s === "G") { tb.g++; tb.p += 3; } else if (s === "B") { tb.b++; tb.p++; } else tb.m++;
    tb.form.push(s); if (tb.form.length > 5) tb.form.shift();
    if (B.gol === 0) { const kl = kaleci(A); puanEkle(A, kl, 0.7); sahaOyuncu(A, p => p.mevki === "D").forEach(p => puanEkle(A, p, 0.3)); }
    const moralD = s === "G" ? 6 : s === "B" ? 0 : -6;
    A.t.oyuncular.forEach(p => {
      if (A.oynayan.has(p.id)) {
        p.mac++; const pu = A.puan[p.id] || 6.3; p.puanTop += pu; p.form = p.form * 0.6 + pu * 0.4;
        p.moral = kis(p.moral + moralD + (pu - 6.5) * 3, 5, 100);
      } else {
        p.kond = Math.min(100, p.kond + 0); if (p.guc > 70 && p.mac < S.hafta * 0.4) p.moral = kis(p.moral - 1.5, 5, 100);
        p.moral = kis(p.moral + moralD * 0.3, 5, 100);
      }
      if (p.sakatYeni) { p.sakat = p.sakatYeni; delete p.sakatYeni; }
    });
    A.golcu.forEach(g => { const [p] = oyuncuBul(g.id); if (p) p.gol++; if (g.as) { const [a] = oyuncuBul(g.as); if (a) a.asist++; } });
    A.kart.forEach(k => {
      const [p] = oyuncuBul(k.id); if (!p) return;
      if (k.tur === "K") p.ceza = A.kart.some(x => x.id === k.id && x.tur === "S") ? 1 : 2;
      else if (!A.kart.some(x => x.id === k.id && x.tur === "K")) { p.sari++; if (p.sari % 4 === 0) p.ceza = 1; }
    });
  });
  M.bitti = true;
}
function hizliMac(evT, depT) {
  const M = macHazirla(evT, depT);
  for (let i = 0; i < 93; i++) { dakikaOyna(M); aiDegisiklik(M, M.ev); aiDegisiklik(M, M.dep); }
  macBitir(M); return M;
}

// ---------- hafta ilerleme ----------
function buHaftaMac() { if (S.hafta >= S.fikstur.length) return null; return S.fikstur[S.hafta].find(m => m.ev === S.takimId || m.dep === S.takimId); }
function digerMaclar(atla) {
  S.fikstur[S.hafta].forEach(m => {
    if (m === atla || m.s) return;
    const e = takim(m.ev), d = takim(m.dep);
    otoKadroAI(e); otoKadroAI(d);
    const M = hizliMac(e, d); m.s = [M.ev.gol, M.dep.gol]; m.golcu = macGolcu(M);
  });
}
function macGolcu(M) { return { ev: M.ev.golcu.map(g => g.ad.split(" ").slice(-1)[0] + " " + g.dk + "'"), dep: M.dep.golcu.map(g => g.ad.split(" ").slice(-1)[0] + " " + g.dk + "'") }; }
function otoKadroAI(t) { if (t.id !== S.takimId) otoKadro(t); }
function haftaSonu() {
  S.takimlar.forEach(t => t.oyuncular.forEach(p => {
    if (p.sakat > 0) p.sakat--;
    p.kond = Math.min(100, p.kond + ri(22, 32));
  }));
  S.hafta++;
  maasOde();
  if (transferAcik()) { aiTransferler(); teklifUret(); }
  if (S.hafta === 17) haberEkle("Lig", "Devre arası", "Süper Lig'de ilk yarı tamamlandı. Ara transfer dönemi açıldı (17-19. haftalar). Lider: <b>" + takim(tablo()[0].id).ad + "</b>.");
  if (S.hafta === 3) haberEkle("Transfer", "Yaz transfer dönemi kapandı", "Transfer dönemi kapandı. Ara transfer dönemi 17. haftada açılacak.");
  if (S.hafta === 20) haberEkle("Transfer", "Ara transfer dönemi kapandı", "Ara transfer dönemi kapandı.");
  guvenGuncelle();
  if (S.hafta >= S.fikstur.length) sezonSonu();
  kaydet();
}
function maasOde() {
  S.takimlar.forEach(t => {
    const maas = t.oyuncular.reduce((x, p) => x + p.maas, 0) / 52;
    const gelir = t.butce * 0.012 + 0.08;
    t.bakiye = +(t.bakiye - maas * 0.15 + gelir * 0.15).toFixed(3);
  });
}
function guvenGuncelle() {
  const t = benimTakim(), sira = tablo().findIndex(x => x.id === t.id) + 1;
  if (S.hafta < 5) return;
  const fark = t.hedef - sira;
  S.guven = kis(S.guven + fark * 0.6 + (t.puan.form.slice(-1)[0] === "G" ? 1.5 : t.puan.form.slice(-1)[0] === "M" ? -2 : 0), 0, 100);
  if (S.guven < 8 && !S.kovuldu) {
    S.kovuldu = true;
    haberEkle("Yönetim", "Görevine son verildi", `${t.ad} yönetimi kötü gidişat nedeniyle ${S.menajer} ile yollarını ayırdı. Yeni bir takım seçebilirsin.`);
  }
}

// ---------- tablo ----------
function tablo() {
  return S.takimlar.map(t => ({ id: t.id, ...t.puan, av: t.puan.ag - t.puan.yg }))
    .sort((a, b) => b.p - a.p || b.av - a.av || b.ag - a.ag || takim(a.id).ad.localeCompare(takim(b.id).ad, "tr"));
}

// ---------- transfer ----------
function oyuncuDeger(p) {
  let v = 0.05 * Math.pow(1.17, p.guc - 55);
  if (p.yas <= 21) v *= 1.6; else if (p.yas <= 24) v *= 1.3; else if (p.yas >= 33) v *= 0.35; else if (p.yas >= 30) v *= 0.7;
  v *= 0.85 + (p.pot - p.guc) * 0.02;
  const kalan = p.soz - S.sezonYil;
  if (kalan <= 1) v *= 0.6;
  return Math.max(0.1, +v.toFixed(2));
}
function onem(p, t) { const s = t.oyuncular.slice().sort((a, b) => b.guc - a.guc); const i = s.indexOf(p); return i < 11 ? 1.45 : i < 18 ? 1.15 : 0.9; }
function teklifYap(pid, miktar, maas) {
  const [p, sahip] = oyuncuBul(pid), ben = benimTakim();
  if (!transferAcik()) return "Transfer dönemi kapalı.";
  if (sahip.id === ben.id) return "Bu oyuncu zaten senin.";
  if (miktar > ben.bakiye + 0.001) return "Transfer bütçen yetersiz (" + para(ben.bakiye) + ").";
  if (ben.oyuncular.length >= 34) return "Kadron dolu (en fazla 34 oyuncu).";
  const istenen = oyuncuDeger(p) * onem(p, sahip) * (sahip.guc > ben.guc ? 1.15 : 1);
  if (miktar < istenen * (0.92 + R() * 0.1)) return `${sahip.ad} teklifini reddetti. (İstenen yaklaşık ${para(istenen)})`;
  const itibarFark = (sahip.guc - ben.guc);
  const maasIstek = p.maas * (1.1 + Math.max(0, itibarFark) * 0.04);
  if (maas < maasIstek) return `${sahip.ad} teklifi kabul etti ama ${p.ad} maaşı az buldu (yıllık en az ${para(maasIstek)} istiyor).`;
  if (itibarFark >= 8 && R() < 0.5) return `${p.ad} kulübünüze gelmek istemiyor.`;
  transferGerceklestir(p, sahip, ben, miktar, maas);
  return "TAMAM";
}
function transferGerceklestir(p, eski, yeni, miktar, maas) {
  eski.oyuncular = eski.oyuncular.filter(x => x.id !== p.id);
  eski.taktik.ilk = eski.taktik.ilk.map(x => x === p.id ? null : x); eski.taktik.yedek = eski.taktik.yedek.filter(x => x !== p.id);
  yeni.oyuncular.push(p); p.maas = +maas.toFixed(2); p.soz = S.sezonYil + ri(2, 4); p.moral = 80; p.satilik = false;
  eski.bakiye += miktar; yeni.bakiye -= miktar;
  if (eski.id !== S.takimId) otoKadro(eski); else kadroDuzelt(eski);
  if (yeni.id !== S.takimId) otoKadro(yeni); else { kadroDuzelt(yeni); }
  haberEkle("Transfer", `${p.ad} ${yeni.ad}'da`, `${eski.ad}, ${p.ad} (${p.yas}, ${MEVKI_AD[p.mevki]}) transferi için ${yeni.ad} ile ${para(miktar)} karşılığında anlaştı.`);
}
function aiTransferler() {
  if (R() > 0.45) return;
  const alici = sec(S.takimlar.filter(t => t.id !== S.takimId && t.bakiye > 1));
  if (!alici) return;
  const adaylar = [];
  S.takimlar.forEach(t => { if (t.id === alici.id || t.id === S.takimId) return; t.oyuncular.forEach(p => { const v = oyuncuDeger(p) * onem(p, t); if (v < alici.bakiye * 0.8 && p.guc >= alici.guc - 4 && p.guc <= alici.guc + 6) adaylar.push([p, t, v]); }); });
  if (!adaylar.length) return;
  const [p, t, v] = sec(adaylar);
  if (t.oyuncular.length <= 20) return;
  transferGerceklestir(p, t, alici, +v.toFixed(2), p.maas * 1.15);
}
function teklifUret() {
  const ben = benimTakim(); if (R() > 0.35 || ben.oyuncular.length <= 18) return;
  const hedefler = ben.oyuncular.filter(p => p.satilik || p.guc >= 68);
  if (!hedefler.length) return;
  const p = agirlikliSec(hedefler, x => (x.satilik ? 6 : 1));
  const aliciAday = S.takimlar.filter(t => t.id !== ben.id && t.bakiye > oyuncuDeger(p) * 0.8);
  const alici = aliciAday.length ? sec(aliciAday) : null;
  const yabanci = !alici || R() < 0.3;
  const ad = yabanci ? sec(["Sevilla", "Lazio", "Porto", "Ajax", "Olympiakos", "Wolfsburg", "Al Hilal", "Lens", "Celtic", "Brighton", "Torino", "Al Nassr"]) : alici.ad;
  const miktar = +(oyuncuDeger(p) * (0.85 + R() * 0.6)).toFixed(2);
  S.teklifler.push({ id: ++S.sonId, pid: p.id, kulup: ad, aliciId: yabanci ? null : alici.id, miktar, hafta: S.hafta });
  haberEkle("Transfer", `${p.ad} için teklif`, `${ad}, ${p.ad} için <b>${para(miktar)}</b> teklif etti. Transfer ekranındaki "Gelen Teklifler" bölümünden yanıt verebilirsin.`);
}
function teklifYanit(tid, kabul) {
  const tk = S.teklifler.find(x => x.id === tid); if (!tk) return;
  S.teklifler = S.teklifler.filter(x => x.id !== tid);
  const [p, sahip] = oyuncuBul(tk.pid);
  if (!kabul || !p || sahip.id !== S.takimId) return;
  if (tk.aliciId) transferGerceklestir(p, sahip, takim(tk.aliciId), tk.miktar, p.maas * 1.1);
  else {
    sahip.oyuncular = sahip.oyuncular.filter(x => x.id !== p.id); sahip.bakiye += tk.miktar; kadroDuzelt(sahip);
    haberEkle("Transfer", `${p.ad} yurt dışına gitti`, `${p.ad}, ${para(tk.miktar)} bedelle ${tk.kulup} kulübüne transfer oldu.`);
  }
}

// ---------- sezon sonu ----------
function sezonSonu() {
  S.sezonBitti = true;
  const tb = tablo(), sampiyon = takim(tb[0].id), ben = benimTakim(), sira = tb.findIndex(x => x.id === ben.id) + 1;
  const golK = tumOyuncular().sort((a, b) => b[0].gol - a[0].gol)[0];
  S.kupaGecmis.push({ sezon: S.sezonYil + "/" + String(S.sezonYil + 1).slice(2), sampiyon: sampiyon.ad, benim: sira, golKrali: golK ? golK[0].ad + " (" + golK[0].gol + ")" : "-" });
  haberEkle("Lig", `Şampiyon ${sampiyon.ad}!`, `${S.sezonYil}/${S.sezonYil + 1} Süper Lig şampiyonu <b>${sampiyon.ad}</b> oldu (${tb[0].p} puan). Gol kralı: ${golK ? golK[0].ad + " (" + golK[0].gol + " gol)" : "-"}. ${ben.ad} sezonu <b>${sira}.</b> sırada bitirdi. Küme düşen takımlar: ${tb.slice(-3).map(x => takim(x.id).ad).join(", ")} (bu sürümde 18 takım ligde kalır).`);
  const basari = sira <= ben.hedef;
  haberEkle("Yönetim", basari ? "Yönetim memnun" : "Yönetim hayal kırıklığında", basari ? `Yönetim, hedefin (${hedefYazi(ben.hedef)}) tutturulmasından memnun. Yeni sezon için ek bütçe ayrıldı.` : `Hedef (${hedefYazi(ben.hedef)}) tutturulamadı. Yönetim gelecek sezon daha iyi sonuç bekliyor.`);
  if (basari) ben.bakiye += ben.butce * 0.5; else S.guven = kis(S.guven - 20, 0, 100);
}
function yeniSezon() {
  S.sezonYil++; S.sezonSayi++; S.hafta = 0; S.sezonBitti = false; S.teklifler = [];
  S.takimlar.forEach(t => {
    t.puan = tabloSifir(); t.bakiye += t.butce * 0.8;
    const ayrilan = [];
    t.oyuncular.forEach(p => {
      p.yas++;
      const gelisim = p.yas <= 21 ? ri(1, 5) : p.yas <= 24 ? ri(0, 3) : p.yas <= 29 ? ri(-1, 1) : p.yas <= 32 ? ri(-3, 0) : ri(-5, -1);
      p.guc = kis(Math.min(p.pot, p.guc + gelisim), 40, 94);
      Object.keys(p.oz).forEach(k => { if (R() < 0.5) p.oz[k] = kis(p.oz[k] + Math.sign(gelisim) * ri(0, 1), 1, 20); });
      Object.assign(p, { gol: 0, asist: 0, mac: 0, puanTop: 0, sari: 0, ceza: 0, sakat: 0, kond: 100, form: 6.5 });
      p.deger = oyuncuDeger(p);
      if (p.yas >= 35 && R() < 0.5 + (p.yas - 35) * 0.2) ayrilan.push([p, "futbolu bıraktı"]);
      else if (p.soz < S.sezonYil) { if (t.id !== S.takimId && R() < 0.8) p.soz = S.sezonYil + ri(1, 3); else ayrilan.push([p, "sözleşmesi bittiği için ayrıldı"]); }
    });
    ayrilan.forEach(([p, neden]) => { t.oyuncular = t.oyuncular.filter(x => x !== p); if (t.id === S.takimId) haberEkle("Kulüp", `${p.ad} ${neden}`, `${p.ad} (${p.yas}) ${neden}.`); });
    const genc = Math.max(2, 22 - t.oyuncular.length);
    for (let i = 0; i < genc; i++) t.oyuncular.push(gencUret(t));
    otoKadro(t);
  });
  S.fikstur = fiksturUret(S.takimlar.map(t => t.id));
  const ben = benimTakim(); const sira = siraliGuc().indexOf(ben.id) + 1;
  ben.hedef = sira <= 2 ? 1 : sira <= 4 ? 3 : sira <= 8 ? 7 : sira <= 12 ? 11 : 15;
  haberEkle("Yönetim", `${S.sezonYil}/${S.sezonYil + 1} sezonu hedefi`, `Yönetimin beklentisi: <b>${hedefYazi(ben.hedef)}</b>. Transfer bütçesi: <b>${para(ben.bakiye)}</b>. Altyapıdan yeni oyuncular A takıma yükseldi.`);
  kaydet();
}
function gencUret(t) {
  const mevki = sec(["K", "D", "D", "OS", "OS", "F"]);
  const guc = kis(t.guc - ri(14, 22), 45, 70), yas = ri(17, 19);
  const p = { id: ++S.oyuncuSonId, no: ri(40, 99), mevki, uyruk: "TUR", ad: sec(ISIM) + " " + sec(SOYAD), yas, guc, pot: kis(guc + ri(6, 24), guc, 88), maas: 0.05, soz: S.sezonYil + 3, oz: {} };
  const base = (guc - 40) / 50 * 20;
  const w = { K: { kal: 3, ref: 2, sav: -9, pas: -6, tek: -8, hiz: -6, bit: -14, fiz: -1, kaf: -8, zek: 0 }, D: { kal: -16, ref: -12, sav: 3, pas: -2, tek: -3, hiz: 0, bit: -7, fiz: 1.5, kaf: 1.5, zek: 0 }, OS: { kal: -16, ref: -12, sav: -2, pas: 2.5, tek: 1.5, hiz: 0, bit: -2, fiz: -0.5, kaf: -3, zek: 1.5 }, F: { kal: -16, ref: -12, sav: -8, pas: -1, tek: 1.5, hiz: 1.5, bit: 2.5, fiz: 0, kaf: 0, zek: 0 } }[mevki];
  Object.keys(w).forEach(k => p.oz[k] = kis(Math.round(base + w[k] + (R() * 6 - 3)), 1, 20));
  yeniOyuncuAlan(p); p.deger = oyuncuDeger(p); return p;
}
function tumOyuncular() { const l = []; S.takimlar.forEach(t => t.oyuncular.forEach(p => l.push([p, t]))); return l; }

// ---------- haber / kayıt ----------
function haberEkle(tur, baslik, metin) { S.haberler.unshift({ id: ++S.sonId, tur, baslik, metin, tarih: tarihYaz(haftaTarih(Math.min(S.hafta, 33), S.sezonYil)), ok: false }); if (S.haberler.length > 80) S.haberler.length = 80; }
function kaydet() { try { localStorage.setItem(KAYIT, JSON.stringify(S)); } catch (e) { } }
function yukle() { try { const k = localStorage.getItem(KAYIT); if (k) { S = JSON.parse(k); return true; } } catch (e) { } return false; }

// ============ ARAYÜZ ============
const MENU = [["haberler", "📰 Gelen Kutusu"], ["kadro", "👥 Kadro"], ["taktik", "📋 Taktik"], ["fikstur", "📅 Fikstür"], ["tablo", "🏆 Puan Durumu"], ["istatistik", "⚽ İstatistikler"], ["transfer", "💰 Transfer"], ["kulup", "🏟️ Kulüp & Finans"], ["takimlar", "🔎 Diğer Takımlar"], ["ayarlar", "⚙️ Oyun"]];
function menuCiz() {
  $("#menu").innerHTML = MENU.map(([k, ad]) => {
    const ok = k === "haberler" ? S.haberler.filter(h => !h.ok).length : 0;
    return `<a href="#" data-e="${k}" class="${aktifEkran === k ? "secili" : ""}">${ad}${ok ? ` <span class="sari">(${ok})</span>` : ""}</a>`;
  }).join("");
  $("#menu").querySelectorAll("a").forEach(a => a.onclick = e => { e.preventDefault(); git(a.dataset.e); $("#menu").classList.remove("acik"); });
}
function ustCiz() {
  const t = benimTakim();
  $("#ustTakim").innerHTML = `<span class="renk" style="background:${t.r1};width:8px;height:14px;display:inline-block;vertical-align:middle"></span> ${esc(t.ad)} — ${esc(S.menajer)}`;
  const m = buHaftaMac();
  $("#ustTarih").textContent = S.sezonBitti ? `Sezon ${S.sezonYil}/${S.sezonYil + 1} sona erdi` : `${tarihYaz(haftaTarih(S.hafta, S.sezonYil))} · ${S.hafta + 1}. hafta`;
  $("#devamBtn").textContent = S.kovuldu ? "Yeni Takım" : S.sezonBitti ? "Yeni Sezon ▶" : m && !m.s ? "Maça Çık ▶" : "Devam ▶";
}
function git(e, arg) { aktifEkran = e; secimOyuncu = null; ciz(arg); window.scrollTo(0, 0); }
function ciz(arg) {
  if (!S) return;
  menuCiz(); ustCiz();
  const f = { haberler: ekranHaberler, kadro: ekranKadro, taktik: ekranTaktik, fikstur: ekranFikstur, tablo: ekranTablo, istatistik: ekranIstat, transfer: ekranTransfer, kulup: ekranKulup, takimlar: ekranTakimlar, ayarlar: ekranAyarlar, oyuncu: ekranOyuncu, takim: ekranTakim, macOnu: ekranMacOnu, sonuclar: ekranSonuclar }[aktifEkran];
  $("#ekran").innerHTML = ""; f(arg);
}
function modal(html) { $("#modalIc").innerHTML = html; $("#modal").classList.remove("gizli"); }
function modalKapat() { $("#modal").classList.add("gizli"); }
$("#modal").onclick = e => { if (e.target.id === "modal") modalKapat(); };
function etk(m) { return `<span class="etiket m-${m}">${MEVKI_AD[m]}</span>`; }
function ozRenk(v) { return v <= 6 ? "v1" : v <= 12 ? "v2" : v <= 16 ? "v3" : "v4"; }
function yildiz(g) { const n = g >= 82 ? 5 : g >= 77 ? 4.5 : g >= 73 ? 4 : g >= 70 ? 3.5 : g >= 67 ? 3 : g >= 63 ? 2.5 : g >= 59 ? 2 : g >= 54 ? 1.5 : 1; return "★".repeat(Math.floor(n)) + (n % 1 ? "½" : ""); }
function durum(p) { return p.sakat ? `<span class="kirmizi">Sakat (${p.sakat}h)</span>` : p.ceza ? `<span class="kirmizi">Cezalı</span>` : p.kond < 75 ? `<span class="sari">Yorgun</span>` : ""; }
function moralYazi(m) { return m >= 85 ? '<span class="yesil">Mükemmel</span>' : m >= 65 ? '<span class="yesil">İyi</span>' : m >= 45 ? "Normal" : m >= 25 ? '<span class="sari">Düşük</span>' : '<span class="kirmizi">Çok düşük</span>'; }

function ekranHaberler() {
  const h = S.haberler;
  let html = `<h2>Gelen Kutusu</h2>`;
  if (S.kovuldu) html += `<div class="panel kirmizi">Görevden alındın. Üstteki "Yeni Takım" düğmesiyle başka bir takım seçebilirsin.</div>`;
  html += h.map(x => `<div class="haber ${x.ok ? "" : "okunmadi"}"><div class="tarih">${x.tarih} · ${x.tur}</div><div class="baslik">${esc(x.baslik)}</div><div>${x.metin}</div></div>`).join("") || `<p class="soluk">Mesaj yok.</p>`;
  $("#ekran").innerHTML = html;
  h.forEach(x => x.ok = true); menuCiz();
}
function oyuncuTablo(liste, opt = {}) {
  const sat = liste.map(([p, t]) => `<tr class="tik ${t && t.id === S.takimId && opt.benVurgu ? "ben" : ""}" data-p="${p.id}">
    <td>${etk(p.mevki)}</td><td>${esc(p.ad)}${opt.takim ? `<br><span class="soluk">${esc(t.ad)}</span>` : ""}</td><td class="orta">${p.yas}</td><td class="sari">${yildiz(p.guc)}</td>
    ${opt.transfer ? `<td class="sag">${para(oyuncuDeger(p))}</td>` : `<td class="orta">${p.mac}</td><td class="orta">${p.gol}</td><td class="orta">${p.mac ? (p.puanTop / p.mac).toFixed(1) : "-"}</td><td class="orta">${Math.round(p.kond)}%</td><td>${durum(p)}</td>`}</tr>`).join("");
  const bas = `<tr><th></th><th>Oyuncu</th><th class="orta">Yaş</th><th>Yetenek</th>${opt.transfer ? `<th class="sag">Değer</th>` : `<th class="orta">M</th><th class="orta">G</th><th class="orta">Ort</th><th class="orta">Knd</th><th></th>`}</tr>`;
  return `<table>${bas}${sat}</table>`;
}
function tikBagla() { document.querySelectorAll("tr[data-p]").forEach(r => r.onclick = () => git("oyuncu", +r.dataset.p)); }
const MSIRA = { K: 0, D: 1, OS: 2, F: 3 };
function ekranKadro() {
  const t = benimTakim();
  const l = t.oyuncular.slice().sort((a, b) => MSIRA[a.mevki] - MSIRA[b.mevki] || b.guc - a.guc).map(p => [p, t]);
  $("#ekran").innerHTML = `<h2>${esc(t.ad)} Kadrosu (${t.oyuncular.length})</h2><div class="panel">${oyuncuTablo(l)}</div><p class="soluk">Oyuncuya dokunarak detaylarını görebilirsin.</p>`;
  tikBagla();
}
function ekranOyuncu(id) {
  const [p, t] = oyuncuBul(id);
  if (!p) return git("kadro");
  const benim = t.id === S.takimId;
  const oz = Object.keys(OZ_AD).filter(k => p.mevki === "K" ? true : !["kal", "ref"].includes(k));
  $("#ekran").innerHTML = `<h2>${esc(p.ad)}</h2>
  <div class="panel"><div class="sira"><div class="kutu">${etk(p.mevki)} <b>${p.no}</b> · ${esc(t.ad)}<br><span class="soluk">${p.uyruk} · ${p.yas} yaşında</span></div>
  <div class="kutu">Yetenek: <span class="sari">${yildiz(p.guc)}</span><br>Potansiyel: <span class="sari">${yildiz(p.pot)}</span></div></div>
  <div class="sira"><div class="kutu">Değer: <b>${para(oyuncuDeger(p))}</b><br>Maaş: ${para(p.maas)}/yıl</div><div class="kutu">Sözleşme: Haziran ${p.soz}<br>Moral: ${moralYazi(p.moral)}</div></div>
  <div class="sira"><div class="kutu">Kondisyon<div class="bar"><i style="width:${p.kond}%"></i></div></div><div class="kutu">Durum: ${durum(p) || '<span class="yesil">Hazır</span>'}</div></div></div>
  <div class="panel"><h3>Özellikler</h3><div class="oz">${oz.map(k => `<div><span>${OZ_AD[k]}</span><b class="${ozRenk(p.oz[k])}">${p.oz[k]}</b></div>`).join("")}</div></div>
  <div class="panel"><h3>Bu sezon</h3>Maç: ${p.mac} · Gol: ${p.gol} · Asist: ${p.asist} · Ort. puan: ${p.mac ? (p.puanTop / p.mac).toFixed(2) : "-"} · Sarı: ${p.sari}</div>
  <div class="sira">${benim ? `<button id="bSatilik">${p.satilik ? "Satış listesinden çıkar" : "Satış listesine koy"}</button><button id="bSoz">Sözleşme uzat</button><button class="tehlike" id="bSerbest">Serbest bırak</button>` : `<button class="ana" id="bTeklif">Transfer teklifi yap</button>`}<button id="bGeri">Geri</button></div>`;
  $("#bGeri").onclick = () => history.length && git(benim ? "kadro" : "takim", t.id);
  if (benim) {
    $("#bSatilik").onclick = () => { p.satilik = !p.satilik; kaydet(); ciz(id); };
    $("#bSoz").onclick = () => {
      const yeniMaas = +(Math.max(p.maas, oyuncuDeger(p) * 0.1) * 1.2).toFixed(2);
      modal(`<h3>Sözleşme uzatma</h3><p>${esc(p.ad)} 3 yıllık yeni sözleşme için yıllık <b>${para(yeniMaas)}</b> istiyor.</p><div class="sira"><button class="ana" id="mEvet">Kabul</button><button id="mHayir">Vazgeç</button></div>`);
      $("#mHayir").onclick = modalKapat;
      $("#mEvet").onclick = () => { if (p.moral < 30 && R() < 0.6) { modal(`<p>${esc(p.ad)} morali düşük olduğu için görüşmeyi reddetti.</p><button onclick="modalKapat()">Tamam</button>`); return; } p.maas = yeniMaas; p.soz = S.sezonYil + 4; p.moral = kis(p.moral + 10, 0, 100); kaydet(); modalKapat(); ciz(id); };
    };
    $("#bSerbest").onclick = () => {
      const tazminat = +(p.maas * Math.max(1, p.soz - S.sezonYil) * 0.5).toFixed(2);
      modal(`<h3>Serbest bırak</h3><p>${esc(p.ad)} serbest bırakılırsa ${para(tazminat)} tazminat ödenir. Emin misin?</p><div class="sira"><button class="tehlike" id="mEvet">Serbest bırak</button><button id="mHayir">Vazgeç</button></div>`);
      $("#mHayir").onclick = modalKapat;
      $("#mEvet").onclick = () => { t.oyuncular = t.oyuncular.filter(x => x.id !== p.id); t.bakiye -= tazminat; kadroDuzelt(t); haberEkle("Kulüp", p.ad + " serbest bırakıldı", `${p.ad} ile yollar ayrıldı. Tazminat: ${para(tazminat)}.`); kaydet(); modalKapat(); git("kadro"); };
    };
  } else $("#bTeklif").onclick = () => teklifPenceresi(p, t);
}
function teklifPenceresi(p, t) {
  const ben = benimTakim(), deger = oyuncuDeger(p);
  modal(`<h3>${esc(p.ad)} için teklif</h3><p class="soluk">${esc(t.ad)} · Tahmini değer ${para(deger)} · Bütçen ${para(ben.bakiye)}${transferAcik() ? "" : '<br><span class="kirmizi">Transfer dönemi kapalı!</span>'}</p>
  <p>Bonservis (milyon €): <input id="tMik" type="number" step="0.1" min="0" value="${(deger * 1.2).toFixed(1)}" style="width:110px"></p>
  <p>Yıllık maaş (milyon €): <input id="tMaas" type="number" step="0.05" min="0" value="${(p.maas * 1.25).toFixed(2)}" style="width:110px"></p>
  <div class="sira"><button class="ana" id="tGonder">Teklif gönder</button><button id="tKapat">Kapat</button></div><p id="tSonuc"></p>`);
  $("#tKapat").onclick = modalKapat;
  $("#tGonder").onclick = () => {
    const s = teklifYap(p.id, +$("#tMik").value, +$("#tMaas").value);
    if (s === "TAMAM") { kaydet(); modal(`<h3>Transfer tamam!</h3><p>${esc(p.ad)} artık ${esc(ben.ad)} oyuncusu.</p><button class="ana" onclick="modalKapat();git('kadro')">Kadroya git</button>`); }
    else $("#tSonuc").innerHTML = `<span class="sari">${s}</span>`;
  };
}

function ekranTaktik() {
  const t = benimTakim(); kadroDuzelt(t);
  const d = DIZILIS[t.taktik.diz];
  const hatlar = { K: [], D: [], OS: [], F: [] };
  d.s.forEach((slot, i) => hatlar[slot].push(i));
  const kart = i => { const id = t.taktik.ilk[i]; const p = id && oyuncuBul(id)[0]; return `<div class="oy ${secimOyuncu === "i" + i ? "secim" : ""}" data-s="i${i}"><b>${d.e[i]}</b>${p ? esc(p.ad.split(" ").slice(-1)[0]) : "—"}${p && p.mevki !== d.s[i] ? " ⚠" : ""}</div>`; };
  const yedekler = t.taktik.yedek.map(id => oyuncuBul(id)[0]).filter(Boolean);
  const digerleri = t.oyuncular.filter(p => !t.taktik.ilk.includes(p.id) && !t.taktik.yedek.includes(p.id)).sort((a, b) => MSIRA[a.mevki] - MSIRA[b.mevki] || b.guc - a.guc);
  const satir = (p, key, lbl) => `<tr class="tik ${secimOyuncu === key ? "secim" : ""}" data-s="${key}"><td>${lbl}</td><td>${etk(p.mevki)}</td><td>${esc(p.ad)}</td><td class="sari">${yildiz(p.guc)}</td><td class="orta">${Math.round(p.kond)}%</td><td>${durum(p)}</td></tr>`;
  const sel = (id, obj, val) => `<select id="${id}">${Object.keys(obj).map(k => `<option ${k === val ? "selected" : ""}>${k}</option>`).join("")}</select>`;
  $("#ekran").innerHTML = `<h2>Taktik</h2>
  <div class="panel sira"><label>Diziliş ${sel("tDiz", DIZILIS, t.taktik.diz)}</label><label>Oyun anlayışı ${sel("tMen", MENTALITE, t.taktik.men)}</label><label>Pres ${sel("tPres", PRES, t.taktik.pres)}</label><button id="tOto" class="ana">Otomatik kadro</button></div>
  <p class="soluk">Değiştirmek için önce bir oyuncuya, sonra yer değiştireceği oyuncuya dokun. ⚠ = mevkisi dışında.</p>
  <div class="saha">${["K", "D", "OS", "F"].map(h => `<div class="hat">${hatlar[h].map(kart).join("")}</div>`).join("")}</div>
  <div class="panel"><h3>Yedekler (${yedekler.length}/9)</h3><table>${yedekler.map((p, i) => satir(p, "y" + p.id, "Y" + (i + 1))).join("")}</table>
  <h3>Kadro dışı</h3><table>${digerleri.map(p => satir(p, "d" + p.id, "")).join("")}</table></div>`;
  $("#tDiz").onchange = e => { t.taktik.diz = e.target.value; otoKadro(t); kaydet(); ciz(); };
  $("#tMen").onchange = e => { t.taktik.men = e.target.value; kaydet(); };
  $("#tPres").onchange = e => { t.taktik.pres = e.target.value; kaydet(); };
  $("#tOto").onclick = () => { otoKadro(t); kaydet(); ciz(); };
  document.querySelectorAll("[data-s]").forEach(el => el.onclick = () => {
    const k = el.dataset.s;
    if (!secimOyuncu) { secimOyuncu = k; ciz(); return; }
    if (secimOyuncu === k) { secimOyuncu = null; ciz(); return; }
    takas(t, secimOyuncu, k); secimOyuncu = null; kaydet(); ciz();
  });
}
function takas(t, a, b) {
  const al = k => k[0] === "i" ? t.taktik.ilk[+k.slice(1)] : +k.slice(1);
  const koy = (k, id) => {
    if (k[0] === "i") t.taktik.ilk[+k.slice(1)] = id;
    else if (k[0] === "y") { const i = t.taktik.yedek.indexOf(+k.slice(1)); if (id === null) t.taktik.yedek.splice(i, 1); else t.taktik.yedek[i] = id; }
    else if (id !== null) { // kadro dışı slotuna gelen oyuncu kadro dışına çıkar
      t.taktik.ilk = t.taktik.ilk.map(x => x === id ? null : x); t.taktik.yedek = t.taktik.yedek.filter(x => x !== id);
    }
  };
  const ida = al(a), idb = al(b);
  const [pa] = ida ? oyuncuBul(ida) : [null], [pb] = idb ? oyuncuBul(idb) : [null];
  if ((pa && !oynayabilir(pa) && b[0] !== "d") || (pb && !oynayabilir(pb) && a[0] !== "d")) { modal(`<p>Sakat veya cezalı oyuncu kadroya alınamaz.</p><button onclick="modalKapat()">Tamam</button>`); return; }
  if (a[0] === "d" && b[0] === "d") return;
  if (a[0] === "d" || b[0] === "d") {
    const [dis, ic] = a[0] === "d" ? [a, b] : [b, a];
    const disId = al(dis), icId = al(ic);
    if (ic[0] === "i") t.taktik.ilk[+ic.slice(1)] = disId; else { const i = t.taktik.yedek.indexOf(icId); t.taktik.yedek[i] = disId; }
    return;
  }
  // ikisi de kadroda
  if (a[0] === "i" && b[0] === "i") { const ia = +a.slice(1), ib = +b.slice(1); [t.taktik.ilk[ia], t.taktik.ilk[ib]] = [t.taktik.ilk[ib], t.taktik.ilk[ia]]; return; }
  if (a[0] === "y" && b[0] === "y") return;
  const [ilkK, yK] = a[0] === "i" ? [a, b] : [b, a];
  const i = +ilkK.slice(1), yi = t.taktik.yedek.indexOf(+yK.slice(1));
  const eski = t.taktik.ilk[i]; t.taktik.ilk[i] = t.taktik.yedek[yi];
  if (eski) t.taktik.yedek[yi] = eski; else t.taktik.yedek.splice(yi, 1);
  void koy;
}

function ekranFikstur() {
  const t = benimTakim();
  const sat = S.fikstur.map((h, i) => {
    const m = h.find(x => x.ev === t.id || x.dep === t.id); const ev = m.ev === t.id; const rak = takim(ev ? m.dep : m.ev);
    let sn = "", cls = "";
    if (m.s) { const [a, b] = ev ? m.s : [m.s[1], m.s[0]]; sn = `${m.s[0]} - ${m.s[1]}`; cls = a > b ? "yesil" : a < b ? "kirmizi" : "sari"; }
    return `<tr class="${i === S.hafta ? "ben" : ""} tik" data-h="${i}"><td>${i + 1}</td><td>${haftaTarih(i, S.sezonYil).getDate()} ${AYLAR[haftaTarih(i, S.sezonYil).getMonth()].slice(0, 3)}</td><td>${ev ? "E" : "D"}</td><td>${esc(rak.ad)}</td><td class="orta ${cls}">${sn}</td></tr>`;
  }).join("");
  $("#ekran").innerHTML = `<h2>Fikstür ${S.sezonYil}/${S.sezonYil + 1}</h2><div class="panel"><table><tr><th>H</th><th>Tarih</th><th>E/D</th><th>Rakip</th><th class="orta">Skor</th></tr>${sat}</table></div><p class="soluk">Bir haftaya dokunarak o haftanın tüm sonuçlarını görebilirsin.</p>`;
  document.querySelectorAll("tr[data-h]").forEach(r => r.onclick = () => haftaPenceresi(+r.dataset.h));
}
function haftaPenceresi(h) {
  const l = S.fikstur[h].map(m => `<tr class="${m.ev === S.takimId || m.dep === S.takimId ? "ben" : ""}"><td>${esc(takim(m.ev).ad)}</td><td class="orta"><b>${m.s ? m.s[0] + " - " + m.s[1] : "v"}</b></td><td class="sag">${esc(takim(m.dep).ad)}</td></tr>${m.golcu && (m.golcu.ev.length || m.golcu.dep.length) ? `<tr><td class="soluk" style="font-size:11px">${m.golcu.ev.join(", ")}</td><td></td><td class="soluk sag" style="font-size:11px">${m.golcu.dep.join(", ")}</td></tr>` : ""}`).join("");
  modal(`<h3>${h + 1}. Hafta</h3><table>${l}</table><div class="sira"><button onclick="modalKapat()">Kapat</button></div>`);
}
function tabloHtml(kisa) {
  const tb = tablo(), n = tb.length;
  return `<table><tr><th>#</th><th>Takım</th><th class="orta">O</th>${kisa ? "" : `<th class="orta">G</th><th class="orta">B</th><th class="orta">M</th><th class="orta">AG</th><th class="orta">YG</th>`}<th class="orta">Av</th><th class="orta">P</th>${kisa ? "" : "<th>Form</th>"}</tr>` +
    tb.map((r, i) => { const t = takim(r.id); const renk = i === 0 ? "border-left:3px solid #f2c14e" : i < 3 ? "border-left:3px solid #3d7cc9" : i >= n - 3 ? "border-left:3px solid #e05252" : "";
      return `<tr class="${r.id === S.takimId ? "ben" : ""} tik" data-t="${r.id}"><td style="${renk}">${i + 1}</td><td><span class="renk" style="background:${t.r1};width:6px;height:12px;display:inline-block"></span> ${esc(kisa ? t.kisa : t.ad)}</td><td class="orta">${r.o}</td>${kisa ? "" : `<td class="orta">${r.g}</td><td class="orta">${r.b}</td><td class="orta">${r.m}</td><td class="orta">${r.ag}</td><td class="orta">${r.yg}</td>`}<td class="orta">${r.av > 0 ? "+" : ""}${r.av}</td><td class="orta"><b>${r.p}</b></td>${kisa ? "" : `<td style="font-size:11px">${r.form.map(f => `<span class="${f === "G" ? "yesil" : f === "M" ? "kirmizi" : "sari"}">${f}</span>`).join("")}</td>`}</tr>`; }).join("") + `</table>`;
}
function ekranTablo() {
  const genis = window.innerWidth > 560;
  $("#ekran").innerHTML = `<h2>Trendyol Süper Lig ${S.sezonYil}/${S.sezonYil + 1}</h2><div class="panel">${tabloHtml(!genis)}</div><p class="soluk">Sarı: şampiyon · Mavi: Avrupa · Kırmızı: düşme hattı. Takıma dokun → kadro.</p>`;
  document.querySelectorAll("tr[data-t]").forEach(r => r.onclick = () => git("takim", r.dataset.t));
}
function ekranIstat() {
  const l = tumOyuncular();
  const liste = (sirala, deger, n = 15) => `<table>${l.filter(x => deger(x[0]) > 0).sort(sirala).slice(0, n).map(([p, t], i) => `<tr class="tik ${t.id === S.takimId ? "ben" : ""}" data-p="${p.id}"><td>${i + 1}</td><td>${esc(p.ad)}<br><span class="soluk">${esc(t.ad)}</span></td><td class="sag"><b>${typeof deger(p) === "number" && deger(p) % 1 ? deger(p).toFixed(2) : deger(p)}</b></td></tr>`).join("") || "<tr><td class='soluk'>Henüz veri yok</td></tr>"}</table>`;
  $("#ekran").innerHTML = `<h2>İstatistikler</h2><div class="panel"><h3>Gol Krallığı</h3>${liste((a, b) => b[0].gol - a[0].gol || a[0].mac - b[0].mac, p => p.gol)}</div>
  <div class="panel"><h3>Asist</h3>${liste((a, b) => b[0].asist - a[0].asist, p => p.asist, 10)}</div>
  <div class="panel"><h3>Ortalama Puan (en az ${Math.max(1, Math.floor(S.hafta / 2))} maç)</h3>${liste((a, b) => b[0].puanTop / Math.max(1, b[0].mac) - a[0].puanTop / Math.max(1, a[0].mac), p => p.mac >= Math.max(1, Math.floor(S.hafta / 2)) ? p.puanTop / p.mac : 0, 10)}</div>
  ${S.kupaGecmis.length ? `<div class="panel"><h3>Geçmiş Sezonlar</h3><table><tr><th>Sezon</th><th>Şampiyon</th><th>Sıran</th><th>Gol Kralı</th></tr>${S.kupaGecmis.map(k => `<tr><td>${k.sezon}</td><td>${esc(k.sampiyon)}</td><td>${k.benim}</td><td>${esc(k.golKrali)}</td></tr>`).join("")}</table></div>` : ""}`;
  tikBagla();
}
let aramaDurum = { ad: "", mevki: "", maxDeger: "", minGuc: "" };
function ekranTransfer() {
  const ben = benimTakim();
  const tek = S.teklifler.filter(x => { const [p, t] = oyuncuBul(x.pid); return p && t.id === S.takimId; });
  let html = `<h2>Transfer</h2><div class="panel">Durum: ${transferAcik() ? '<b class="yesil">Transfer dönemi açık</b>' : '<b class="kirmizi">Transfer dönemi kapalı</b> (açık dönemler: 1-2. ve 17-19. haftalar)'}<br>Bütçe: <b>${para(ben.bakiye)}</b> · Kadro: ${ben.oyuncular.length}/34</div>`;
  if (tek.length) html += `<div class="panel"><h3>Gelen Teklifler</h3><table>${tek.map(x => { const [p] = oyuncuBul(x.pid); return `<tr><td>${esc(p.ad)}<br><span class="soluk">${esc(x.kulup)}</span></td><td class="sag">${para(x.miktar)}</td><td class="sag"><button class="kucuk ana" data-k="${x.id}">Kabul</button> <button class="kucuk" data-r="${x.id}">Ret</button></td></tr>`; }).join("")}</table></div>`;
  html += `<div class="panel"><h3>Oyuncu Ara</h3><div class="sira"><input id="aAd" placeholder="İsim" value="${esc(aramaDurum.ad)}" style="flex:2;min-width:120px">
  <select id="aMev"><option value="">Tüm mevkiler</option>${["K", "D", "OS", "F"].map(m => `<option value="${m}" ${aramaDurum.mevki === m ? "selected" : ""}>${MEVKI_AD[m]}</option>`).join("")}</select>
  <input id="aMax" type="number" placeholder="Max değer (M€)" value="${aramaDurum.maxDeger}" style="width:130px"><input id="aMin" type="number" placeholder="Min yetenek (45-90)" value="${aramaDurum.minGuc}" style="width:140px"><button id="aBtn" class="ana">Ara</button></div><div id="aSonuc"></div></div>`;
  $("#ekran").innerHTML = html;
  document.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { teklifYanit(+b.dataset.k, true); kaydet(); ciz(); });
  document.querySelectorAll("[data-r]").forEach(b => b.onclick = () => { teklifYanit(+b.dataset.r, false); kaydet(); ciz(); });
  const ara = () => {
    aramaDurum = { ad: $("#aAd").value.trim(), mevki: $("#aMev").value, maxDeger: $("#aMax").value, minGuc: $("#aMin").value };
    const q = aramaDurum.ad.toLocaleLowerCase("tr");
    const l = tumOyuncular().filter(([p, t]) => t.id !== S.takimId && (!q || p.ad.toLocaleLowerCase("tr").includes(q)) && (!aramaDurum.mevki || p.mevki === aramaDurum.mevki) && (!aramaDurum.maxDeger || oyuncuDeger(p) <= +aramaDurum.maxDeger) && (!aramaDurum.minGuc || p.guc >= +aramaDurum.minGuc))
      .sort((a, b) => b[0].guc - a[0].guc).slice(0, 60);
    $("#aSonuc").innerHTML = l.length ? oyuncuTablo(l, { takim: true, transfer: true }) : `<p class="soluk">Sonuç yok.</p>`;
    tikBagla();
  };
  $("#aBtn").onclick = ara; ara();
}
function ekranKulup() {
  const t = benimTakim(), sira = tablo().findIndex(x => x.id === t.id) + 1;
  const maas = t.oyuncular.reduce((x, p) => x + p.maas, 0);
  $("#ekran").innerHTML = `<h2>${esc(t.ad)}</h2><div class="panel">Şehir: ${esc(t.sehir)}<br>Stadyum: ${esc(t.stad)}<br>Teknik direktör: ${esc(S.menajer)} <span class="soluk">(gerçekte: ${esc(t.td)})</span></div>
  <div class="panel"><h3>Yönetim</h3>Sezon hedefi: <b>${hedefYazi(t.hedef)}</b><br>Şu anki sıra: <b>${sira}.</b><br>Yönetim güveni:<div class="bar"><i style="width:${S.guven}%;background:${S.guven > 50 ? "#4caf50" : S.guven > 25 ? "#f2c14e" : "#e05252"}"></i></div></div>
  <div class="panel"><h3>Finans</h3>Transfer bütçesi: <b>${para(t.bakiye)}</b><br>Yıllık maaş yükü: ${para(maas)}<br>Kadro değeri: ${para(t.oyuncular.reduce((x, p) => x + oyuncuDeger(p), 0))}</div>`;
}
function ekranTakimlar() {
  $("#ekran").innerHTML = `<h2>Süper Lig Takımları</h2><div class="takimSec">${S.takimlar.map(t => `<button data-t="${t.id}"><span class="renk" style="background:linear-gradient(${t.r1} 50%,${t.r2} 50%)"></span>${esc(t.ad)}</button>`).join("")}</div>`;
  document.querySelectorAll("[data-t]").forEach(b => b.onclick = () => git("takim", b.dataset.t));
}
function ekranTakim(id) {
  const t = takim(id) || benimTakim();
  const l = t.oyuncular.slice().sort((a, b) => MSIRA[a.mevki] - MSIRA[b.mevki] || b.guc - a.guc).map(p => [p, t]);
  $("#ekran").innerHTML = `<h2>${esc(t.ad)}</h2><div class="panel soluk">${esc(t.sehir)} · ${esc(t.stad)} · TD: ${t.id === S.takimId ? esc(S.menajer) : esc(t.td)} · Diziliş: ${t.taktik.diz}</div><div class="panel">${oyuncuTablo(l, { transfer: true })}</div>`;
  tikBagla();
}
function ekranAyarlar() {
  $("#ekran").innerHTML = `<h2>Oyun</h2><div class="panel">Kayıt otomatik yapılır.<div class="sira"><button id="oKaydet">Şimdi kaydet</button><button class="tehlike" id="oYeni">Yeni oyun</button></div></div>
  <div class="panel"><h3>Maç hızı</h3><select id="oHiz">${[["Yavaş", 600], ["Normal", 300], ["Hızlı", 120], ["Çok hızlı", 40]].map(([a, v]) => `<option value="${v}" ${S.hiz == v ? "selected" : ""}>${a}</option>`).join("")}</select></div>
  <div class="panel soluk">Menajer 03/04 · Championship Manager 03/04 oyunundan esinlenmiş bağımsız bir hayran oyunudur; hiçbir şirketle bağlantısı yoktur. Kadrolar Aralık 2026 itibarıyla Wikipedia kadro sayfalarından derlenmiştir; oyuncu güçleri ve özellikleri tahminidir.</div>`;
  $("#oKaydet").onclick = () => { kaydet(); modal(`<p>Kaydedildi.</p><button onclick="modalKapat()">Tamam</button>`); };
  $("#oYeni").onclick = () => { modal(`<p>Mevcut kariyer silinecek. Emin misin?</p><div class="sira"><button class="tehlike" id="mEvet">Sil ve yeni oyun</button><button onclick="modalKapat()">Vazgeç</button></div>`); $("#mEvet").onclick = () => { localStorage.removeItem(KAYIT); location.reload(); }; };
  $("#oHiz").onchange = e => { S.hiz = +e.target.value; kaydet(); };
}

// ---------- maç günü ----------
function devam() {
  if (!S) return;
  modalKapat();
  if (S.kovuldu) return takimSecEkrani(true);
  if (S.sezonBitti) { yeniSezon(); return git("haberler"); }
  const m = buHaftaMac();
  if (m && !m.s) return git("macOnu");
  haftaSonu(); git("haberler");
}
function ekranMacOnu() {
  const m = buHaftaMac(), ev = takim(m.ev), dep = takim(m.dep), ben = benimTakim();
  kadroDuzelt(ben);
  const rak = m.ev === ben.id ? dep : ev;
  const eksik = ben.oyuncular.filter(p => !oynayabilir(p));
  $("#ekran").innerHTML = `<h2>Maç Günü · ${S.hafta + 1}. Hafta</h2>
  <div class="skorSatir"><div class="tk">${esc(ev.ad)}</div><div class="soluk">v</div><div class="tk sag">${esc(dep.ad)}</div></div>
  <div class="panel"><div>Stadyum: ${esc(ev.stad)}</div><div>Rakip: ${esc(rak.ad)} · ${tablo().findIndex(x => x.id === rak.id) + 1}. sırada · Form: ${rak.puan.form.join(" ") || "-"} · Diziliş: ${rak.taktik.diz}</div>
  <div>Senin dizilişin: <b>${ben.taktik.diz}</b> · ${ben.taktik.men} · Pres: ${ben.taktik.pres}</div>
  ${eksik.length ? `<div class="kirmizi">Eksikler: ${eksik.map(p => esc(p.ad) + (p.sakat ? " (sakat)" : " (cezalı)")).join(", ")}</div>` : ""}</div>
  <div class="panel"><h3>İlk 11</h3>${ben.taktik.ilk.map((id, i) => { const p = id && oyuncuBul(id)[0]; return `${DIZILIS[ben.taktik.diz].e[i]}: ${p ? esc(p.ad) + ` <span class="soluk">(${Math.round(p.kond)}%)</span>` : "<span class='kirmizi'>BOŞ</span>"}`; }).join("<br>")}</div>
  <div class="sira"><button class="ana" id="mBasla">Maçı başlat</button><button id="mTaktik">Taktiği düzenle</button><button id="mHizli">Sadece sonucu göster</button></div>`;
  $("#mTaktik").onclick = () => git("taktik");
  $("#mBasla").onclick = () => canliMac(false);
  $("#mHizli").onclick = () => canliMac(true);
}
let canli = null;
function canliMac(hizli) {
  const m = buHaftaMac(), ev = takim(m.ev), dep = takim(m.dep), ben = benimTakim();
  S.cezalilar = tumOyuncular().filter(x => x[0].ceza > 0).map(x => x[0].id);
  otoKadroAI(ev); otoKadroAI(dep);
  const M = macHazirla(ev, dep);
  const benTaraf = m.ev === ben.id ? M.ev : M.dep, rakTaraf = benTaraf === M.ev ? M.dep : M.ev;
  const uzatma1 = ri(1, 3), uzatma2 = ri(2, 6);
  canli = { M, m, benTaraf, rakTaraf, dur: false, devre: 1, son: 45 + uzatma1, uzatma2, timer: null };
  $("#ekran").innerHTML = `<div class="skorSatir"><div class="tk">${esc(ev.ad)}</div><div class="skor" id="skor">0 - 0</div><div class="tk sag">${esc(dep.ad)}</div></div>
  <div class="dk" id="dk">0'</div><div class="sira" style="justify-content:center"><button id="cDur">Durdur</button><button id="cDeg">Değişiklik</button><button id="cTak">Taktik</button><button id="cHiz">Hız: ${hizYazi()}</button></div>
  <div id="istat" class="soluk orta" style="font-size:12px"></div><div id="yorum"></div>`;
  yaz({ c: "", y: `Hakem düdüğünü çaldı, ${ev.ad} - ${dep.ad} maçı başladı! (${ev.stad})` });
  $("#cDur").onclick = () => { canli.dur = !canli.dur; $("#cDur").textContent = canli.dur ? "Devam" : "Durdur"; if (!canli.dur) tik(); };
  $("#cDeg").onclick = () => { canli.dur = true; $("#cDur").textContent = "Devam"; degisiklikPenceresi(); };
  $("#cTak").onclick = () => { canli.dur = true; $("#cDur").textContent = "Devam"; macTaktikPenceresi(); };
  $("#cHiz").onclick = () => { const l = [600, 300, 120, 40]; S.hiz = l[(l.indexOf(S.hiz || 300) + 1) % l.length]; $("#cHiz").textContent = "Hız: " + hizYazi(); };
  if (hizli) { while (!canli.M.bitti) adim(true); return; }
  tik();
}
function hizYazi() { return { 600: "Yavaş", 300: "Normal", 120: "Hızlı", 40: "Çok hızlı" }[S.hiz || 300] || "Normal"; }
function tik() { clearTimeout(canli.timer); if (canli.dur || canli.M.bitti) return; adim(false); if (!canli.M.bitti && !canli.dur) canli.timer = setTimeout(tik, S.hiz || 300); }
function yaz(o) { const y = $("#yorum"); if (!y) return; const p = document.createElement("p"); p.className = o.c || ""; p.textContent = (canli && canli.M.dk ? canli.M.dk + "' " : "") + o.y; y.prepend(p); }
function adim(sessiz) {
  const c = canli, M = c.M;
  const olay = dakikaOyna(M).concat(aiDegisiklik(M, c.rakTaraf));
  if (!sessiz) olay.forEach(yaz);
  // benim oyuncum sakatlandıysa durdur
  if (!sessiz && olay.some(o => o.sakat && o.taraf === (c.benTaraf === M.ev ? "ev" : "dep"))) { c.dur = true; $("#cDur").textContent = "Devam"; setTimeout(degisiklikPenceresi, 50); }
  if (sessiz) aiDegisiklikBen(M, c.benTaraf);
  if (!sessiz) { $("#skor").textContent = `${M.ev.gol} - ${M.dep.gol}`; $("#dk").textContent = (M.dk > (c.devre === 1 ? 45 : 90) ? (c.devre === 1 ? 45 : 90) + "+" + (M.dk - (c.devre === 1 ? 45 : 90)) : M.dk) + "'";
    const top = Math.round(M.topSahip[0] / (M.topSahip[0] + M.topSahip[1]) * 100);
    $("#istat").textContent = `Topa sahip olma %${top} - %${100 - top} · Şut ${M.ev.sut} (${M.ev.isabet}) - ${M.dep.sut} (${M.dep.isabet})`; }
  if (M.dk >= c.son) {
    if (c.devre === 1) {
      c.devre = 2; M.dk = 45; c.son = 90 + c.uzatma2;
      if (!sessiz) { yaz({ c: "kart", y: `İlk yarı sona erdi: ${M.ev.t.ad} ${M.ev.gol} - ${M.dep.gol} ${M.dep.t.ad}` }); c.dur = true; $("#cDur").textContent = "2. Yarı ▶"; devreArasi(); }
    } else {
      macBitir(M);
      c.m.s = [M.ev.gol, M.dep.gol]; c.m.golcu = macGolcu(M);
      if (!sessiz) yaz({ c: "gol", y: `MAÇ SONU: ${M.ev.t.ad} ${M.ev.gol} - ${M.dep.gol} ${M.dep.t.ad}` });
      digerMaclar(c.m);
      (S.cezalilar || []).forEach(id => { const [p] = oyuncuBul(id); if (p && p.ceza > 0) p.ceza--; }); S.cezalilar = [];
      const ben = c.benTaraf, rak = c.rakTaraf;
      haberEkle("Maç", `${M.ev.t.ad} ${M.ev.gol}-${M.dep.gol} ${M.dep.t.ad}`, macRapor(M, ben, rak));
      kaydet();
      if (sessiz) git("sonuclar", true);
      else { const b = document.createElement("div"); b.className = "sira"; b.innerHTML = `<button class="ana" id="cSon">Maç raporu ve sonuçlar ▶</button>`; $("#ekran").insertBefore(b, $("#istat")); $("#cSon").onclick = () => git("sonuclar", true); ["#cDur", "#cDeg", "#cTak", "#cHiz"].forEach(s => $(s).disabled = true); }
    }
  }
}
function aiDegisiklikBen(M, taraf) { aiDegisiklik(M, taraf); }
function macRapor(M, ben, rak) {
  const g = ben.gol, y = rak.gol, s = g > y ? "galibiyet" : g === y ? "beraberlik" : "mağlubiyet";
  const en = Object.entries(ben.puan).sort((a, b) => b[1] - a[1])[0];
  const enP = en && oyuncuBul(+en[0])[0];
  const golY = t => t.golcu.map(x => `${esc(x.ad)} ${x.dk}'`).join(", ") || "-";
  return `${s[0].toUpperCase() + s.slice(1)}. Goller — ${esc(M.ev.t.kisa)}: ${golY(M.ev)} · ${esc(M.dep.t.kisa)}: ${golY(M.dep)}.${enP ? ` Maçın adamı (takımın): <b>${esc(enP.ad)}</b> (${en[1].toFixed(1)}).` : ""}`;
}
function devreArasi() {
  modal(`<h3>Devre arası</h3><p>${esc(canli.M.ev.t.ad)} ${canli.M.ev.gol} - ${canli.M.dep.gol} ${esc(canli.M.dep.t.ad)}</p><p>Oyunculara ne söylemek istersin?</p>
  <div class="sira"><button data-v="5">Harika gidiyorsunuz!</button><button data-v="2">Böyle devam</button><button data-v="-2">Daha fazlasını bekliyorum!</button><button data-v="0">Bir şey söyleme</button></div>
  <div class="sira"><button id="dDeg">Değişiklik</button><button id="dTak">Taktik</button><button class="ana" id="dDev">2. yarıyı başlat</button></div>`);
  document.querySelectorAll("#modalIc [data-v]").forEach(b => b.onclick = () => {
    const v = +b.dataset.v, fark = canli.benTaraf.gol - canli.rakTaraf.gol;
    const etki = v === 5 ? (fark >= 0 ? 4 : -3) : v === -2 ? (fark <= 0 ? 4 : -4) : v;
    canli.benTaraf.saha.forEach(p => { if (p) p.moral = kis(p.moral + etki, 5, 100); });
    yaz({ c: "", y: `Devre arası konuşması: "${b.textContent}" ${etki > 0 ? "(oyuncular motive oldu)" : etki < 0 ? "(oyuncular pek hoşlanmadı)" : ""}` });
    document.querySelectorAll("#modalIc [data-v]").forEach(x => x.disabled = true);
  });
  $("#dDeg").onclick = degisiklikPenceresi; $("#dTak").onclick = macTaktikPenceresi;
  $("#dDev").onclick = () => { modalKapat(); canli.dur = false; $("#cDur").textContent = "Durdur"; yaz({ c: "", y: "İkinci yarı başladı." }); tik(); };
}
function degisiklikPenceresi() {
  const T = canli.benTaraf, d = DIZILIS[T.t.taktik.diz];
  let cikan = null;
  const ciz2 = () => {
    modal(`<h3>Oyuncu değişikliği (${T.degis}/5)</h3>${T.degis >= 5 ? '<p class="kirmizi">Değişiklik hakkın doldu.</p>' : ""}
    <p class="soluk">${cikan ? "Şimdi girecek oyuncuyu seç." : "Önce çıkacak oyuncuyu seç."}</p>
    <table>${T.saha.map((p, i) => p ? `<tr class="tik ${cikan === p.id ? "secim" : ""}" data-c="${p.id}"><td>${d.e[i]}</td><td>${esc(p.ad)}${p.sakatYeni ? ' <span class="kirmizi">✚ sakat</span>' : ""}</td><td class="orta">${Math.round(p.kond)}%</td><td class="orta">${(T.puan[p.id] || 6).toFixed(1)}</td></tr>` : `<tr><td>${d.e[i]}</td><td class="kirmizi">—</td><td></td><td></td></tr>`).join("")}</table>
    <h3>Yedekler</h3><table>${T.yedek.map(id => oyuncuBul(id)[0]).filter(Boolean).map(p => `<tr class="tik" data-g="${p.id}"><td>${etk(p.mevki)}</td><td>${esc(p.ad)}</td><td class="sari">${yildiz(p.guc)}</td></tr>`).join("")}</table>
    <div class="sira"><button class="ana" id="dKapat">Tamam</button></div>`);
    document.querySelectorAll("#modalIc [data-c]").forEach(r => r.onclick = () => { cikan = +r.dataset.c; ciz2(); });
    document.querySelectorAll("#modalIc [data-g]").forEach(r => r.onclick = () => {
      if (!cikan) return; const [c] = oyuncuBul(cikan), [g] = oyuncuBul(+r.dataset.g);
      if (degistir(T, cikan, +r.dataset.g)) yaz({ c: "", y: `Oyuncu değişikliği (${T.t.kisa}): ${c.ad} çıktı, ${g.ad} girdi.` });
      cikan = null; ciz2();
    });
    $("#dKapat").onclick = () => { if (canli.devre === 2 && canli.M.dk === 45) devreArasi(); else modalKapat(); };
  };
  ciz2();
}
function macTaktikPenceresi() {
  const t = canli.benTaraf.t;
  const sel = (id, obj, val) => `<select id="${id}">${Object.keys(obj).map(k => `<option ${k === val ? "selected" : ""}>${k}</option>`).join("")}</select>`;
  modal(`<h3>Maç içi taktik</h3><p>Oyun anlayışı ${sel("mMen", MENTALITE, t.taktik.men)}</p><p>Pres ${sel("mPres", PRES, t.taktik.pres)}</p><div class="sira"><button class="ana" id="mTamam">Tamam</button></div>`);
  $("#mTamam").onclick = () => { t.taktik.men = $("#mMen").value; t.taktik.pres = $("#mPres").value; yaz({ c: "", y: `Taktik değişikliği: ${t.taktik.men}, pres ${t.taktik.pres}.` }); if (canli.devre === 2 && canli.M.dk === 45) devreArasi(); else modalKapat(); };
}
function ekranSonuclar() {
  const h = S.hafta, mac = buHaftaMac();
  const M = canli && canli.M;
  let html = `<h2>${h + 1}. Hafta Sonuçları</h2>`;
  if (M) {
    const sat = T => Object.entries(T.puan).map(([id, pu]) => [oyuncuBul(+id)[0], pu]).filter(x => x[0]).sort((a, b) => b[1] - a[1]).map(([p, pu]) => `<tr><td>${esc(p.ad)}</td><td class="sag ${pu >= 7.5 ? "yesil" : pu < 6 ? "kirmizi" : ""}">${pu.toFixed(1)}</td></tr>`).join("");
    html += `<div class="panel"><div class="skorSatir"><div class="tk">${esc(M.ev.t.ad)}</div><div class="skor">${M.ev.gol} - ${M.dep.gol}</div><div class="tk sag">${esc(M.dep.t.ad)}</div></div>
    <p class="soluk orta">Şut: ${M.ev.sut} - ${M.dep.sut} · İsabet: ${M.ev.isabet} - ${M.dep.isabet} · Topla oynama: %${Math.round(M.topSahip[0] / (M.topSahip[0] + M.topSahip[1]) * 100)}</p>
    <h3>Oyuncu puanları (${esc(canli.benTaraf.t.ad)})</h3><table>${sat(canli.benTaraf)}</table></div>`;
  }
  html += `<div class="panel"><h3>Diğer maçlar</h3><table>${S.fikstur[h].map(m => `<tr class="${m === mac ? "ben" : ""}"><td>${esc(takim(m.ev).ad)}</td><td class="orta"><b>${m.s ? m.s[0] + " - " + m.s[1] : "-"}</b></td><td class="sag">${esc(takim(m.dep).ad)}</td></tr>`).join("")}</table></div>
  <div class="panel"><h3>Puan durumu</h3>${tabloHtml(true)}</div><div class="sira"><button class="ana" id="sDevam">Devam ▶</button></div>`;
  $("#ekran").innerHTML = html;
  $("#sDevam").onclick = devam;
}

// ---------- başlangıç ----------
function takimSecEkrani(kovuldu) {
  $("#ust").style.display = "none"; $("#menu").style.display = "none";
  const v = window.LIG_VERI;
  const liste = (kovuldu ? S.takimlar.filter(t => t.id !== S.takimId) : v.takimlar);
  $("#ekran").innerHTML = `<div class="giris"><div class="logo">MENAJER 03/04</div><div class="alt">Trendyol Süper Lig ${v.sezon} · güncel kadrolar</div>
  ${kovuldu ? "" : `<div class="panel"><input id="gAd" placeholder="Menajer adın" style="width:100%" maxlength="30"></div>`}
  <h3>${kovuldu ? "Yeni takımını seç" : "Takımını seç"}</h3><div class="takimSec">${liste.map(t => `<button data-t="${t.id}"><span class="renk" style="background:linear-gradient(${t.r1} 50%,${t.r2} 50%)"></span>${esc(t.ad)}</button>`).join("")}</div></div>`;
  document.querySelectorAll("[data-t]").forEach(b => b.onclick = () => {
    if (kovuldu) {
      S.takimId = b.dataset.t; S.kovuldu = false; S.guven = 50; const t = benimTakim();
      const sira = siraliGuc().indexOf(t.id) + 1; t.hedef = sira <= 2 ? 1 : sira <= 4 ? 3 : sira <= 8 ? 7 : sira <= 12 ? 11 : 15;
      haberEkle("Yönetim", "Yeni görev: " + t.ad, `${S.menajer}, ${t.ad}'ın yeni teknik direktörü oldu. Hedef: ${hedefYazi(t.hedef)}.`); kaydet();
    } else {
      const ad = ($("#gAd").value || "").trim() || "Hoca";
      yeniOyun(ad, b.dataset.t);
    }
    $("#ust").style.display = ""; $("#menu").style.display = ""; git("haberler");
  });
}
$("#devamBtn").onclick = devam;
$("#menuBtn").onclick = () => $("#menu").classList.toggle("acik");
if (yukle() && S && S.surum === 1) git("haberler"); else takimSecEkrani(false);

// Android geri tuşu: true dönerse uygulama içinde işlendi
window.geriTus = function () {
  if (!$("#modal").classList.contains("gizli")) { if (!(canli && !canli.M.bitti && canli.dur && canli.devre === 2 && canli.M.dk === 45)) modalKapat(); return true; }
  if ($("#menu").classList.contains("acik")) { $("#menu").classList.remove("acik"); return true; }
  if (canli && !canli.M.bitti && aktifEkran === "macOnu" && $("#skor")) return true;
  if (S && aktifEkran !== "haberler") { git("haberler"); return true; }
  return false;
};
