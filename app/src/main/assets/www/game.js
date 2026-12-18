/* Menajer 03/04 — CM 03/04'ten esinlenen futbol menajerliği.
   7 lig, güncel kadrolar, 2D maç motoru, serbest yerleşimli taktik ekranı. */
"use strict";

// ================= yardımcılar =================
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const R = Math.random;
const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
const sec = a => a[Math.floor(R() * a.length)];
const kis = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const para = m => m >= 1 ? "€" + (m >= 10 ? m.toFixed(0) : m.toFixed(1)) + "M" : "€" + Math.max(1, Math.round(m * 1000)) + "K";
function agirlik(l, w) { let t = 0; const ws = l.map(x => { const v = Math.max(0, w(x)); t += v; return v; }); let r = R() * t; for (let i = 0; i < l.length; i++) { r -= ws[i]; if (r <= 0) return l[i]; } return l[l.length - 1]; }
function soyad(ad) { const p = ad.split(" "); return p.length > 1 ? p.slice(1).join(" ") : ad; }
function lum(hex) { const n = parseInt((hex || "#000").slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000; }
function renkFark(a, b) { const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16); return Math.abs((x >> 16) - (y >> 16)) + Math.abs(((x >> 8) & 255) - ((y >> 8) & 255)) + Math.abs((x & 255) - (y & 255)); }

const KAYIT = "menajer0304_kariyer_v2";
const SURUM = 2;
const ROL_AD = { GK: "KL", CB: "STP", LB: "SLB", RB: "SĞB", LWB: "SL KB", RWB: "SĞ KB", CDM: "DOS", CM: "MO", LM: "SLO", RM: "SĞO", CAM: "OOS", LW: "SLK", RW: "SĞK", ST: "SNT" };
const ROL_GRUP = { GK: "K", CB: "D", LB: "D", RB: "D", LWB: "D", RWB: "D", CDM: "OS", CM: "OS", LM: "OS", RM: "OS", CAM: "OS", LW: "F", RW: "F", ST: "F" };
const KOMSU = { LB: ["LWB", "CB", "LM"], RB: ["RWB", "CB", "RM"], LWB: ["LB", "LM"], RWB: ["RB", "RM"], CB: ["CDM", "LB", "RB"], CDM: ["CM", "CB"], CM: ["CDM", "CAM"], LM: ["LW", "LWB", "CM"], RM: ["RW", "RWB", "CM"], CAM: ["CM", "ST", "LW", "RW"], LW: ["LM", "ST", "CAM"], RW: ["RM", "ST", "CAM"], ST: ["CAM", "LW", "RW"] };
const GRUP_AD = { K: "Kaleci", D: "Defans", OS: "Orta saha", F: "Forvet" };
const MSIRA = { K: 0, D: 1, OS: 2, F: 3 };
const OZ = {
  teknik: [["bit", "Bitiricilik"], ["uzk", "Uzaktan Şut"], ["kaf", "Kafa"], ["pas", "Pas"], ["ort", "Orta"], ["drp", "Dripling"], ["tek", "Top Kontrolü"], ["frk", "Serbest Vuruş"], ["pen", "Penaltı"], ["kap", "Top Kapma"], ["mrk", "Markaj"]],
  zihinsel: [["viz", "Vizyon"], ["kon", "Pozisyon Alma"], ["ons", "Önsezi"], ["sgk", "Soğukkanlılık"], ["agr", "Agresiflik"]],
  fiziksel: [["hiz", "Hız"], ["cev", "Çeviklik"], ["day", "Dayanıklılık"], ["kuv", "Güç"], ["zip", "Zıplama"]],
  kaleci: [["ref", "Refleks"], ["ell", "Elle Kontrol"], ["bir", "Bire Bir"], ["kkon", "Yer Tutma"], ["deg", "Degaj"]],
};
const PRESET = {
  "4-4-2": [[.5, .04], [.12, .2], [.37, .17], [.63, .17], [.88, .2], [.12, .5], [.38, .48], [.62, .48], [.88, .5], [.38, .82], [.62, .82]],
  "4-3-3": [[.5, .04], [.12, .2], [.37, .17], [.63, .17], [.88, .2], [.3, .5], [.5, .38], [.7, .5], [.12, .8], [.5, .85], [.88, .8]],
  "4-2-3-1": [[.5, .04], [.12, .2], [.37, .17], [.63, .17], [.88, .2], [.38, .38], [.62, .38], [.14, .68], [.5, .66], [.86, .68], [.5, .86]],
  "4-5-1": [[.5, .04], [.12, .2], [.37, .17], [.63, .17], [.88, .2], [.1, .52], [.32, .5], [.5, .4], [.68, .5], [.9, .52], [.5, .84]],
  "4-1-2-1-2": [[.5, .04], [.12, .2], [.37, .17], [.63, .17], [.88, .2], [.5, .38], [.3, .52], [.7, .52], [.5, .66], [.38, .84], [.62, .84]],
  "3-5-2": [[.5, .04], [.25, .18], [.5, .15], [.75, .18], [.08, .4], [.32, .5], [.5, .4], [.68, .5], [.92, .4], [.38, .82], [.62, .82]],
  "3-4-3": [[.5, .04], [.25, .18], [.5, .15], [.75, .18], [.1, .5], [.38, .48], [.62, .48], [.9, .5], [.15, .8], [.5, .85], [.85, .8]],
  "5-3-2": [[.5, .04], [.08, .32], [.3, .17], [.5, .15], [.7, .17], [.92, .32], [.3, .5], [.5, .48], [.7, .5], [.38, .82], [.62, .82]],
};
const MENTALITE = { "Çok Savunma": [0.88, 1.1], "Savunma": [0.94, 1.05], "Dengeli": [1, 1], "Hücum": [1.06, 0.95], "Çok Hücum": [1.11, 0.89] };
const PRES = { "Düşük": [0.97, 0.8], "Normal": [1, 1], "Yüksek": [1.04, 1.3] };
const TEMPO = { "Yavaş": [0.92, 1.03], "Normal": [1, 1], "Hızlı": [1.08, 0.97] };
const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const GUNLER = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const ISIM = ["Emir", "Yusuf", "Mert", "Kerem", "Arda", "Efe", "Berat", "Ömer", "Eren", "Can", "Burak", "Alp", "Baran", "Deniz", "Kaan", "Onur", "Umut", "Batuhan", "Furkan", "Enes", "Hakan", "Oğuz", "Talha", "Yiğit", "Doruk", "Ege", "Mirza", "Poyraz", "Atakan", "Semih"];
const SOYAD = ["Yılmaz", "Kaya", "Demir", "Şahin", "Çelik", "Yıldız", "Aydın", "Öztürk", "Arslan", "Doğan", "Kılıç", "Aslan", "Çetin", "Kara", "Koç", "Kurt", "Özdemir", "Polat", "Erdoğan", "Güneş", "Aksoy", "Bulut", "Tekin", "Karaca", "Uçar", "Akın", "Bozkurt", "Tunç", "Sarı", "Toprak"];
const YABANCI_IS = { ENG: [["Jack", "Harry", "Oliver", "George", "Alfie", "Leo"], ["Smith", "Jones", "Taylor", "Brown", "Walker", "Wright"]], ESP: [["Pablo", "Hugo", "Álvaro", "Mario", "Iker", "Unai"], ["García", "López", "Martínez", "Sánchez", "Pérez", "Gómez"]], ITA: [["Luca", "Marco", "Matteo", "Andrea", "Davide", "Simone"], ["Rossi", "Russo", "Ferrari", "Esposito", "Bianchi", "Romano"]], GER: [["Lukas", "Leon", "Finn", "Jonas", "Paul", "Felix"], ["Müller", "Schmidt", "Schneider", "Fischer", "Weber", "Wagner"]], FRA: [["Lucas", "Hugo", "Nathan", "Théo", "Enzo", "Mathis"], ["Martin", "Bernard", "Dubois", "Moreau", "Laurent", "Simon"]] };
const LIG_UYRUK = { TR1: "TUR", TR2: "TUR", ENG: "ENG", ESP: "ESP", ITA: "ITA", GER: "GER", FRA: "FRA" };

let S = null;          // kayıtlı oyun durumu
let OY = new Map();    // oyuncu id -> {p, t}
let aktif = { ekran: "haberler", arg: null };
let gecmisEkran = [];

// ================= tarih =================
function haftaTarih(h) { const bas = new Date(S.sezonYil, 7, 8); let g = h * 7; if (h >= 18) g += 28; return new Date(bas.getTime() + g * 864e5); }
function tarihYaz(d) { return GUNLER[d.getDay()] + ", " + d.getDate() + " " + AYLAR[d.getMonth()] + " " + d.getFullYear(); }
function transferAcik() { return S.sezonBitti || S.hafta <= 3 || (S.hafta >= 18 && S.hafta <= 21); }
const SEZON_HAFTA = 38;

// ================= veri erişimi =================
function indeksle() { OY = new Map(); S.takimlar.forEach(t => t.oyuncular.forEach(p => OY.set(p.id, { p, t }))); }
function oy(id) { const x = OY.get(id); return x ? x.p : null; }
function oyTakim(id) { const x = OY.get(id); return x ? x.t : null; }
function takim(id) { return S.takimlarMap[id]; }
function benim() { return takim(S.takimId); }
function lig(id) { return S.ligler.find(l => l.id === id); }
function ligTakimlari(lid) { return S.takimlar.filter(t => t.lig === lid); }
function grup(p) { return ROL_GRUP[p.poz[0]] || "OS"; }
function pozYazi(p) { return p.poz.map(r => ROL_AD[r] || r).join(", "); }
function takimGucu(t) { const l = t.oyuncular.map(p => p.guc).sort((a, b) => b - a).slice(0, 14); return l.reduce((a, b) => a + b, 0) / Math.max(1, l.length); }
function yildiz(g) { const n = g >= 86 ? 5 : g >= 82 ? 4.5 : g >= 78 ? 4 : g >= 74 ? 3.5 : g >= 70 ? 3 : g >= 66 ? 2.5 : g >= 62 ? 2 : g >= 57 ? 1.5 : g >= 52 ? 1 : 0.5; return "★".repeat(Math.floor(n)) + (n % 1 ? "½" : ""); }

// ================= rol / mevki =================
function rolBul(pz, i) {
  if (i === 0) return "GK";
  const x = pz[0], y = pz[1];
  if (y < 0.3) return x < 0.22 ? "LB" : x > 0.78 ? "RB" : "CB";
  if (y < 0.42) return x < 0.2 ? "LWB" : x > 0.8 ? "RWB" : "CDM";
  if (y < 0.62) return x < 0.22 ? "LM" : x > 0.78 ? "RM" : "CM";
  if (y < 0.76) return x < 0.25 ? "LW" : x > 0.75 ? "RW" : "CAM";
  return x < 0.25 ? "LW" : x > 0.75 ? "RW" : "ST";
}
function uyum(p, rol) {
  if (p.poz.includes(rol)) return 1;
  if (p.poz.some(r => (KOMSU[r] || []).includes(rol))) return 0.93;
  const a = grup(p), b = ROL_GRUP[rol];
  if (a === b) return 0.86;
  if (a === "K" || b === "K") return 0.3;
  const k = { "D-OS": 0.8, "OS-D": 0.78, "OS-F": 0.86, "F-OS": 0.84, "D-F": 0.66, "F-D": 0.62 };
  return k[a + "-" + b] || 0.7;
}
function etkin(p, rol) { return p.guc * uyum(p, rol) * (0.72 + 0.28 * p.kond / 100) * (0.95 + p.moral / 1000); }

// ================= kurulum =================
function yeniOyuncuAlan(p) { Object.assign(p, { kond: 100, moral: 70, form: 6.5, sakat: 0, ceza: 0, sari: 0, gol: 0, asist: 0, mac: 0, puanTop: 0, mom: 0, satilik: false }); }
function tabloSifir() { return { o: 0, g: 0, b: 0, m: 0, ag: 0, yg: 0, p: 0, form: [] }; }
function butceHesap(t) { return +(2 * Math.pow(1.22, takimGucu(t) - 65)).toFixed(1); }
function yeniOyun(menajer, takimId) {
  const v = JSON.parse(JSON.stringify(window.LIG_VERI));
  S = { surum: SURUM, menajer, takimId, sezonYil: 2026, hafta: 0, sezonBitti: false, haberler: [], teklifler: [], takip: [], sonId: 0, guven: 60, gecmis: [], hiz: 1, mod: "onemli", kupalar: [] };
  S.takimlar = v.takimlar; S.ligler = v.ligler;
  let maxId = 0;
  S.takimlar.forEach(t => {
    t.oyuncular.forEach(p => { yeniOyuncuAlan(p); maxId = Math.max(maxId, p.id); });
    t.butce = butceHesap(t); t.bakiye = t.butce; t.puan = tabloSifir();
    t.taktik = { diz: sec(["4-2-3-1", "4-3-3", "4-4-2", "4-2-3-1", "4-1-2-1-2", "3-5-2"]), poz: null, ilk: [], yedek: [], men: "Dengeli", pres: "Normal", tempo: "Normal" };
    t.taktik.poz = PRESET[t.taktik.diz].map(x => x.slice());
  });
  S.oyuncuSonId = maxId;
  hazirla();
  S.takimlar.forEach(t => otoKadro(t));
  fiksturHazirla();
  hedefBelirle();
  const t = benim();
  haberEkle("Yönetim", `${t.ad}'da yeni dönem`, `${t.ad} yönetimi <b>${esc(menajer)}</b>'i teknik direktör olarak açıkladı. Yönetimin sezon beklentisi: <b>${hedefYazi(t.hedef)}</b>. Transfer bütçesi: <b>${para(t.bakiye)}</b>.`);
  haberEkle("Lig", "2026/27 sezonu başlıyor", `7 ligde ${S.takimlar.length} takım ve ${OY.size} oyuncu. Kadrolar Aralık 2026 itibarıyla günceldir. Yaz transfer dönemi 4. haftaya, ara transfer dönemi 19-22. haftalara kadar açık.`);
  kaydet();
}
function hazirla() { S.takimlarMap = {}; S.takimlar.forEach(t => S.takimlarMap[t.id] = t); indeksle(); }
function hedefBelirle() {
  const t = benim(), l = ligTakimlari(t.lig).sort((a, b) => takimGucu(b) - takimGucu(a)), n = l.length, s = l.indexOf(t) + 1;
  if (t.lig === "TR2") t.hedef = s <= 3 ? 2 : s <= 8 ? 6 : s <= 14 ? 12 : n - 3;
  else t.hedef = s <= 1 ? 1 : s <= 3 ? 3 : s <= 6 ? 6 : s <= 10 ? 10 : n - 3;
}
function hedefYazi(h) { const t = benim(); if (t.lig === "TR2") return h === 2 ? "Süper Lig'e direkt çıkmak (ilk 2)" : h === 6 ? "Play-off (ilk 6)" : h === 12 ? "Orta sıralar (ilk 12)" : "Ligde kalmak"; return h === 1 ? "Şampiyonluk" : h === 3 ? "İlk 3" : h === 6 ? "Avrupa (ilk 6)" : h === 10 ? "İlk 10" : "Ligde kalmak"; }

function fiksturUret(ids) {
  const a = ids.slice().sort(() => R() - 0.5); if (a.length % 2) a.push(null);
  const n = a.length, ilk = [];
  for (let r = 0; r < n - 1; r++) {
    const h = [];
    for (let i = 0; i < n / 2; i++) { let e = a[i], d = a[n - 1 - i]; if ((r + i) % 2) [e, d] = [d, e]; if (e && d) h.push({ ev: e, dep: d, s: null }); }
    ilk.push(h); a.splice(1, 0, a.pop());
  }
  return ilk.concat(ilk.map(h => h.map(m => ({ ev: m.dep, dep: m.ev, s: null }))));
}
function fiksturHazirla() {
  S.ligler.forEach(l => {
    const ids = ligTakimlari(l.id).map(t => t.id);
    const tur = fiksturUret(ids); // 34 veya 38 tur
    // turları 38 haftaya yay: 18 takımlı ligler birkaç hafta boş geçer
    const bos = SEZON_HAFTA - tur.length, bosH = new Set();
    for (let i = 0; i < bos; i++) bosH.add(Math.round((i + 1) * SEZON_HAFTA / (bos + 1)));
    l.fikstur = []; let k = 0;
    for (let h = 0; h < SEZON_HAFTA; h++) l.fikstur.push(bosH.has(h) || k >= tur.length ? [] : tur[k++]);
  });
}

// ================= kadro seçimi =================
function oynayabilir(p) { return p && p.sakat === 0 && p.ceza === 0; }
function otoKadro(t) {
  const poz = t.taktik.poz, roller = poz.map((x, i) => rolBul(x, i));
  const ad = t.oyuncular.filter(oynayabilir), kul = new Set(), ilk = new Array(11).fill(null);
  const sira = [0].concat([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].sort((a, b) => (t.oyuncular.filter(p => p.poz.includes(roller[a])).length) - (t.oyuncular.filter(p => p.poz.includes(roller[b])).length)));
  sira.forEach(i => {
    const r = roller[i];
    const en = ad.filter(p => !kul.has(p.id)).sort((a, b) => etkin(b, r) - etkin(a, r))[0];
    if (en) { ilk[i] = en.id; kul.add(en.id); }
  });
  const yedek = [];
  const k = ad.filter(p => !kul.has(p.id) && grup(p) === "K").sort((a, b) => b.guc - a.guc)[0];
  if (k) { yedek.push(k.id); kul.add(k.id); }
  ["D", "OS", "F", "OS", "D", "F", "OS", "D"].forEach(g => { if (yedek.length >= 9) return; const p = ad.filter(x => !kul.has(x.id) && grup(x) === g).sort((a, b) => b.guc * b.kond - a.guc * a.kond)[0]; if (p) { yedek.push(p.id); kul.add(p.id); } });
  ad.filter(p => !kul.has(p.id)).sort((a, b) => b.guc - a.guc).forEach(p => { if (yedek.length < 9) { yedek.push(p.id); kul.add(p.id); } });
  t.taktik.ilk = ilk; t.taktik.yedek = yedek;
}
function kadroDuzelt(t) {
  const sahip = id => id && OY.get(id) && OY.get(id).t === t && oynayabilir(oy(id));
  const kul = new Set();
  t.taktik.ilk = t.taktik.ilk.map(id => { if (sahip(id) && !kul.has(id)) { kul.add(id); return id; } return null; });
  t.taktik.yedek = t.taktik.yedek.filter(id => sahip(id) && !kul.has(id) && (kul.add(id), true));
  t.taktik.ilk.forEach((id, i) => {
    if (id) return; const r = rolBul(t.taktik.poz[i], i);
    const ad = t.oyuncular.filter(p => oynayabilir(p) && !t.taktik.ilk.includes(p.id)).sort((a, b) => etkin(b, r) - etkin(a, r))[0];
    if (ad) { t.taktik.ilk[i] = ad.id; t.taktik.yedek = t.taktik.yedek.filter(x => x !== ad.id); }
  });
  t.oyuncular.filter(p => oynayabilir(p) && !t.taktik.ilk.includes(p.id) && !t.taktik.yedek.includes(p.id)).sort((a, b) => b.guc - a.guc).forEach(p => { if (t.taktik.yedek.length < 9) t.taktik.yedek.push(p.id); });
}
function presetUygula(poz, ilk, ad) {
  // mevcut oyuncuları yeni dizilişe, mevkilerine göre dağıt; eksik oyuncu varsa en ileri pozisyonlar boş kalır
  const yeni = PRESET[ad].map(x => x.slice());
  const aktifler = ilk.map((id, i) => ({ id, i })).filter(x => x.id && x.i > 0);
  const eksik = 10 - aktifler.length;
  const yerler = yeni.slice(1).map((pz, j) => ({ pz, j: j + 1 })).sort((a, b) => a.pz[1] - b.pz[1]);
  const kullan = yerler.slice(0, yerler.length - eksik);
  // açgözlü eşleme: en iyi (uyum x güç) çiftini seçerek pozisyonları doldur
  const yeniIlk = new Array(11).fill(null); yeniIlk[0] = ilk[0];
  const sonPoz = yeni.map(x => x.slice());
  const bosYer = kullan.map(y => y.j), oyuncular = aktifler.map(x => oy(x.id));
  while (bosYer.length && oyuncular.length) {
    let en = null;
    bosYer.forEach(j => { const r = rolBul(sonPoz[j], j); oyuncular.forEach(p => { const v = uyum(p, r) * 100 + p.guc * 0.05; if (!en || v > en.v) en = { v, j, p }; }); });
    yeniIlk[en.j] = en.p.id; bosYer.splice(bosYer.indexOf(en.j), 1); oyuncular.splice(oyuncular.indexOf(en.p), 1);
  }
  // boş kalan pozisyonları sahanın dışına koy
  yeniIlk.forEach((id, i) => { if (!id && i > 0) sonPoz[i] = [0.5, -1]; });
  for (let i = 0; i < 11; i++) { poz[i] = sonPoz[i]; ilk[i] = yeniIlk[i]; }
}

// ================= maç motoru =================
function tarafKur(t) {
  kadroDuzelt(t);
  return { t, ilk: t.taktik.ilk.slice(), poz: t.taktik.poz.map(x => x.slice()), yedek: t.taktik.yedek.slice(), men: t.taktik.men, pres: t.taktik.pres, tempo: t.taktik.tempo || "Normal",
    degis: 0, gol: 0, sut: 0, isabet: 0, korner: 0, faul: 0, ofsayt: 0, kart: [], puan: {}, golcu: [], oynayan: new Set(t.taktik.ilk.filter(Boolean)), cikan: new Set(), atilan: new Set() };
}
function saha(T, i) { return T.ilk[i] ? oy(T.ilk[i]) : null; }
function sahadakiler(T) { const l = []; T.ilk.forEach((id, i) => { if (id) l.push([oy(id), i, rolBul(T.poz[i], i)]); }); return l; }
function macHazirla(ev, dep) {
  const M = { ev: tarafKur(ev), dep: tarafKur(dep), dk: 0, yari: 1, bitti: false, top: [0, 0], olaylar: [] };
  [M.ev, M.dep].forEach(T => T.ilk.forEach(id => { if (id) T.puan[id] = 6.4 + R() * 0.3; }));
  M.son = 45 + ri(1, 3); M.uz2 = ri(2, 6);
  return M;
}
function birimler(T) {
  let D = 0, nD = 0, O = 0, nO = 0, F = 0, nF = 0, K = 40, n = 0;
  sahadakiler(T).forEach(([p, i, r]) => {
    n++; const g = etkin(p, r), gr = ROL_GRUP[r];
    if (gr === "K") K = (p.oz.ref + p.oz.bir + p.oz.kkon) / 3 * 0.6 + g * 0.4 / 5;
    else if (gr === "D") { D += g; nD++; } else if (gr === "OS") { O += g; nO++; } else { F += g; nF++; }
  });
  const [mA, mD] = MENTALITE[T.men], [pr] = PRES[T.pres], [tA, tD] = TEMPO[T.tempo];
  const eksik = Math.max(0, 11 - n), c = 1 - eksik * 0.075;
  return {
    def: ((D + 0.3 * O) / Math.max(1, nD + 0.3 * nO)) * (1 + (nD - 4) * 0.035) * mD * tD * c,
    orta: (nO ? O / nO : 40) * (1 + (nO - 4) * 0.035) * pr * c,
    hucum: ((F + 0.35 * O) / Math.max(1, nF + 0.35 * nO)) * (1 + (nF - 2) * 0.04) * mA * tA * c, K,
  };
}
const YZ = {
  pas: ["{a} topu {b}'e aktardı", "{a} pasını {b}'e verdi", "{a} oyunu {b} ile kuruyor", "{a} kısa paslaşıyor", "{a} topu kontrol etti", "{a} ileriye bakıyor"],
  atak: ["{a} hızlı çıkıyor!", "{a} kanattan bindiriyor", "{a} ara pası arıyor...", "{a} iki kişiyi geçti!", "{a} ceza sahasına yaklaşıyor", "{a} çaprazdan ortalıyor"],
  kes: ["{a} araya girdi", "{a} topu kaptı", "{a} kayarak müdahale etti", "{a} pası kesti", "{a} uzaklaştırdı"],
  sut: ["{a} şutunu çekti!", "{a} ceza sahası dışından denedi!", "{a} kafayı vurdu!", "{a} plase vurdu!", "{a} sert vurdu!"],
  aut: ["Top auta gitti", "Az farkla dışarıda!", "Top üstten auta", "Direğin yanından dışarı"],
  kurt: ["{k} kurtardı!", "{k} topu kornere çeldi!", "{k} uçarak çıkardı!", "{k} rahat kontrol etti", "Direkten döndü!"],
  gol: ["GOOOOL! {a}!", "GOL! {a} ağları sarstı!", "GOOOL! Harika vuruş, {a}!", "GOL! {a} affetmedi!"],
};
function yz(l, a, b, k) { return sec(l).replace("{a}", a || "").replace("{b}", b || "").replace("{k}", k || ""); }
function oyuncuSec(T, tur, haric) {
  const l = sahadakiler(T).filter(x => x[2] !== "GK" && (!haric || x[0].id !== haric));
  if (!l.length) return null;
  const w = {
    gol: x => ({ F: 3.2, OS: (T.poz[x[1]][1] > 0.6 ? 1.9 : 1.0), D: 0.4 }[ROL_GRUP[x[2]]]) * (x[0].oz.bit + x[0].oz.kon / 2 + 6),
    asist: x => ({ F: 2, OS: 3, D: 1 }[ROL_GRUP[x[2]]]) * (x[0].oz.pas + x[0].oz.viz / 2 + 4),
    pas: x => ({ F: 1.3, OS: 3, D: 2.2 }[ROL_GRUP[x[2]]]),
    def: x => ({ F: 0.3, OS: (x[2] === "CDM" ? 2.5 : 1.3), D: 4 }[ROL_GRUP[x[2]]]) * ((x[0].oz.kap + x[0].oz.mrk) / 2 + 4),
    kart: x => ({ F: 1, OS: 2.2, D: 3 }[ROL_GRUP[x[2]]]) * (x[0].oz.agr + 4),
    hepsi: x => 1,
  }[tur];
  return agirlik(l, w)[0];
}
function puanEkle(T, p, v) { if (p && T.puan[p.id] !== undefined) T.puan[p.id] = kis(T.puan[p.id] + v, 3, 10); }
function dkYazi(M) { return M.yari === 1 && M.dk > 45 ? "45+" + (M.dk - 45) : M.yari === 2 && M.dk > 90 ? "90+" + (M.dk - 90) : String(M.dk); }

function dakikaOyna(M) {
  M.dk++;
  const O = [], e = birimler(M.ev), d = birimler(M.dep);
  e.orta *= 1.035; e.hucum *= 1.03;
  [M.ev, M.dep].forEach(T => { const dus = 0.21 * PRES[T.pres][1]; sahadakiler(T).forEach(([p]) => { p.kond = Math.max(15, p.kond - dus * (1.3 - p.oz.day / 33)); }); });
  const pEv = Math.pow(e.orta, 2.2) / (Math.pow(e.orta, 2.2) + Math.pow(d.orta, 2.2));
  M.top[0] += pEv; M.top[1] += 1 - pEv;
  const evTop = R() < pEv, A = evTop ? M.ev : M.dep, B = evTop ? M.dep : M.ev, a = evTop ? e : d, b = evTop ? d : e;
  const an = { taraf: evTop ? "ev" : "dep", tur: "pas", zincir: [] };
  M.anim = an;
  const p1 = oyuncuSec(A, "pas"), p2 = p1 && oyuncuSec(A, "pas", p1.id);
  if (p1) an.zincir.push(p1.id); if (p2) an.zincir.push(p2.id);
  if (p1 && p2 && R() < 0.12) O.push({ y: yz(YZ.pas, p1.ad, soyad(p2.ad)) });
  if (R() < 0.56) {
    const q = Math.pow(a.hucum, 1.9) / (Math.pow(a.hucum, 1.9) + Math.pow(b.def, 1.9));
    an.tur = "atak";
    const asistAday = oyuncuSec(A, "asist");
    if (asistAday) an.zincir.push(asistAday.id);
    if (R() < 0.27 + (q - 0.5) * 0.6) {
      const s = oyuncuSec(A, "gol"); if (!s) return O;
      if (an.zincir[an.zincir.length - 1] === s.id) an.zincir.pop();
      an.sutcu = s.id;
      A.sut++;
      const uzak = R() < s.oz.uzk / 55, kafa = !uzak && R() < 0.15 + s.oz.kaf / 120;
      an.uzak = uzak; an.kafa = kafa;
      const st = uzak ? s.oz.uzk : kafa ? s.oz.kaf : s.oz.bit;
      const kl = saha(B, 0);
      if (R() < 0.37 + (st - 10) * 0.016) {
        A.isabet++;
        const golP = (uzak ? 0.24 : 0.42) + (st - b.K) * 0.017 + (q - 0.5) * 0.25 + (s.oz.sgk - 10) * 0.006;
        if (R() < golP) {
          A.gol++; an.tur = "gol";
          const as = asistAday && asistAday.id !== s.id && R() < 0.75 ? asistAday : null;
          A.golcu.push({ id: s.id, ad: s.ad, dk: dkYazi(M), as: as && as.id, asAd: as && as.ad });
          puanEkle(A, s, 1.1); puanEkle(A, as, 0.6); puanEkle(B, kl, -0.45);
          sahadakiler(A).forEach(([p]) => puanEkle(A, p, 0.08)); sahadakiler(B).forEach(([p]) => puanEkle(B, p, -0.08));
          O.push({ y: yz(YZ.sut, s.ad).replace("şutunu çekti", uzak ? "uzaktan vurdu" : kafa ? "kafayı vurdu" : "şutunu çekti"), z: 0.72 });
          O.push({ c: "gol", y: yz(YZ.gol, s.ad) + (as ? ` (Asist: ${as.ad})` : "") + `  ${M.ev.t.kisa} ${M.ev.gol}-${M.dep.gol} ${M.dep.t.kisa}`, z: 0.86, gol: true });
        } else {
          an.tur = "kurtar"; puanEkle(B, kl, 0.2);
          if (R() < 0.35) { A.korner++; an.korner = true; }
          O.push({ y: yz(YZ.sut, s.ad), z: 0.72 }); O.push({ y: yz(YZ.kurt, "", "", kl ? kl.ad : "Kaleci"), z: 0.88 });
        }
      } else {
        an.tur = "aut"; puanEkle(A, s, -0.04);
        O.push({ y: yz(YZ.sut, s.ad), z: 0.72 }); O.push({ y: yz(YZ.aut), z: 0.9 });
      }
    } else if (R() < 0.4) {
      const k = oyuncuSec(B, "def"); an.tur = "kes"; an.kesen = k && k.id; puanEkle(B, k, 0.07);
      if (R() < 0.3) O.push({ y: yz(YZ.kes, k && k.ad), z: 0.8 });
      if (R() < 0.12) { A.ofsayt++; an.tur = "ofsayt"; O.push({ y: "Ofsayt! Yan hakem bayrağını kaldırdı.", z: 0.8 }); }
    } else if (asistAday && R() < 0.2) O.push({ y: yz(YZ.atak, asistAday.ad), z: 0.5 });
  }
  // faul / kart / sakatlık
  [M.ev, M.dep].forEach(T => {
    if (R() < 0.13) {
      T.faul++;
      const p = oyuncuSec(T, "kart"); if (!p) return;
      if (R() < 0.12 * (p.oz.agr + 6) / 16) {
        const once = T.kart.some(k => k.id === p.id && k.tur === "S");
        if (once || R() < 0.05) {
          T.kart.push({ id: p.id, tur: "K", dk: dkYazi(M) }); puanEkle(T, p, -1.3);
          const i = T.ilk.indexOf(p.id); T.ilk[i] = null; T.atilan.add(i);
          O.push({ c: "kirmizi", y: `KIRMIZI KART! ${p.ad} (${T.t.kisa}) oyundan atıldı!`, kirmizi: T === M.ev ? "ev" : "dep" });
        } else { T.kart.push({ id: p.id, tur: "S", dk: dkYazi(M) }); puanEkle(T, p, -0.25); O.push({ c: "kart", y: `Sarı kart: ${p.ad} (${T.t.kisa})` }); }
      }
    }
    if (R() < 0.0023) {
      const l = sahadakiler(T).filter(x => x[0]); if (!l.length) return;
      const p = sec(l)[0]; p.sakatYeni = ri(1, 7);
      O.push({ c: "kart", y: `${p.ad} (${T.t.kisa}) sakatlandı! Sağlık ekibi sahada.`, sakat: T === M.ev ? "ev" : "dep" });
    }
  });
  O.forEach(o => { o.dk = dkYazi(M); M.olaylar.push(o); });
  return O;
}
function degistir(T, cikanId, girenId) {
  const i = T.ilk.indexOf(cikanId); if (i < 0 || T.degis >= 5 || !T.yedek.includes(girenId)) return false;
  const g = oy(girenId); if (!oynayabilir(g)) return false;
  T.ilk[i] = girenId; T.yedek = T.yedek.filter(x => x !== girenId); T.degis++; T.cikan.add(cikanId);
  T.oynayan.add(girenId); T.puan[girenId] = 6.4 + R() * 0.2; return true;
}
function aiDegisiklik(M, T) {
  const O = []; if (T.degis >= 5) return O;
  // kırmızı karttan sonra şekli düzelt
  if (T.atilan.size && !T.duzeltildi) { T.duzeltildi = true; presetUygula(T.poz, T.ilk, T.t.taktik.diz in PRESET ? T.t.taktik.diz : "4-4-2"); }
  const l = sahadakiler(T);
  const aday = l.filter(x => x[0].sakatYeni).concat(M.dk > 58 && R() < 0.1 ? l.filter(x => x[0].kond < 64).sort((a, b) => a[0].kond - b[0].kond).slice(0, 1) : []);
  if (M.dk > 70 && R() < 0.04) { const fark = (T === M.ev ? M.ev.gol - M.dep.gol : M.dep.gol - M.ev.gol); if (fark < 0) T.men = "Hücum"; else if (fark > 0) T.men = "Savunma"; }
  aday.forEach(([c, i, r]) => {
    if (T.degis >= 5) return;
    const g = T.yedek.map(oy).filter(p => oynayabilir(p) && (r === "GK") === (grup(p) === "K")).sort((a, b) => etkin(b, r) - etkin(a, r))[0];
    if (g && degistir(T, c.id, g.id)) O.push({ y: `Oyuncu değişikliği (${T.t.kisa}): ${c.ad} çıktı, ${g.ad} girdi.`, dk: dkYazi(M) });
  });
  return O;
}
function macBitir(M) {
  const son = (A, B) => A.gol > B.gol ? "G" : A.gol === B.gol ? "B" : "M";
  const enIyi = [M.ev, M.dep].flatMap(T => Object.entries(T.puan).map(([id, v]) => [+id, v])).sort((a, b) => b[1] - a[1])[0];
  [[M.ev, M.dep], [M.dep, M.ev]].forEach(([A, B]) => {
    const s = son(A, B), tb = A.t.puan;
    if (!M.kupa) { tb.o++; tb.ag += A.gol; tb.yg += B.gol; if (s === "G") { tb.g++; tb.p += 3; } else if (s === "B") { tb.b++; tb.p++; } else tb.m++; tb.form.push(s); if (tb.form.length > 6) tb.form.shift(); }
    if (B.gol === 0) { puanEkle(A, saha(A, 0), 0.7); sahadakiler(A).filter(x => ROL_GRUP[x[2]] === "D").forEach(x => puanEkle(A, x[0], 0.3)); }
    const md = s === "G" ? 6 : s === "B" ? 0 : -6;
    A.t.oyuncular.forEach(p => {
      if (A.oynayan.has(p.id)) { p.mac++; const pu = A.puan[p.id] || 6.4; p.puanTop += pu; p.form = p.form * 0.6 + pu * 0.4; p.moral = kis(p.moral + md + (pu - 6.6) * 3, 5, 100); }
      else { if (p.guc > takimGucu(A.t) && p.mac < S.hafta * 0.4) p.moral = kis(p.moral - 1.5, 5, 100); p.moral = kis(p.moral + md * 0.3, 5, 100); }
      if (p.sakatYeni) { p.sakat = p.sakatYeni; delete p.sakatYeni; }
    });
    A.golcu.forEach(g => { const p = oy(g.id); if (p) p.gol++; if (g.as) { const x = oy(g.as); if (x) x.asist++; } });
    A.kart.forEach(k => { const p = oy(k.id); if (!p) return; if (k.tur === "K") p.ceza = A.kart.some(x => x.id === k.id && x.tur === "S") ? 1 : 2; else if (!A.kart.some(x => x.id === k.id && x.tur === "K")) { p.sari++; if (p.sari % 4 === 0) p.ceza = 1; } });
  });
  if (enIyi) { const p = oy(enIyi[0]); if (p) p.mom++; M.mom = enIyi[0]; }
  M.bitti = true;
}
function macAdim(M) {
  const O = dakikaOyna(M);
  if (M.dk >= M.son) {
    if (M.yari === 1) { M.yari = 2; M.dk = 45; M.son = 90 + M.uz2; M.devre = true; }
    else M.bitecek = true;
  }
  return O;
}
function hizliMac(ev, dep) {
  const M = macHazirla(ev, dep);
  while (!M.bitecek) { macAdim(M); M.devre = false; aiDegisiklik(M, M.ev); aiDegisiklik(M, M.dep); }
  macBitir(M); return M;
}

// ================= hafta akışı =================
function buHaftaMac(t) { t = t || benim(); const l = lig(t.lig); if (S.hafta >= SEZON_HAFTA) return null; return l.fikstur[S.hafta].find(m => m.ev === t.id || m.dep === t.id) || null; }
function golcuOzet(M) { return { ev: M.ev.golcu.map(g => soyad(g.ad) + " " + g.dk + "'"), dep: M.dep.golcu.map(g => soyad(g.ad) + " " + g.dk + "'") }; }
function digerMaclar(haric) {
  const canliListe = [];
  S.ligler.forEach(l => (l.fikstur[S.hafta] || []).forEach(m => {
    if (m === haric || m.s) return;
    const e = takim(m.ev), d = takim(m.dep);
    if (e.id !== S.takimId) otoKadro(e); if (d.id !== S.takimId) otoKadro(d);
    const M = hizliMac(e, d); m.s = [M.ev.gol, M.dep.gol]; m.g = golcuOzet(M);
    if (haric && l.id === benim().lig) canliListe.push({ m, goller: M.ev.golcu.map(g => ["ev", g.dk]).concat(M.dep.golcu.map(g => ["dep", g.dk])) });
  }));
  return canliListe;
}
function cezalariBaslat() { S.cezalilar = []; OY.forEach(({ p }) => { if (p.ceza > 0) S.cezalilar.push(p.id); }); }
function cezalariDus() { (S.cezalilar || []).forEach(id => { const p = oy(id); if (p && p.ceza > 0) p.ceza--; }); S.cezalilar = []; }
function haftaIlerle() {
  // benim maçım yoksa (bay haftası) diğerlerini oynat
  if (!buHaftaMac()) { cezalariBaslat(); digerMaclar(null); cezalariDus(); haberEkle("Lig", `${S.hafta + 1}. hafta`, `Bu hafta maçın yoktu. Ligde ${S.hafta + 1}. hafta maçları oynandı.`); }
  S.takimlar.forEach(t => t.oyuncular.forEach(p => { if (p.sakat > 0) p.sakat--; p.kond = Math.min(100, p.kond + ri(22, 32)); }));
  S.hafta++;
  S.takimlar.forEach(t => { const maas = t.oyuncular.reduce((x, p) => x + p.maas, 0) / 52; t.bakiye = +(t.bakiye - maas * 0.12 + t.butce * 0.004).toFixed(3); });
  if (transferAcik()) { aiTransferler(); teklifUret(); }
  if (S.hafta === 4) haberEkle("Transfer", "Yaz transfer dönemi kapandı", "Ara transfer dönemi 19. haftada açılacak.");
  if (S.hafta === 18) haberEkle("Transfer", "Ara transfer dönemi açıldı", "Devre arası: ara transfer dönemi 22. haftaya kadar açık.");
  if (S.hafta === 22) haberEkle("Transfer", "Ara transfer dönemi kapandı", "");
  guvenGuncelle();
  if (S.hafta >= SEZON_HAFTA) sezonSonu();
  kaydet();
}
function guvenGuncelle() {
  const t = benim(); if (S.hafta < 6) return;
  const sira = tablo(t.lig).findIndex(x => x.id === t.id) + 1;
  const son = t.puan.form[t.puan.form.length - 1];
  S.guven = kis(S.guven + (t.hedef - sira) * 0.5 + (son === "G" ? 1.5 : son === "M" ? -2 : 0), 0, 100);
  if (S.guven < 6 && !S.kovuldu) { S.kovuldu = true; haberEkle("Yönetim", "Görevine son verildi", `${t.ad} yönetimi kötü gidişat nedeniyle ${esc(S.menajer)} ile yollarını ayırdı. "Yeni Takım" ile başka bir kulüpte devam edebilirsin.`); }
}
function tablo(lid) {
  return ligTakimlari(lid).map(t => ({ id: t.id, ...t.puan, av: t.puan.ag - t.puan.yg }))
    .sort((a, b) => b.p - a.p || b.av - a.av || b.ag - a.ag || takim(a.id).ad.localeCompare(takim(b.id).ad, "tr"));
}

// ================= transfer =================
function deger(p) {
  let v = 0.4 * Math.pow(1.188, p.guc - 55);
  if (p.yas <= 21) v *= 1.6; else if (p.yas <= 24) v *= 1.3; else if (p.yas >= 33) v *= 0.3; else if (p.yas >= 30) v *= 0.65;
  v *= 0.9 + Math.max(0, p.pot - p.guc) * 0.015;
  if (p.soz - S.sezonYil <= 1) v *= 0.6;
  return Math.max(0.05, +v.toFixed(2));
}
function onem(p, t) { const l = t.oyuncular.slice().sort((a, b) => b.guc - a.guc); const i = l.indexOf(p); return i < 11 ? 1.45 : i < 18 ? 1.15 : 0.9; }
function teklifYap(pid, miktar, maas) {
  const p = oy(pid), sahip = oyTakim(pid), ben = benim();
  if (!transferAcik()) return "Transfer dönemi kapalı.";
  if (sahip === ben) return "Bu oyuncu zaten senin.";
  if (miktar > ben.bakiye + 0.001) return `Transfer bütçen yetersiz (${para(ben.bakiye)}).`;
  if (ben.oyuncular.length >= 36) return "Kadron dolu (en fazla 36 oyuncu).";
  const istenen = deger(p) * onem(p, sahip) * (takimGucu(sahip) > takimGucu(ben) ? 1.15 : 1);
  if (miktar < istenen * (0.92 + R() * 0.1)) return `${sahip.ad} teklifi reddetti. (Beklenti yaklaşık ${para(istenen)})`;
  const fark = takimGucu(sahip) - takimGucu(ben);
  const istek = p.maas * (1.1 + Math.max(0, fark) * 0.04);
  if (maas < istek) return `${sahip.ad} teklifi kabul etti ama ${p.ad} maaşı az buldu (yıllık en az ${para(istek)} istiyor).`;
  if (fark >= 7 && R() < 0.55) return `${p.ad} kulübünüze gelmek istemiyor (daha büyük bir kulüpte oynuyor).`;
  transferEt(p, sahip, ben, miktar, maas); return "TAMAM";
}
function transferEt(p, eski, yeni, miktar, maas) {
  eski.oyuncular = eski.oyuncular.filter(x => x !== p);
  eski.taktik.ilk = eski.taktik.ilk.map(x => x === p.id ? null : x); eski.taktik.yedek = eski.taktik.yedek.filter(x => x !== p.id);
  yeni.oyuncular.push(p); OY.set(p.id, { p, t: yeni });
  p.maas = +maas.toFixed(2); p.soz = S.sezonYil + ri(2, 4); p.moral = 80; p.satilik = false;
  eski.bakiye += miktar; yeni.bakiye -= miktar;
  [eski, yeni].forEach(t => t.id === S.takimId ? kadroDuzelt(t) : otoKadro(t));
  if (eski.id === S.takimId || yeni.id === S.takimId || p.guc >= 78 || eski.lig.startsWith("TR") || yeni.lig.startsWith("TR"))
    haberEkle("Transfer", `${p.ad} ${yeni.ad}'da`, `${eski.ad}, ${p.ad} (${p.yas}, ${pozYazi(p)}) için ${yeni.ad} ile ${para(miktar)} bedelle anlaştı.`);
}
function aiTransferler() {
  for (let n = 0; n < 4; n++) {
    if (R() > 0.55) continue;
    const alici = sec(S.takimlar.filter(t => t.id !== S.takimId && t.bakiye > 0.5 && t.oyuncular.length < 32));
    if (!alici) continue;
    const ag = takimGucu(alici), ad = [];
    for (let k = 0; k < 60; k++) {
      const t = sec(S.takimlar); if (t === alici || t.id === S.takimId || t.oyuncular.length <= 21) continue;
      const p = sec(t.oyuncular), v = deger(p) * onem(p, t);
      if (v < alici.bakiye * 0.85 && p.guc >= ag - 3 && p.guc <= ag + 7 && takimGucu(t) <= ag + 3) ad.push([p, t, v]);
    }
    if (!ad.length) continue;
    const [p, t, v] = sec(ad); transferEt(p, t, alici, +v.toFixed(2), p.maas * 1.15);
  }
}
function teklifUret() {
  const ben = benim(); if (R() > 0.38 || ben.oyuncular.length <= 18) return;
  const hedef = ben.oyuncular.filter(p => p.satilik || p.guc >= takimGucu(ben) - 2);
  if (!hedef.length) return;
  const p = agirlik(hedef, x => x.satilik ? 6 : 1), v = deger(p);
  const ad = S.takimlar.filter(t => t !== ben && t.bakiye > v * 0.8 && takimGucu(t) >= p.guc - 4);
  if (!ad.length) return;
  const al = sec(ad), miktar = +(v * (0.85 + R() * 0.6)).toFixed(2);
  S.teklifler.push({ id: ++S.sonId, pid: p.id, al: al.id, miktar });
  haberEkle("Transfer", `${p.ad} için teklif`, `${al.ad} (${lig(al.lig).ad}), ${p.ad} için <b>${para(miktar)}</b> teklif etti. Transfer ekranındaki "Gelen Teklifler"den yanıt verebilirsin.`);
}
function teklifYanit(id, kabul) {
  const tk = S.teklifler.find(x => x.id === id); S.teklifler = S.teklifler.filter(x => x.id !== id);
  if (!tk || !kabul) return; const p = oy(tk.pid);
  if (p && oyTakim(p.id) === benim()) transferEt(p, benim(), takim(tk.al), tk.miktar, p.maas * 1.1);
}

// ================= sezon sonu =================
function playoff(ids) { // 3-6 sıralar: 3v6, 4v5, final
  const mac = (a, b) => { const M = hizliMac(takim(a), takim(b)); let k = M.ev.gol > M.dep.gol ? a : M.ev.gol < M.dep.gol ? b : (R() < 0.5 ? a : b); return [k, `${takim(a).ad} ${M.ev.gol}-${M.dep.gol} ${takim(b).ad}${M.ev.gol === M.dep.gol ? " (pen. " + takim(k).ad + ")" : ""}`]; };
  const sk = []; const [y1, s1] = mac(ids[0], ids[3]); const [y2, s2] = mac(ids[1], ids[2]); const [f, s3] = mac(y1, y2);
  sk.push(s1, s2, "Final: " + s3); return [f, sk];
}
function sezonSonu() {
  S.sezonBitti = true;
  const ben = benim(), ozet = [];
  S.ligler.forEach(l => {
    const tb = tablo(l.id), sam = takim(tb[0].id);
    const gk = ligTakimlari(l.id).flatMap(t => t.oyuncular.map(p => [p, t])).sort((a, b) => b[0].gol - a[0].gol)[0];
    S.gecmis.push({ sezon: `${S.sezonYil}/${String(S.sezonYil + 1).slice(2)}`, lig: l.ad, sampiyon: sam.ad, golKrali: gk ? `${gk[0].ad} (${gk[1].kisa}) ${gk[0].gol}` : "-" });
    ozet.push(`<b>${l.ad}</b>: şampiyon ${sam.ad} (${tb[0].p} p)`);
    if (sam.id === S.takimId) { S.kupalar.push(`${l.ad} ${S.sezonYil}/${S.sezonYil + 1}`); haberEkle("Kupa", "ŞAMPİYON!", `Tebrikler! ${ben.ad} ${S.sezonYil}/${S.sezonYil + 1} ${l.ad} şampiyonu oldu!`); }
  });
  // Türkiye: 3 düşer, 2 direkt + play-off çıkar (lig değişimi yeni sezon başında uygulanır)
  const t1 = tablo("TR1"), t2 = tablo("TR2");
  const dusen = t1.slice(-3).map(x => x.id), cikan = t2.slice(0, 2).map(x => x.id);
  const [po, poSk] = playoff(t2.slice(2, 6).map(x => x.id)); cikan.push(po);
  S.ligDegisim = { dusen, cikan };
  ozet.push(`Süper Lig'den düşen: ${dusen.map(id => takim(id).ad).join(", ")}`, `Süper Lig'e çıkan: ${cikan.map(id => takim(id).ad).join(", ")}<br>Play-off: ${poSk.join(" · ")}`);
  haberEkle("Lig", "Sezon sona erdi", ozet.join("<br>"));
  const sira = tablo(ben.lig).findIndex(x => x.id === ben.id) + 1;
  const basari = cikan.includes(ben.id) || (!dusen.includes(ben.id) && sira <= ben.hedef);
  if (dusen.includes(ben.id)) haberEkle("Yönetim", "Küme düştük", `${ben.ad} 1. Lig'e düştü. Yönetim hemen geri dönüş istiyor.`);
  if (cikan.includes(ben.id)) haberEkle("Yönetim", "SÜPER LİG'E ÇIKTIK!", `${ben.ad} gelecek sezon Süper Lig'de! Yönetim ek bütçe ayırdı.`);
  haberEkle("Yönetim", basari ? "Yönetim memnun" : "Yönetim hayal kırıklığında", basari ? `Hedef tutturuldu (${hedefYazi(ben.hedef)}). Ek transfer bütçesi ayrıldı.` : `Hedef (${hedefYazi(ben.hedef)}) tutturulamadı.`);
  if (basari) ben.bakiye += ben.butce * 0.5; else S.guven = kis(S.guven - 20, 0, 100);
}
function gencUret(t) {
  const g = sec(["K", "D", "D", "OS", "OS", "OS", "F", "F"]), rol = { K: "GK", D: sec(["CB", "CB", "LB", "RB"]), OS: sec(["CM", "CDM", "CAM", "LM", "RM"]), F: sec(["ST", "LW", "RW"]) }[g];
  const guc = kis(Math.round(takimGucu(t) - ri(13, 21)), 42, 72), yas = ri(17, 19);
  const yi = YABANCI_IS[t.lig], ad = yi ? sec(yi[0]) + " " + sec(yi[1]) : sec(ISIM) + " " + sec(SOYAD);
  const p = { id: ++S.oyuncuSonId, no: ri(40, 99), ad, uyruk: LIG_UYRUK[t.lig] || "TUR", yas, poz: [rol], guc, pot: kis(guc + ri(5, 25), guc, 90), ayak: R() < 0.25 ? "Sol" : "Sağ", boy: ri(168, 195), maas: 0.05, soz: S.sezonYil + 3, oz: {} };
  const base = (guc - 25) / 3.6, pr = { K: { ref: 2, ell: 1, bir: 2, kkon: 1, deg: -1, bit: -14, kaf: -9 }, D: { kap: 2, mrk: 2, kaf: 1, kuv: 1, bit: -7 }, OS: { pas: 2, viz: 1, tek: 1, kap: -2 }, F: { bit: 2, kon: 2, hiz: 1, kap: -8, mrk: -8 } }[g];
  Object.values(OZ).flat().forEach(([k]) => { const w = pr[k] !== undefined ? pr[k] : (g !== "K" && ["ref", "ell", "bir", "kkon", "deg"].includes(k) ? -15 : 0); p.oz[k] = kis(Math.round(base * 0.95 + w + R() * 4 - 2), 1, 20); });
  yeniOyuncuAlan(p); return p;
}
function yeniSezon() {
  S.sezonYil++; S.hafta = 0; S.sezonBitti = false; S.teklifler = [];
  if (S.ligDegisim) { S.ligDegisim.dusen.forEach(id => takim(id).lig = "TR2"); S.ligDegisim.cikan.forEach(id => takim(id).lig = "TR1"); S.ligDegisim = null; }
  S.takimlar.forEach(t => {
    t.puan = tabloSifir();
    const ayr = [];
    t.oyuncular.forEach(p => {
      p.yas++;
      const gl = p.yas <= 21 ? ri(1, 5) : p.yas <= 24 ? ri(0, 3) : p.yas <= 29 ? ri(-1, 1) : p.yas <= 32 ? ri(-3, 0) : ri(-5, -1);
      const eski = p.guc; p.guc = kis(Math.min(Math.max(p.pot, p.guc), p.guc + gl), 40, 95);
      const fark = p.guc - eski;
      Object.keys(p.oz).forEach(k => { if (R() < 0.45 && fark) p.oz[k] = kis(p.oz[k] + Math.sign(fark) * ri(0, 1), 1, 20); });
      Object.assign(p, { gol: 0, asist: 0, mac: 0, puanTop: 0, mom: 0, sari: 0, ceza: 0, sakat: 0, kond: 100, form: 6.5 });
      if (p.yas >= 35 && R() < 0.45 + (p.yas - 35) * 0.2) ayr.push([p, "futbolu bıraktı"]);
      else if (p.soz < S.sezonYil) { if (t.id !== S.takimId && R() < 0.85) p.soz = S.sezonYil + ri(1, 3); else ayr.push([p, "sözleşmesi bittiği için ayrıldı"]); }
    });
    ayr.forEach(([p, n]) => { t.oyuncular = t.oyuncular.filter(x => x !== p); OY.delete(p.id); if (t.id === S.takimId) haberEkle("Kulüp", `${p.ad} ${n}`, `${p.ad} (${p.yas}) ${n}.`); });
    const genc = Math.max(2, 23 - t.oyuncular.length);
    for (let i = 0; i < genc; i++) { const p = gencUret(t); t.oyuncular.push(p); OY.set(p.id, { p, t }); }
    t.butce = butceHesap(t); t.bakiye += t.butce * 0.8;
    otoKadro(t);
  });
  fiksturHazirla(); hedefBelirle();
  const ben = benim();
  haberEkle("Yönetim", `${S.sezonYil}/${S.sezonYil + 1} sezonu`, `${lig(ben.lig).ad}'de yönetimin beklentisi: <b>${hedefYazi(ben.hedef)}</b>. Transfer bütçesi: <b>${para(ben.bakiye)}</b>. Altyapıdan yeni oyuncular A takıma yükseldi.`);
  kaydet();
}

// ================= haber / kayıt =================
function haberEkle(tur, baslik, metin) { S.haberler.unshift({ id: ++S.sonId, tur, baslik, metin, tarih: tarihYaz(haftaTarih(Math.min(S.hafta, SEZON_HAFTA - 1))), ok: false }); if (S.haberler.length > 70) S.haberler.length = 70; }
const DEPO = {
  yaz(v) { if (window.AndroidKayit) AndroidKayit.yaz(v); else localStorage.setItem(KAYIT, v); },
  oku() { return window.AndroidKayit ? AndroidKayit.oku() : localStorage.getItem(KAYIT); },
  sil() { if (window.AndroidKayit) AndroidKayit.sil(); localStorage.removeItem(KAYIT); },
};
function kaydet() {
  if (!S) return;
  const m = S.takimlarMap; delete S.takimlarMap;
  try { DEPO.yaz(JSON.stringify(S)); } catch (e) { console.warn("kayıt hatası", e); }
  S.takimlarMap = m;
}
function yukle() { try { const k = DEPO.oku(); if (!k) return false; S = JSON.parse(k); if (S.surum !== SURUM) return false; hazirla(); return true; } catch (e) { return false; } }

// =====================================================================
// ARAYÜZ
// =====================================================================
const MENU = [["", "Takım"], ["haberler", "Gelen Kutusu"], ["kadro", "Kadro"], ["taktik", "Taktik"], ["fikstur", "Fikstür"], ["", "Yarışmalar"], ["tablo", "Puan Durumu"], ["sonuclar", "Sonuçlar"], ["istatistik", "İstatistikler"], ["", "Kulüp"], ["transfer", "Transfer"], ["kulup", "Kulüp & Yönetim"], ["takimlar", "Ülkeler & Kulüpler"], ["", ""], ["oyun", "Oyun Seçenekleri"]];
function menuCiz() {
  $("#menu").innerHTML = MENU.map(([k, ad]) => !k ? `<div class="grup">${ad}</div>` : `<a href="#" class="mb ${aktif.ekran === k ? "secili" : ""}" data-e="${k}">${ad}${k === "haberler" && S.haberler.some(h => !h.ok) ? ` (${S.haberler.filter(h => !h.ok).length})` : ""}</a>`).join("");
  $$("#menu .mb").forEach(a => a.onclick = e => { e.preventDefault(); git(a.dataset.e); $("#menu").classList.remove("acik"); });
}
function ustCiz() {
  const t = benim(), m = buHaftaMac();
  $("#ustTakim").innerHTML = `${esc(t.ad)} <span class="soluk" style="font-weight:normal">· ${esc(lig(t.lig).ad)}</span>`;
  $("#ustTarih").textContent = S.sezonBitti ? `${S.sezonYil}/${S.sezonYil + 1} sezonu sona erdi` : `${tarihYaz(haftaTarih(S.hafta))} · ${S.hafta + 1}. hafta · ${esc(S.menajer)}`;
  $("#devamBtn").textContent = S.kovuldu ? "Yeni Takım" : S.sezonBitti ? "Yeni Sezon" : m && !m.s ? "Maç Günü" : "Devam";
}
function git(e, arg, gecmiseEkleme) { if (!gecmiseEkleme && aktif.ekran !== e) gecmisEkran.push({ ...aktif }); if (gecmisEkran.length > 30) gecmisEkran.shift(); aktif = { ekran: e, arg }; ciz(); window.scrollTo(0, 0); }
function geri() { const g = gecmisEkran.pop(); if (g) { aktif = g; ciz(); return true; } return false; }
const EKRAN = {};
function ciz() { if (!S) return; menuCiz(); ustCiz(); $("#ekran").innerHTML = ""; (EKRAN[aktif.ekran] || EKRAN.haberler)(aktif.arg); }
function modal(baslik, html, genis) { $("#modalIc").className = genis ? "genis" : ""; $("#modalIc").innerHTML = `<div class="pb">${baslik}</div><div class="pi">${html}</div>`; $("#modal").classList.remove("gizli"); }
function modalKapat() { $("#modal").classList.add("gizli"); }
function bilgi(metin) { modal("Bilgi", `<p>${metin}</p><div class="sira"><button onclick="modalKapat()">Tamam</button></div>`); }
function panel(b, ic) { return `<div class="panel"><div class="pb">${b}</div><div class="pi">${ic}</div></div>`; }
function mevEt(p) { const g = grup(p); return `<span class="mev m-${g}">${ROL_AD[p.poz[0]] || g}</span>`; }
function ozRenk(v) { return v <= 6 ? "v1" : v <= 12 ? "v2" : v <= 16 ? "v3" : "v4"; }
function durum(p) { return p.sakat ? `<span class="kirmiziY">Sakat ${p.sakat}h</span>` : p.ceza ? `<span class="kirmiziY">Cezalı</span>` : p.kond < 75 ? `<span class="sariY">Yorgun</span>` : ""; }
function moralYazi(m) { return m >= 85 ? '<span class="yesilY">Süper</span>' : m >= 65 ? '<span class="yesilY">İyi</span>' : m >= 45 ? "Normal" : m >= 25 ? '<span class="sariY">Kötü</span>' : '<span class="kirmiziY">Çok kötü</span>'; }
function takimBant(t, alt) { return `<div class="baslikBant"><span class="renk" style="background:linear-gradient(${t.r1} 60%,${t.r2} 60%)"></span><div class="bb"><div class="b1">${esc(t.ad)}</div><div class="b2">${alt || esc(lig(t.lig).ad)}</div></div></div>`; }
function tikBagla() { $$("[data-p]").forEach(r => r.onclick = () => git("oyuncu", +r.dataset.p)); $$("[data-t]").forEach(r => r.onclick = () => git("takim", r.dataset.t)); }

EKRAN.haberler = () => {
  let h = `<h2>Gelen Kutusu</h2>`;
  if (S.kovuldu) h += panel("Görevden alındın", `Üstteki <b>Yeni Takım</b> düğmesiyle başka bir kulübe geçebilirsin.`);
  h += S.haberler.map(x => `<div class="haber ${x.ok ? "" : "yeni"}"><div class="ht">${x.tarih} · ${x.tur}</div><div class="hb">${esc(x.baslik)}</div><div>${x.metin}</div></div>`).join("") || "<p class='soluk'>Mesaj yok.</p>";
  $("#ekran").innerHTML = h; S.haberler.forEach(x => x.ok = true); menuCiz();
};
function oyuncuSatir(p, t, opt = {}) {
  const ort = p.mac ? (p.puanTop / p.mac).toFixed(2) : "-";
  return `<tr class="tik ${t && t.id === S.takimId && opt.vurgu ? "ben" : ""}" data-p="${p.id}"><td class="orta">${p.no || ""}</td><td>${esc(p.ad)}${opt.takim ? `<br><span class="soluk" style="font-size:11px">${esc(t.ad)} · ${esc(lig(t.lig).ad)}</span>` : ""}</td><td>${mevEt(p)} <span class="soluk" style="font-size:11px">${pozYazi(p)}</span></td><td class="orta">${p.yas}</td>
  ${opt.transfer ? `<td class="sariY">${yildiz(p.guc)}</td><td class="sag">${para(deger(p))}</td>` : `<td class="orta">${Math.round(p.kond)}%</td><td class="orta">${moralYazi(p.moral)}</td><td class="orta">${p.mac}</td><td class="orta">${p.gol}</td><td class="orta">${ort}</td><td>${durum(p)}</td>`}</tr>`;
}
function oyuncuTablo(liste, opt = {}) {
  return `<div class="kayan"><table><tr><th>No</th><th>İsim</th><th>Mevki</th><th class="orta">Yaş</th>${opt.transfer ? `<th>Yetenek</th><th class="sag">Değer</th>` : `<th class="orta">Knd</th><th class="orta">Moral</th><th class="orta">M</th><th class="orta">G</th><th class="orta">Ort</th><th></th>`}</tr>${liste.map(([p, t]) => oyuncuSatir(p, t, opt)).join("")}</table></div>`;
}
EKRAN.kadro = () => {
  const t = benim(), l = t.oyuncular.slice().sort((a, b) => MSIRA[grup(a)] - MSIRA[grup(b)] || b.guc - a.guc).map(p => [p, t]);
  $("#ekran").innerHTML = takimBant(t, `Kadro · ${t.oyuncular.length} oyuncu · Ort. yaş ${(t.oyuncular.reduce((a, p) => a + p.yas, 0) / t.oyuncular.length).toFixed(1)}`) + panel("Oyuncular", oyuncuTablo(l)) + `<p class="soluk">Oyuncuya dokunarak profilini aç.</p>`;
  tikBagla();
};
EKRAN.oyuncu = id => {
  const p = oy(id), t = oyTakim(id); if (!p) return EKRAN.kadro();
  const ben = t.id === S.takimId, kl = grup(p) === "K";
  const ozG = (b, l) => `<div class="ozGrup"><div class="og">${b}</div>${l.map(([k, ad]) => `<div class="ozSat"><span>${ad}</span><b class="${ozRenk(p.oz[k])}">${p.oz[k]}</b></div>`).join("")}</div>`;
  const tk = S.takip.includes(id);
  $("#ekran").innerHTML = `<div class="baslikBant"><span class="renk" style="background:linear-gradient(${t.r1} 60%,${t.r2} 60%)"></span><div class="bb"><div class="b1">${p.no ? p.no + ". " : ""}${esc(p.ad)}</div><div class="b2"><a href="#" id="pTk">${esc(t.ad)}</a> · ${pozYazi(p)} · ${p.yas} yaş · ${esc(p.uyruk)} · ${p.boy} cm · ${p.ayak} ayak</div></div><div class="orta"><div class="sariY" style="font-size:15px">${yildiz(p.guc)}</div><div class="soluk" style="font-size:11px">Pot. ${yildiz(p.pot)}</div></div></div>
  ${panel("Özellikler", `<div class="ozler">${kl ? ozG("Kalecilik", OZ.kaleci) + ozG("Zihinsel", OZ.zihinsel) + ozG("Fiziksel", OZ.fiziksel) : ozG("Teknik", OZ.teknik) + ozG("Zihinsel", OZ.zihinsel) + ozG("Fiziksel", OZ.fiziksel)}</div>`)}
  <div class="sira" style="align-items:stretch">
  <div class="kutu">${panel("Sözleşme", `Değer: <b>${para(deger(p))}</b><br>Maaş: ${para(p.maas)} / yıl<br>Sözleşme bitişi: Haziran ${p.soz}${p.satilik ? '<br><span class="sariY">Satış listesinde</span>' : ""}`)}</div>
  <div class="kutu">${panel("Durum", `Kondisyon <div class="bar"><i style="width:${p.kond}%"></i></div>Moral: ${moralYazi(p.moral)}<br>Form: ${p.form.toFixed(1)}<br>${durum(p) || '<span class="yesilY">Oynamaya hazır</span>'}`)}</div>
  <div class="kutu">${panel(`${S.sezonYil}/${String(S.sezonYil + 1).slice(2)} Sezonu`, `Maç: ${p.mac} · Gol: ${p.gol} · Asist: ${p.asist}<br>Ort. puan: ${p.mac ? (p.puanTop / p.mac).toFixed(2) : "-"}<br>Maçın adamı: ${p.mom} · Sarı kart: ${p.sari}`)}</div></div>
  <div class="sira">${ben ? `<button id="bSat">${p.satilik ? "Satış listesinden çıkar" : "Satış listesine koy"}</button><button id="bSoz">Sözleşme uzat</button><button class="kirmizi" id="bSer">Serbest bırak</button>` : `<button class="sari" id="bTek">Transfer teklifi</button><button id="bTkp">${tk ? "Takipten çıkar" : "Takip listesine ekle"}</button>`}<button id="bGeri">Geri</button></div>`;
  $("#bGeri").onclick = () => geri() || git("kadro");
  $("#pTk").onclick = e => { e.preventDefault(); git("takim", t.id); };
  if (ben) {
    $("#bSat").onclick = () => { p.satilik = !p.satilik; kaydet(); ciz(); };
    $("#bSoz").onclick = () => {
      const ym = +(Math.max(p.maas, deger(p) * 0.1) * 1.2).toFixed(2);
      modal("Sözleşme uzatma", `<p>${esc(p.ad)}, 3 yıllık yeni sözleşme için yıllık <b>${para(ym)}</b> istiyor.</p><div class="sira"><button class="sari" id="mE">Kabul</button><button onclick="modalKapat()">Vazgeç</button></div>`);
      $("#mE").onclick = () => { if (p.moral < 30 && R() < 0.6) return bilgi(`${esc(p.ad)} morali düşük olduğu için görüşmeyi reddetti.`); p.maas = ym; p.soz = S.sezonYil + 4; p.moral = kis(p.moral + 10, 0, 100); kaydet(); modalKapat(); ciz(); };
    };
    $("#bSer").onclick = () => {
      const tz = +(p.maas * Math.max(1, p.soz - S.sezonYil) * 0.5).toFixed(2);
      modal("Serbest bırak", `<p>${esc(p.ad)} serbest bırakılırsa ${para(tz)} tazminat ödenir.</p><div class="sira"><button class="kirmizi" id="mE">Serbest bırak</button><button onclick="modalKapat()">Vazgeç</button></div>`);
      $("#mE").onclick = () => { t.oyuncular = t.oyuncular.filter(x => x !== p); OY.delete(p.id); t.bakiye -= tz; kadroDuzelt(t); haberEkle("Kulüp", p.ad + " serbest bırakıldı", `Tazminat: ${para(tz)}.`); kaydet(); modalKapat(); git("kadro"); };
    };
  } else {
    $("#bTek").onclick = () => teklifPenceresi(p, t);
    $("#bTkp").onclick = () => { S.takip = tk ? S.takip.filter(x => x !== id) : S.takip.concat(id); kaydet(); ciz(); };
  }
};
function teklifPenceresi(p, t) {
  const ben = benim(), v = deger(p);
  modal(`${esc(p.ad)} için teklif`, `<p class="soluk">${esc(t.ad)} · Tahmini değer ${para(v)} · Bütçen ${para(ben.bakiye)}${transferAcik() ? "" : '<br><span class="kirmiziY">Transfer dönemi kapalı!</span>'}</p>
  <p>Bonservis (milyon €)<br><input id="tM" type="number" step="0.1" min="0" value="${(v * 1.2).toFixed(1)}"></p><p>Yıllık maaş (milyon €)<br><input id="tW" type="number" step="0.05" min="0" value="${(p.maas * 1.25).toFixed(2)}"></p>
  <div class="sira"><button class="sari" id="tG">Teklif gönder</button><button onclick="modalKapat()">Kapat</button></div><p id="tS"></p>`);
  $("#tG").onclick = () => { const s = teklifYap(p.id, +$("#tM").value, +$("#tW").value); if (s === "TAMAM") { kaydet(); modal("Transfer tamamlandı", `<p>${esc(p.ad)} artık ${esc(ben.ad)} oyuncusu!</p><div class="sira"><button class="sari" onclick="modalKapat();git('kadro')">Kadroya git</button></div>`); } else $("#tS").innerHTML = `<span class="sariY">${s}</span>`; };
}

// ---------- taktik editörü (CM tarzı serbest yerleşim) ----------
function taktikEditor(kap, ctx) {
  // ctx: {t, poz, ilk, yedek, macta, T (maç tarafı), sonra()}
  let secili = null;
  const t = ctx.t;
  const ciz2 = () => {
    const roller = ctx.poz.map((x, i) => rolBul(x, i));
    const presetAd = Object.keys(PRESET).find(k => PRESET[k].every((x, i) => Math.abs(x[0] - ctx.poz[i][0]) < 0.02 && Math.abs(x[1] - ctx.poz[i][1]) < 0.02)) || "Özel";
    const sel = (id, l, v) => `<select id="${id}">${l.map(k => `<option ${k === v ? "selected" : ""}>${k}</option>`).join("")}</select>`;
    const ayar = ctx.macta ? ctx.T : t.taktik;
    const disari = ctx.macta ? [] : t.oyuncular.filter(p => !ctx.ilk.includes(p.id) && !ctx.yedek.includes(p.id)).sort((a, b) => MSIRA[grup(a)] - MSIRA[grup(b)] || b.guc - a.guc);
    const daire = (id, i) => {
      if (!id || ctx.poz[i][1] < 0) return "";
      const p = oy(id), r = roller[i], u = uyum(p, r), c = i === 0 ? "#e0a91c" : t.r1, yc = lum(c) > 150 ? "#13245a" : "#fff";
      return `<div class="oyc ${secili === "s" + i ? "sec" : ""} ${u < 0.9 ? "uyari" : ""}" data-k="s${i}" style="left:${ctx.poz[i][0] * 100}%;top:${(1 - ctx.poz[i][1]) * 100}%"><div class="dz" style="background:${c};color:${yc}">${p.no || i + 1}</div><div class="ad">${esc(soyad(p.ad))}</div><div class="rl">${ROL_AD[r]}${u < 0.9 ? " !" : ""}</div></div>`;
    };
    const sat = (p, k, et, ek) => `<tr class="tik ${secili === k ? "secim" : ""}" data-k="${k}"><td>${et}</td><td>${esc(p.ad)}</td><td>${mevEt(p)}</td><td class="sariY" style="font-size:11px">${yildiz(p.guc)}</td><td class="orta">${Math.round(p.kond)}%</td><td>${ek || durum(p)}</td></tr>`;
    const yd = ctx.yedek.map(oy).filter(Boolean);
    kap.innerHTML = `<div class="sira"><label class="etk">Diziliş${sel("eDiz", Object.keys(PRESET).concat(presetAd === "Özel" ? ["Özel"] : []), presetAd)}</label><label class="etk">Oyun anlayışı${sel("eMen", Object.keys(MENTALITE), ayar.men)}</label><label class="etk">Pres${sel("ePres", Object.keys(PRES), ayar.pres)}</label><label class="etk">Tempo${sel("eTem", Object.keys(TEMPO), ayar.tempo || "Normal")}</label>${ctx.macta ? `<span class="soluk">Değişiklik ${ctx.T.degis}/5</span>` : `<button id="eOto">Otomatik kadro</button>`}</div>
    <p class="soluk" style="margin:2px 0 6px">Oyuncuyu sürükleyerek yerini değiştir. Değişiklik için önce bir oyuncuya, sonra diğerine dokun. Kırmızı isim ve "!" = oyuncu mevkisi dışında.</p>
    <div class="tdzn"><div class="tsol"><div class="tsaha" id="eSaha"><div class="cz orta"></div><div class="cz cember"></div><div class="cz ceza1"></div><div class="cz ceza2"></div><div class="cz kale1"></div><div class="cz kale2"></div>${ctx.ilk.map(daire).join("")}</div></div>
    <div class="tsag"><div class="panel"><div class="pb">İlk 11</div><table>${ctx.ilk.map((id, i) => id ? sat(oy(id), "s" + i, ROL_AD[roller[i]]) : `<tr><td>${ROL_AD[roller[i]]}</td><td class="kirmiziY" colspan="5">${ctx.macta && ctx.T.atilan.has(i) ? "Kırmızı kart" : "Boş"}</td></tr>`).join("")}</table></div>
    <div class="panel"><div class="pb">Yedekler (${yd.length})</div><table>${yd.map((p, j) => sat(p, "y" + p.id, "Y" + (j + 1), ctx.macta && ctx.T.cikan.has(p.id) ? "Oyundan çıktı" : "")).join("") || "<tr><td class='soluk'>Yedek yok</td></tr>"}</table></div>
    ${ctx.macta ? "" : `<div class="panel"><div class="pb">Kadro dışı (${disari.length})</div><table>${disari.map(p => sat(p, "d" + p.id, "")).join("")}</table></div>`}</div></div>`;
    $("#eDiz").onchange = e => { if (e.target.value !== "Özel") { presetUygula(ctx.poz, ctx.ilk, e.target.value); if (!ctx.macta) t.taktik.diz = e.target.value; degisti(); } };
    $("#eMen").onchange = e => { ayar.men = e.target.value; degisti(); };
    $("#ePres").onchange = e => { ayar.pres = e.target.value; degisti(); };
    $("#eTem").onchange = e => { ayar.tempo = e.target.value; degisti(); };
    if (!ctx.macta) $("#eOto").onclick = () => { otoKadro(t); ctx.ilk = t.taktik.ilk; ctx.yedek = t.taktik.yedek; degisti(); };
    $$("tr[data-k]").forEach(el => el.onclick = () => dokun(el.dataset.k));
    // sürükle
    const sh = $("#eSaha");
    $$("#eSaha .oyc").forEach(el => {
      el.onpointerdown = ev => {
        ev.preventDefault(); el.setPointerCapture(ev.pointerId);
        const k = el.dataset.k, i = +k.slice(1), r = sh.getBoundingClientRect(), x0 = ev.clientX, y0 = ev.clientY; let tasindi = false;
        el.onpointermove = m => {
          if (Math.abs(m.clientX - x0) + Math.abs(m.clientY - y0) > 6) tasindi = true;
          if (!tasindi || i === 0) return;
          const x = kis((m.clientX - r.left) / r.width, 0.04, 0.96), y = kis(1 - (m.clientY - r.top) / r.height, 0.1, 0.93);
          el.style.left = x * 100 + "%"; el.style.top = (1 - y) * 100 + "%"; el._p = [x, y];
          el.querySelector(".rl").textContent = ROL_AD[rolBul([x, y], i)];
        };
        el.onpointerup = () => { el.onpointermove = null; el.onpointerup = null; if (tasindi && el._p && i > 0) { ctx.poz[i] = el._p; if (!ctx.macta) t.taktik.diz = "Özel"; degisti(); } else dokun(k); };
      };
    });
  };
  const degisti = () => { if (!ctx.macta) { t.taktik.poz = ctx.poz; t.taktik.ilk = ctx.ilk; t.taktik.yedek = ctx.yedek; kaydet(); } if (ctx.sonra) ctx.sonra(); ciz2(); };
  const idAl = k => k[0] === "s" ? ctx.ilk[+k.slice(1)] : +k.slice(1);
  const dokun = k => {
    if (!secili) { secili = k; return ciz2(); }
    if (secili === k) { secili = null; return ciz2(); }
    const a = secili, b = k; secili = null;
    const ta = a[0], tb = b[0], ia = idAl(a), ib = idAl(b);
    const tip = [ta, tb].sort().join("");
    if (tip === "ss") { const x = +a.slice(1), y = +b.slice(1); [ctx.ilk[x], ctx.ilk[y]] = [ctx.ilk[y], ctx.ilk[x]]; return degisti(); }
    if (tip === "yy" || tip === "dd") return ciz2();
    const [sk, dk] = ta === "s" ? [a, b] : tb === "s" ? [b, a] : ta === "y" ? [a, b] : [b, a];
    const sId = idAl(sk), dId = idAl(dk), giren = oy(dId);
    if (!oynayabilir(giren)) { bilgi("Sakat veya cezalı oyuncu kadroya alınamaz."); return ciz2(); }
    if (ctx.macta) {
      if (sk[0] !== "s") return ciz2();
      const i = +sk.slice(1);
      if (!sId) { bilgi("Kırmızı kart gören oyuncunun yerine oyuncu alınamaz. Dizilişi değiştirerek boşluğu kapatabilirsin."); return ciz2(); }
      if (ctx.T.degis >= 5) { bilgi("Değişiklik hakkın doldu."); return ciz2(); }
      if (ctx.T.cikan.has(dId)) { bilgi("Oyundan çıkan oyuncu geri giremez."); return ciz2(); }
      const cikan = oy(sId);
      if (degistir(ctx.T, sId, dId)) { ctx.ilk = ctx.T.ilk; ctx.yedek = ctx.T.yedek; if (ctx.degisiklik) ctx.degisiklik(cikan, giren); }
      void i; return degisti();
    }
    if (sk[0] === "s") { const i = +sk.slice(1); ctx.ilk[i] = dId; if (dk[0] === "y") { const j = ctx.yedek.indexOf(dId); if (sId) ctx.yedek[j] = sId; else ctx.yedek.splice(j, 1); } }
    else { const j = ctx.yedek.indexOf(sId); ctx.yedek[j] = dId; }
    degisti();
  };
  ciz2();
}
EKRAN.taktik = () => {
  const t = benim(); kadroDuzelt(t);
  $("#ekran").innerHTML = `<h2>Taktik</h2><div id="tEd"></div>`;
  taktikEditor($("#tEd"), { t, poz: t.taktik.poz, ilk: t.taktik.ilk, yedek: t.taktik.yedek, macta: false });
};

// ---------- fikstür / tablo / sonuç / istatistik ----------
let secLig = null;
function ligSecici(cb) { const l = secLig || benim().lig; return `<div class="sekmeler">${S.ligler.map(x => `<button class="${x.id === l ? "secili" : ""}" data-lig="${x.id}">${esc(x.ad)}</button>`).join("")}</div>`; }
function ligBagla() { $$("[data-lig]").forEach(b => b.onclick = () => { secLig = b.dataset.lig; ciz(); }); }
EKRAN.fikstur = () => {
  const t = benim(), l = lig(t.lig);
  const sat = l.fikstur.map((h, i) => {
    const m = h.find(x => x.ev === t.id || x.dep === t.id), d = haftaTarih(i), tr = `${d.getDate()} ${AYLAR[d.getMonth()].slice(0, 3)}`;
    if (!m) return `<tr class="soluk"><td>${i + 1}</td><td>${tr}</td><td></td><td>Bay</td><td></td></tr>`;
    const ev = m.ev === t.id, rk = takim(ev ? m.dep : m.ev); let sk = "", c = "";
    if (m.s) { const [a, b] = ev ? m.s : [m.s[1], m.s[0]]; sk = `${m.s[0]} - ${m.s[1]}`; c = a > b ? "yesilY" : a < b ? "kirmiziY" : "sariY"; }
    return `<tr class="tik ${i === S.hafta ? "ben" : ""}" data-h="${i}"><td>${i + 1}</td><td>${tr}</td><td>${ev ? "E" : "D"}</td><td>${esc(rk.ad)}</td><td class="orta ${c}"><b>${sk}</b></td></tr>`;
  }).join("");
  $("#ekran").innerHTML = takimBant(t, `Fikstür ${S.sezonYil}/${S.sezonYil + 1} · ${esc(l.ad)}`) + panel("Maçlar", `<table><tr><th>H</th><th>Tarih</th><th>E/D</th><th>Rakip</th><th class="orta">Skor</th></tr>${sat}</table>`);
  $$("tr[data-h]").forEach(r => r.onclick = () => haftaPenceresi(t.lig, +r.dataset.h));
};
function haftaPenceresi(lid, h) {
  const l = lig(lid);
  const sat = l.fikstur[h].map(m => `<tr class="${m.ev === S.takimId || m.dep === S.takimId ? "ben" : ""}"><td>${esc(takim(m.ev).ad)}</td><td class="orta"><b>${m.s ? m.s[0] + " - " + m.s[1] : "v"}</b></td><td class="sag">${esc(takim(m.dep).ad)}</td></tr>${m.g && (m.g.ev.length || m.g.dep.length) ? `<tr><td class="soluk" style="font-size:11px">${m.g.ev.join(", ")}</td><td></td><td class="soluk sag" style="font-size:11px">${m.g.dep.join(", ")}</td></tr>` : ""}`).join("");
  modal(`${esc(l.ad)} · ${h + 1}. Hafta`, `<table>${sat || "<tr><td>Bu hafta maç yok</td></tr>"}</table><div class="sira"><button onclick="modalKapat()">Kapat</button></div>`);
}
function tabloHtml(lid, kisa) {
  const tb = tablo(lid), n = tb.length, tr = lid === "TR1", tr2 = lid === "TR2";
  return `<div class="kayan"><table><tr><th>#</th><th>Takım</th><th class="orta">O</th>${kisa ? "" : `<th class="orta">G</th><th class="orta">B</th><th class="orta">M</th><th class="orta">AG</th><th class="orta">YG</th>`}<th class="orta">Av</th><th class="orta">P</th>${kisa ? "" : "<th>Form</th>"}</tr>` + tb.map((r, i) => {
    const t = takim(r.id), sol = i === 0 ? "#ffe14d" : tr2 ? (i < 2 ? "#7ef07e" : i < 6 ? "#7fb2ff" : i >= n - 4 ? "#ff7070" : "") : (i < 4 ? "#7fb2ff" : (tr || true) && i >= n - 3 ? "#ff7070" : "");
    return `<tr class="tik ${r.id === S.takimId ? "ben" : ""}" data-t="${r.id}"><td style="border-left:4px solid ${sol || "transparent"}">${i + 1}</td><td><span class="renk" style="width:7px;height:13px;background:${t.r1}"></span> ${esc(kisa ? t.kisa : t.ad)}</td><td class="orta">${r.o}</td>${kisa ? "" : `<td class="orta">${r.g}</td><td class="orta">${r.b}</td><td class="orta">${r.m}</td><td class="orta">${r.ag}</td><td class="orta">${r.yg}</td>`}<td class="orta">${r.av > 0 ? "+" : ""}${r.av}</td><td class="orta"><b>${r.p}</b></td>${kisa ? "" : `<td style="font-size:11px;letter-spacing:1px">${r.form.map(f => `<span class="${f === "G" ? "yesilY" : f === "M" ? "kirmiziY" : "sariY"}">${f}</span>`).join("")}</td>`}</tr>`;
  }).join("") + `</table></div>`;
}
EKRAN.tablo = () => {
  const l = secLig || benim().lig;
  $("#ekran").innerHTML = `<h2>Puan Durumu</h2>${ligSecici()}${panel(esc(lig(l).ad) + ` ${S.sezonYil}/${String(S.sezonYil + 1).slice(2)}`, tabloHtml(l, window.innerWidth < 520))}<p class="soluk">${l === "TR1" ? "Sarı: şampiyon · Mavi: Avrupa · Kırmızı: 1. Lig'e düşer" : l === "TR2" ? "Yeşil: Süper Lig'e çıkar · Mavi: play-off · Kırmızı: düşme hattı" : "Sarı: şampiyon · Mavi: Avrupa · Kırmızı: düşme hattı"}</p>`;
  ligBagla(); tikBagla();
};
EKRAN.sonuclar = () => {
  const l = secLig || benim().lig, L = lig(l), h = Math.min(S.hafta, SEZON_HAFTA - 1), son = L.fikstur.slice(0, h + 1).map((x, i) => [x, i]).filter(([x]) => x.some(m => m.s)).pop();
  const goster = son ? son[1] : 0;
  $("#ekran").innerHTML = `<h2>Sonuçlar</h2>${ligSecici()}<div class="sira"><select id="sH">${L.fikstur.map((x, i) => `<option value="${i}" ${i === goster ? "selected" : ""}>${i + 1}. hafta${x.length ? "" : " (maç yok)"}</option>`).join("")}</select></div><div id="sS"></div>`;
  const doldur = hh => { $("#sS").innerHTML = panel(`${esc(L.ad)} · ${hh + 1}. hafta`, `<table>${L.fikstur[hh].map(m => `<tr class="${m.ev === S.takimId || m.dep === S.takimId ? "ben" : ""}"><td>${esc(takim(m.ev).ad)}</td><td class="orta"><b>${m.s ? m.s[0] + " - " + m.s[1] : "v"}</b></td><td class="sag">${esc(takim(m.dep).ad)}</td></tr>${m.g && (m.g.ev.length || m.g.dep.length) ? `<tr><td class="soluk" style="font-size:11px">${m.g.ev.join(", ")}</td><td></td><td class="soluk sag" style="font-size:11px">${m.g.dep.join(", ")}</td></tr>` : ""}`).join("") || "<tr><td>Maç yok</td></tr>"}</table>`); };
  $("#sH").onchange = e => doldur(+e.target.value); doldur(goster); ligBagla();
};
EKRAN.istatistik = () => {
  const l = secLig || benim().lig, oyl = ligTakimlari(l).flatMap(t => t.oyuncular.map(p => [p, t]));
  const enaz = Math.max(1, Math.floor(S.hafta / 3));
  const liste = (srt, val, n, fmt) => `<table>${oyl.filter(x => val(x[0]) > 0).sort(srt).slice(0, n).map(([p, t], i) => `<tr class="tik ${t.id === S.takimId ? "ben" : ""}" data-p="${p.id}"><td>${i + 1}</td><td>${esc(p.ad)} <span class="soluk" style="font-size:11px">${esc(t.ad)}</span></td><td class="sag"><b>${fmt ? fmt(val(p)) : val(p)}</b></td></tr>`).join("") || "<tr><td class='soluk'>Henüz veri yok</td></tr>"}</table>`;
  $("#ekran").innerHTML = `<h2>İstatistikler</h2>${ligSecici()}<div class="sira" style="align-items:flex-start"><div class="kutu">${panel("Gol Krallığı", liste((a, b) => b[0].gol - a[0].gol || a[0].mac - b[0].mac, p => p.gol, 15))}</div>
  <div class="kutu">${panel("Asist", liste((a, b) => b[0].asist - a[0].asist, p => p.asist, 10))}${panel(`Ortalama Puan (en az ${enaz} maç)`, liste((a, b) => b[0].puanTop / Math.max(1, b[0].mac) - a[0].puanTop / Math.max(1, a[0].mac), p => p.mac >= enaz ? p.puanTop / p.mac : 0, 10, v => v.toFixed(2)))}${panel("Maçın Adamı", liste((a, b) => b[0].mom - a[0].mom, p => p.mom, 8))}</div></div>
  ${S.gecmis.length ? panel("Geçmiş Sezonlar", `<div class="kayan"><table><tr><th>Sezon</th><th>Lig</th><th>Şampiyon</th><th>Gol Kralı</th></tr>${S.gecmis.slice().reverse().map(k => `<tr><td>${k.sezon}</td><td>${esc(k.lig)}</td><td>${esc(k.sampiyon)}</td><td>${esc(k.golKrali)}</td></tr>`).join("")}</table></div>`) : ""}
  ${S.kupalar.length ? panel("Kupaların", S.kupalar.map(esc).join("<br>")) : ""}`;
  ligBagla(); tikBagla();
};

// ---------- transfer ----------
let arama = { ad: "", lig: "", mev: "", yas: "", deger: "", guc: "" };
EKRAN.transfer = () => {
  const ben = benim(), tek = S.teklifler.filter(x => oyTakim(x.pid) === ben);
  const sel = (id, l, v) => `<select id="${id}">${l.map(([k, a]) => `<option value="${k}" ${k === v ? "selected" : ""}>${a}</option>`).join("")}</select>`;
  let h = `<h2>Transfer</h2>${panel("Durum", `${transferAcik() ? '<b class="yesilY">Transfer dönemi açık</b>' : '<b class="kirmiziY">Transfer dönemi kapalı</b> (açık: 1-4. ve 19-22. haftalar)'} · Bütçe: <b>${para(ben.bakiye)}</b> · Kadro: ${ben.oyuncular.length}/36`)}`;
  if (tek.length) h += panel("Gelen Teklifler", `<table>${tek.map(x => { const p = oy(x.pid); return `<tr><td>${esc(p.ad)}<br><span class="soluk">${esc(takim(x.al).ad)}</span></td><td class="sag">${para(x.miktar)}</td><td class="sag"><button class="kucuk sari" data-ka="${x.id}">Kabul</button> <button class="kucuk" data-re="${x.id}">Ret</button></td></tr>`; }).join("")}</table>`);
  if (S.takip.length) h += panel("Takip Listesi", oyuncuTablo(S.takip.filter(id => OY.has(id)).map(id => [oy(id), oyTakim(id)]), { takim: true, transfer: true }));
  h += panel("Oyuncu Ara", `<div class="sira"><input id="aAd" placeholder="İsim" value="${esc(arama.ad)}" style="flex:2;min-width:120px">${sel("aLig", [["", "Tüm ligler"]].concat(S.ligler.map(l => [l.id, l.ad])), arama.lig)}${sel("aMev", [["", "Tüm mevkiler"], ["K", "Kaleci"], ["D", "Defans"], ["OS", "Orta saha"], ["F", "Forvet"]], arama.mev)}${sel("aYas", [["", "Her yaş"], ["21", "21 ve altı"], ["24", "24 ve altı"], ["29", "29 ve altı"]], arama.yas)}${sel("aDeg", [["", "Her değer"], ["1", "€1M altı"], ["5", "€5M altı"], ["15", "€15M altı"], ["40", "€40M altı"]], arama.deger)}${sel("aGuc", [["", "Her yetenek"], ["65", "★★½ ve üstü"], ["72", "★★★ ve üstü"], ["78", "★★★★ ve üstü"], ["83", "★★★★½ ve üstü"]], arama.guc)}<button class="sari" id="aB">Ara</button></div><div id="aS"></div>`);
  $("#ekran").innerHTML = h;
  $$("[data-ka]").forEach(b => b.onclick = () => { teklifYanit(+b.dataset.ka, true); kaydet(); ciz(); });
  $$("[data-re]").forEach(b => b.onclick = () => { teklifYanit(+b.dataset.re, false); kaydet(); ciz(); });
  const ara = () => {
    arama = { ad: $("#aAd").value.trim(), lig: $("#aLig").value, mev: $("#aMev").value, yas: $("#aYas").value, deger: $("#aDeg").value, guc: $("#aGuc").value };
    const q = arama.ad.toLocaleLowerCase("tr"), l = [];
    OY.forEach(({ p, t }) => { if (t === ben) return; if (q && !p.ad.toLocaleLowerCase("tr").includes(q)) return; if (arama.lig && t.lig !== arama.lig) return; if (arama.mev && grup(p) !== arama.mev) return; if (arama.yas && p.yas > +arama.yas) return; if (arama.guc && p.guc < +arama.guc) return; if (arama.deger && deger(p) > +arama.deger) return; l.push([p, t]); });
    l.sort((a, b) => b[0].guc - a[0].guc);
    $("#aS").innerHTML = l.length ? `<p class="soluk">${l.length} oyuncu bulundu${l.length > 80 ? " (ilk 80)" : ""}</p>` + oyuncuTablo(l.slice(0, 80), { takim: true, transfer: true }) : `<p class="soluk">Sonuç yok.</p>`;
    tikBagla();
  };
  $("#aB").onclick = ara; tikBagla(); ara();
};
EKRAN.kulup = () => {
  const t = benim(), sira = tablo(t.lig).findIndex(x => x.id === t.id) + 1, maas = t.oyuncular.reduce((x, p) => x + p.maas, 0);
  $("#ekran").innerHTML = takimBant(t) + panel("Kulüp", `Şehir: ${esc(t.sehir) || "-"}<br>Stadyum: ${esc(t.stad) || "-"}${t.kap ? ` (${Number(t.kap).toLocaleString("tr")} kişilik)` : ""}<br>Teknik direktör: ${esc(S.menajer)} <span class="soluk">(gerçekte: ${esc(t.td) || "-"})</span>`)
    + panel("Yönetim", `Lig: ${esc(lig(t.lig).ad)}<br>Sezon hedefi: <b>${hedefYazi(t.hedef)}</b><br>Şu anki sıra: <b>${sira}.</b><br>Yönetim güveni<div class="bar"><i style="width:${S.guven}%;background:${S.guven > 50 ? "#3ec43e" : S.guven > 25 ? "#f1c623" : "#e04545"}"></i></div>`)
    + panel("Finans", `Transfer bütçesi: <b>${para(t.bakiye)}</b><br>Yıllık maaş gideri: ${para(maas)}<br>Kadro değeri: ${para(t.oyuncular.reduce((x, p) => x + deger(p), 0))}`);
};
EKRAN.takimlar = () => {
  const l = secLig || benim().lig;
  $("#ekran").innerHTML = `<h2>Ülkeler & Kulüpler</h2>${ligSecici()}<div class="takimIzgara">${ligTakimlari(l).sort((a, b) => a.ad.localeCompare(b.ad, "tr")).map(t => `<button data-t="${t.id}"><span class="renk" style="background:linear-gradient(${t.r1} 55%,${t.r2} 55%)"></span>${esc(t.ad)}</button>`).join("")}</div>`;
  ligBagla(); tikBagla();
};
EKRAN.takim = id => {
  const t = takim(id) || benim(), l = t.oyuncular.slice().sort((a, b) => MSIRA[grup(a)] - MSIRA[grup(b)] || b.guc - a.guc).map(p => [p, t]);
  const sira = tablo(t.lig).findIndex(x => x.id === t.id) + 1;
  $("#ekran").innerHTML = takimBant(t, `${esc(lig(t.lig).ad)} · ${sira}. sıra · TD: ${t.id === S.takimId ? esc(S.menajer) : esc(t.td) || "-"} · ${esc(t.stad)}`) + panel(`Kadro (${t.oyuncular.length}) · Diziliş ${esc(t.taktik.diz)}`, oyuncuTablo(l, { transfer: true }));
  tikBagla();
};
EKRAN.oyun = () => {
  $("#ekran").innerHTML = `<h2>Oyun Seçenekleri</h2>${panel("Kayıt", `Oyun her hafta otomatik kaydedilir.<div class="sira"><button id="oK">Şimdi kaydet</button><button class="kirmizi" id="oY">Yeni oyun</button></div>`)}
  ${panel("Maç", `Maç gösterimi <select id="oM">${[["tam", "Tam maç"], ["onemli", "Önemli anlar"], ["sonuc", "Sadece sonuç"]].map(([v, a]) => `<option value="${v}" ${S.mod === v ? "selected" : ""}>${a}</option>`).join("")}</select> &nbsp; Hız <select id="oH">${[[0.5, "Yavaş"], [1, "Normal"], [2, "Hızlı"], [4, "Çok hızlı"]].map(([v, a]) => `<option value="${v}" ${S.hiz == v ? "selected" : ""}>${a}</option>`).join("")}</select>`)}
  ${panel("Hakkında", `<span class="soluk">Menajer 03/04, Championship Manager 03/04'ten esinlenmiş bağımsız bir hayran oyunudur. Kadrolar Wikipedia'dan (Aralık 2026) derlenmiş, oyuncu özellikleri EA FC 26 açık veri setinden (ismailoksuz/EAFC26-DataHub) uyarlanmıştır. Veri setinde olmayan oyuncuların özellikleri tahminidir.</span>`)}`;
  $("#oK").onclick = () => { kaydet(); bilgi("Kaydedildi."); };
  $("#oY").onclick = () => { modal("Yeni oyun", `<p>Mevcut kariyer silinecek. Emin misin?</p><div class="sira"><button class="kirmizi" id="mE">Sil ve yeni oyun</button><button onclick="modalKapat()">Vazgeç</button></div>`); $("#mE").onclick = () => { DEPO.sil(); location.reload(); }; };
  $("#oM").onchange = e => { S.mod = e.target.value; kaydet(); };
  $("#oH").onchange = e => { S.hiz = +e.target.value; kaydet(); };
};

// ================= maç günü =================
function devam() {
  if (!S) return; modalKapat();
  if (S.kovuldu) return takimSecEkrani(true);
  if (S.sezonBitti) { yeniSezon(); return git("haberler"); }
  const m = buHaftaMac();
  if (m && !m.s) return git("macOnu");
  haftaIlerle(); git("haberler");
}
EKRAN.macOnu = () => {
  const m = buHaftaMac(); if (!m) return EKRAN.haberler();
  const ev = takim(m.ev), dep = takim(m.dep), ben = benim(), rk = m.ev === ben.id ? dep : ev;
  kadroDuzelt(ben);
  const eksik = ben.oyuncular.filter(p => !oynayabilir(p));
  const rSira = tablo(rk.lig).findIndex(x => x.id === rk.id) + 1;
  const rEn = rk.oyuncular.slice().sort((a, b) => b.guc - a.guc).slice(0, 3);
  $("#ekran").innerHTML = `<h2>Maç Günü · ${esc(lig(ben.lig).ad)} ${S.hafta + 1}. Hafta</h2>
  <div class="skorBant"><div class="sk ev"><span class="n">${esc(ev.ad)}</span></div><div class="sk dep"><span class="n" style="text-align:right">${esc(dep.ad)}</span></div></div>
  ${panel("Maç öncesi", `Stadyum: ${esc(ev.stad) || "-"}<br>Rakip: <a href="#" id="rk">${esc(rk.ad)}</a> · ${rSira}. sırada · Form: ${rk.puan.form.join(" ") || "-"} · Diziliş: ${esc(rk.taktik.diz)}<br>Dikkat: ${rEn.map(p => esc(p.ad)).join(", ")}<br>Senin taktiğin: <b>${esc(ben.taktik.diz)}</b> · ${ben.taktik.men} · Pres ${ben.taktik.pres}${eksik.length ? `<br><span class="kirmiziY">Eksikler: ${eksik.map(p => esc(p.ad) + (p.sakat ? " (sakat)" : " (cezalı)")).join(", ")}</span>` : ""}`)}
  ${panel("İlk 11", ben.taktik.ilk.map((id, i) => { const p = id && oy(id); return `<b>${ROL_AD[rolBul(ben.taktik.poz[i], i)]}</b> ${p ? esc(p.ad) + ` <span class="soluk">${Math.round(p.kond)}%</span>` : "<span class='kirmiziY'>BOŞ</span>"}`; }).join("<br>"))}
  <div class="sira"><button class="sari" id="mB">Maça çık</button><button id="mT">Taktiği düzenle</button><select id="mM">${[["tam", "Tam maç"], ["onemli", "Önemli anlar"], ["sonuc", "Sadece sonuç"]].map(([v, a]) => `<option value="${v}" ${S.mod === v ? "selected" : ""}>${a}</option>`).join("")}</select></div>`;
  $("#rk").onclick = e => { e.preventDefault(); git("takim", rk.id); };
  $("#mT").onclick = () => git("taktik");
  $("#mM").onchange = e => { S.mod = e.target.value; };
  $("#mB").onclick = () => macBaslat();
};

// ---------- canlı maç + 2D saha ----------
let C = null; // canlı maç durumu
function macBaslat() {
  const m = buHaftaMac(), ev = takim(m.ev), dep = takim(m.dep);
  cezalariBaslat();
  [ev, dep].forEach(t => { if (t.id !== S.takimId) otoKadro(t); });
  const M = macHazirla(ev, dep);
  const benT = m.ev === S.takimId ? M.ev : M.dep;
  const diger = digerMaclar(m); // aynı haftanın diğer maçları (canlı skorlar için önceden hesaplanır)
  C = { M, m, benT, rakT: benT === M.ev ? M.dep : M.ev, dur: false, sekme: "saha", diger, son: null, anim: null, raf: null, bitti: false, yazi: { m: "Maç başlıyor...", c: "" } };
  aktif = { ekran: "mac", arg: null };
  macEkrani();
  C.anim = animKur();
  yaz({ y: `${ev.ad} - ${dep.ad} maçı başladı! (${ev.stad || "stadyum"})` });
  if (S.mod === "sonuc") { while (!M.bitecek) { macAdimCanli(true); } return macSonu(); }
  dakikaBaslat(); C.raf = requestAnimationFrame(cizDongu);
}
function macEkrani() {
  const M = C.M;
  $("#ekran").innerHTML = `<div class="mac"><div class="macSol"><div class="yari" id="cYari">1. Yarı</div><div class="dakika" id="cDk">0</div>
  <button id="cDur">Duraklat</button><button id="cTak">Taktik</button><button id="cHiz">Hız x${S.hiz}</button><button id="cMod">${S.mod === "tam" ? "Tam maç" : "Önemli anlar"}</button></div>
  <div class="macAna"><div class="skorBant"><div class="sk ev"><span class="n">${esc(M.ev.t.ad)}</span><span class="gk" id="cG1">0</span></div><div class="sk dep"><span class="gk" id="cG2">0</span><span class="n" style="text-align:right">${esc(M.dep.t.ad)}</span></div></div>
  <div class="msek">${[["genel", "Genel"], ["ist", "İstatistik"], ["saha", "2D Saha"], ["puan", "Puanlar"], ["anl", "Anlatım"], ["diger", "Diğer Maçlar"]].map(([k, a]) => `<button data-s="${k}" class="${C.sekme === k ? "secili" : ""}">${a}</button>`).join("")}</div>
  <div id="cIc"></div><div class="anlatimBar" id="cBar">Maç başlıyor...</div><div class="sira" id="cSonBtn"></div></div></div>`;
  $$(".msek button").forEach(b => b.onclick = () => { C.sekme = b.dataset.s; $$(".msek button").forEach(x => x.classList.toggle("secili", x === b)); sekmeCiz(); });
  $("#cDur").onclick = () => { C.dur = !C.dur; $("#cDur").textContent = C.dur ? "Devam" : "Duraklat"; if (!C.dur) C.anim.t0 = performance.now() - C.anim.ilerleme * C.anim.sure; };
  $("#cTak").onclick = () => macTaktik();
  $("#cHiz").onclick = () => { const l = [0.5, 1, 2, 4]; S.hiz = l[(l.indexOf(S.hiz) + 1) % l.length] || 1; $("#cHiz").textContent = "Hız x" + S.hiz; };
  $("#cMod").onclick = () => { S.mod = S.mod === "tam" ? "onemli" : "tam"; $("#cMod").textContent = S.mod === "tam" ? "Tam maç" : "Önemli anlar"; };
  sekmeCiz();
}
function sekmeCiz() {
  const ic = $("#cIc"); if (!ic) return; const M = C.M;
  if (C.sekme === "saha") { ic.innerHTML = `<div id="sahaKap"><canvas id="saha2d" width="1050" height="680"></canvas></div>`; return; }
  if (C.sekme === "genel") {
    const gl = T => T.golcu.map(g => `${esc(g.ad)} ${g.dk}'`).join("<br>") || "-";
    const kr = T => T.kart.map(k => `<span class="${k.tur === "K" ? "kirmiziY" : "sariY"}">■</span> ${esc(oy(k.id).ad)} ${k.dk}'`).join("<br>") || "-";
    ic.innerHTML = panel("Goller", `<div class="sira" style="align-items:flex-start"><div class="kutu">${gl(M.ev)}</div><div class="kutu sag">${gl(M.dep)}</div></div>`) + panel("Kartlar", `<div class="sira" style="align-items:flex-start"><div class="kutu">${kr(M.ev)}</div><div class="kutu sag">${kr(M.dep)}</div></div>`) + panel("Bilgi", `${esc(M.ev.t.stad || "")} · Taktik: ${esc(M.ev.t.kisa)} ${M.ev.men} / ${esc(M.dep.t.kisa)} ${M.dep.men}`);
  } else if (C.sekme === "ist") {
    const top = Math.round(M.top[0] / Math.max(0.01, M.top[0] + M.top[1]) * 100) || 50;
    const st = (ad, a, b) => { const t = a + b || 1; return `<div class="stSat"><span class="sd">${a}</span><span class="sl">${ad}<div class="stBar"><i style="width:${a / t * 100}%;background:${M.ev.t.r1 === "#FFFFFF" ? "#5b84d8" : M.ev.t.r1}"></i><i style="width:${b / t * 100}%;background:#e8e8e8"></i></div></span><span class="sd">${b}</span></div>`; };
    const k = T => T.kart.filter(x => x.tur === "S").length, kk = T => T.kart.filter(x => x.tur === "K").length;
    ic.innerHTML = panel("Maç İstatistikleri", st("Topa sahip olma %", top, 100 - top) + st("Şut", M.ev.sut, M.dep.sut) + st("İsabetli şut", M.ev.isabet, M.dep.isabet) + st("Korner", M.ev.korner, M.dep.korner) + st("Faul", M.ev.faul, M.dep.faul) + st("Ofsayt", M.ev.ofsayt, M.dep.ofsayt) + st("Sarı kart", k(M.ev), k(M.dep)) + st("Kırmızı kart", kk(M.ev), kk(M.dep)));
  } else if (C.sekme === "puan") {
    const l = T => `<table>${Object.entries(T.puan).map(([id, v]) => [oy(+id), v]).filter(x => x[0]).sort((a, b) => b[1] - a[1]).map(([p, v]) => `<tr><td>${esc(p.ad)}${T.ilk.includes(p.id) ? "" : ' <span class="soluk">(çıktı)</span>'}</td><td class="orta">${Math.round(p.kond)}%</td><td class="sag ${v >= 7.5 ? "yesilY" : v < 6 ? "kirmiziY" : ""}"><b>${v.toFixed(1)}</b></td></tr>`).join("")}</table>`;
    ic.innerHTML = `<div class="sira" style="align-items:flex-start"><div class="kutu">${panel(esc(M.ev.t.ad), l(M.ev))}</div><div class="kutu">${panel(esc(M.dep.t.ad), l(M.dep))}</div></div>`;
  } else if (C.sekme === "anl") {
    ic.innerHTML = panel("Anlatım", `<div style="max-height:52vh;overflow-y:auto">${M.olaylar.slice().reverse().map(o => `<div class="${o.c === "gol" ? "sariY" : o.c === "kirmizi" ? "kirmiziY" : ""}" style="padding:2px 0"><b>${o.dk}'</b> ${esc(o.y)}</div>`).join("")}</div>`);
  } else if (C.sekme === "diger") {
    const sk = d => { let a = 0, b = 0; d.goller.forEach(([tr, dk]) => { if (dkSayi(dk) <= dkSayiM(M)) tr === "ev" ? a++ : b++; }); return `${a} - ${b}`; };
    ic.innerHTML = panel(`${esc(lig(C.benT.t.lig).ad)} · Canlı skorlar`, `<table>${C.diger.map(d => `<tr><td>${esc(takim(d.m.ev).ad)}</td><td class="orta"><b>${C.bitti ? d.m.s.join(" - ") : sk(d)}</b></td><td class="sag">${esc(takim(d.m.dep).ad)}</td></tr>`).join("") || "<tr><td>Başka maç yok</td></tr>"}</table>`);
  }
}
function dkSayi(s) { s = String(s); if (s.startsWith("45+")) return 45 + +s.slice(3) * 0.01; if (s.startsWith("90+")) return 90 + +s.slice(3) * 0.01; return +s; }
function dkSayiM(M) { return M.yari === 1 && M.dk > 45 ? 45 + (M.dk - 45) * 0.01 : M.yari === 2 && M.dk > 90 ? 90 + (M.dk - 90) * 0.01 : M.dk; }
function yaz(o) {
  C.yazi = { m: (o.dk ? o.dk + "' " : "") + o.y, c: o.c || "" };
  const b = $("#cBar"); if (b) { b.textContent = C.yazi.m; b.className = "anlatimBar " + (o.c === "gol" ? "gol" : o.c === "kirmizi" ? "kirmizi" : o.c === "kart" ? "kart" : ""); }
}
function macAdimCanli(sessiz) {
  const M = C.M;
  const O = macAdim(M).concat(aiDegisiklik(M, C.rakT));
  if (sessiz) aiDegisiklik(M, C.benT).forEach(o => O.push(o));
  return O;
}
function ustGuncelle() {
  const M = C.M; if (!$("#cDk")) return;
  $("#cDk").textContent = dkYazi(M); $("#cYari").textContent = M.yari === 1 ? "1. Yarı" : "2. Yarı";
  $("#cG1").textContent = M.ev.gol; $("#cG2").textContent = M.dep.gol;
}
function dakikaBaslat() {
  const M = C.M;
  if (M.bitecek) return macSonu();
  const O = macAdimCanli(false);
  const A = C.anim; A.olaylar = O.slice(); A.goster = O.filter(o => !o.z || o.z < 0.3);
  A.goster.forEach(yaz);
  ustGuncelle();
  const onemli = M.anim.tur === "gol" || M.anim.tur === "kurtar" || M.anim.tur === "aut" || O.some(o => o.c);
  const temel = S.mod === "tam" || onemli ? 1500 : 110;
  A.sure = temel / (S.hiz || 1); A.t0 = performance.now(); A.ilerleme = 0;
  animDakika();
  if (C.sekme !== "saha") sekmeCiz();
  // benim oyuncum sakatlandı veya kırmızı kart → durdur ve taktik ekranını öner
  const benTr = C.benT === M.ev ? "ev" : "dep";
  if (O.some(o => (o.sakat === benTr) || (o.kirmizi === benTr))) { C.dur = true; $("#cDur").textContent = "Devam"; C.bekleyen = O.some(o => o.kirmizi === benTr) ? "kirmizi" : "sakat"; }
  if (M.devre) { M.devre = false; C.devreArasi = true; }
}
function cizDongu(now) {
  if (!C || aktif.ekran !== "mac") return;
  const A = C.anim;
  if (!C.dur && !C.bitti) {
    A.ilerleme = Math.min(1, (now - A.t0) / A.sure);
    (A.olaylar || []).forEach(o => { if (o.z && !o._g && A.ilerleme >= o.z) { o._g = true; yaz(o); } });
    if (A.ilerleme >= 1) {
      (A.olaylar || []).forEach(o => { if (o.z && !o._g) { o._g = true; yaz(o); } });
      if (C.bekleyen) { const b = C.bekleyen; C.bekleyen = null; macTaktik(b === "kirmizi" ? "Oyuncun kırmızı kart gördü! Dizilişi değiştirerek boşluğu kapatabilirsin." : "Oyuncun sakatlandı! Değişiklik yapabilirsin."); }
      else if (C.devreArasi) { C.devreArasi = false; C.dur = true; $("#cDur").textContent = "Devam"; devreArasi(); }
      else dakikaBaslat();
    }
  }
  if (C.sekme === "saha") sahaCiz(now);
  C.raf = requestAnimationFrame(cizDongu);
}
// --- 2D animasyon ---
function animKur() { return { top: [0.5, 0.5], sahip: null, oyuncu: { ev: [], dep: [] }, kare: [], ilerleme: 0, sure: 1000, t0: performance.now(), olaylar: [] }; }
function oyKonum(tr, i) { const p = C.anim.oyuncu[tr][i]; return p ? p.slice() : [0.5, 0.5]; }
function hedefKonum(tr, i, topL) {
  const M = C.M, T = tr === "ev" ? M.ev : M.dep, pz = T.poz[i]; if (!pz || pz[1] < 0) return null;
  const yon = tr === "ev" ? 1 : -1, topOwn = tr === "ev" ? topL[0] : 1 - topL[0];
  const bizde = M.anim && M.anim.taraf === tr;
  let derin;
  if (i === 0) derin = 0.03 + topOwn * 0.06;
  else derin = kis(pz[1] * 0.55 + 0.06 + topOwn * 0.38 + (bizde ? 0.05 : -0.03), 0.04, 0.97);
  let gen = pz[0] + ((tr === "ev" ? topL[1] : 1 - topL[1]) - pz[0]) * 0.22;
  gen += (tr === "ev" ? -0.035 : 0.035);
  const L = tr === "ev" ? derin : 1 - derin, W = tr === "ev" ? gen : 1 - gen;
  void yon; return [L, W];
}
function animDakika() {
  // dakikanın anahtar karelerini kur: top kimden kime gidiyor
  const M = C.M, A = C.anim, an = M.anim, tr = an.taraf, T = tr === "ev" ? M.ev : M.dep, D = tr === "ev" ? M.dep : M.ev;
  const idx = id => T.ilk.indexOf(id);
  const kare = [];
  const bas = A.sahip && A.sahip.tr === tr && T.ilk[A.sahip.i] ? A.sahip : null;
  if (bas) kare.push({ t: 0, tr, i: bas.i });
  else { const ilk = an.zincir.length ? idx(an.zincir[0]) : 5; kare.push({ t: 0, sabit: A.top.slice() }); if (ilk >= 0) kare.push({ t: 0.15, tr, i: ilk }); }
  const z = an.zincir.map(idx).filter(i => i >= 0);
  const adim = (an.tur === "pas" ? 0.85 : 0.6) / Math.max(1, z.length);
  z.forEach((i, k) => { if (!kare.length || kare[kare.length - 1].i !== i) kare.push({ t: 0.15 + adim * (k + 1), tr, i }); });
  const kaleL = tr === "ev" ? 1 : 0;
  if (an.sutcu) {
    const si = idx(an.sutcu); if (si >= 0) kare.push({ t: 0.66, tr, i: si, ileri: true });
    const kl = 0;
    if (an.tur === "gol") kare.push({ t: 0.8, sabit: [kaleL + (tr === "ev" ? 0.012 : -0.012), 0.5 + (R() - 0.5) * 0.08] });
    else if (an.tur === "kurtar") kare.push({ t: 0.8, tr: tr === "ev" ? "dep" : "ev", i: kl });
    else kare.push({ t: 0.8, sabit: [kaleL + (tr === "ev" ? 0.02 : -0.02), 0.5 + (R() < 0.5 ? -1 : 1) * (0.1 + R() * 0.12)] });
    kare.push({ t: 1, sabit: null, sonra: an.tur });
  } else if (an.tur === "kes" && an.kesen) {
    const ki = D.ilk.indexOf(an.kesen); if (ki >= 0) kare.push({ t: 0.85, tr: tr === "ev" ? "dep" : "ev", i: ki });
  }
  A.kare = kare;
  A.sonGol = an.tur === "gol";
}
function karePoz(k) {
  if (k.sabit) return k.sabit;
  if (k.sabit === null) return null;
  const p = oyKonum(k.tr, k.i);
  if (k.ileri) { const L = k.tr === "ev" ? Math.max(p[0], 0.78) : Math.min(p[0], 0.22); return [L, p[1]]; }
  return p;
}
function animGuncelle() {
  const A = C.anim, M = C.M, pr = A.ilerleme, kare = A.kare;
  // top pozisyonu
  let k = 0; while (k < kare.length - 1 && kare[k + 1].t <= pr) k++;
  const a = kare[k], b = kare[k + 1];
  let top;
  if (!b || b.sabit === null) { top = karePoz(a) || A.top; if (!b && a.tr !== undefined) A.sahip = { tr: a.tr, i: a.i }; }
  else {
    const s = (pr - a.t) / Math.max(0.001, b.t - a.t), tut = a.sabit ? 0 : 0.45;
    const pa = karePoz(a) || A.top, pb = karePoz(b) || pa;
    if (s < tut) top = pa; else { const u = (s - tut) / (1 - tut), e = u * u * (3 - 2 * u); top = [pa[0] + (pb[0] - pa[0]) * e, pa[1] + (pb[1] - pa[1]) * e]; }
    A.sahip = s < tut && a.tr !== undefined ? { tr: a.tr, i: a.i } : null;
  }
  if (A.sonGol && pr >= 1) { top = [0.5, 0.5]; }
  A.top = top;
  // oyuncular
  ["ev", "dep"].forEach(tr => {
    const T = tr === "ev" ? M.ev : M.dep;
    for (let i = 0; i < 11; i++) {
      if (!T.ilk[i]) { A.oyuncu[tr][i] = null; continue; }
      let h = hedefKonum(tr, i, top); if (!h) { A.oyuncu[tr][i] = null; continue; }
      const sahipMi = A.sahip && A.sahip.tr === tr && A.sahip.i === i;
      if (sahipMi) h = top;
      const cur = A.oyuncu[tr][i] || h.slice();
      const hiz = sahipMi ? 0.25 : 0.035;
      A.oyuncu[tr][i] = [cur[0] + (h[0] - cur[0]) * hiz, cur[1] + (h[1] - cur[1]) * hiz];
    }
    // topa en yakın rakip oyuncu baskı yapar
    if (!A.sahip || A.sahip.tr === tr) return;
    let en = -1, ed = 9; A.oyuncu[tr].forEach((p, i) => { if (!p || i === 0) return; const d = Math.hypot(p[0] - top[0], p[1] - top[1]); if (d < ed) { ed = d; en = i; } });
    if (en >= 0) { const p = A.oyuncu[tr][en]; A.oyuncu[tr][en] = [p[0] + (top[0] - p[0]) * 0.03, p[1] + (top[1] - p[1]) * 0.03]; }
  });
}
function sahaCiz(now) {
  const cv = $("#saha2d"); if (!cv) return;
  animGuncelle();
  const g = cv.getContext("2d"), W = cv.width, H = cv.height, m = 40, L = W - 2 * m, G = H - 2 * m;
  const X = l => m + l * L, Y = w => m + w * G;
  for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? "#2f8a34" : "#36963b"; g.fillRect(i * W / 12, 0, W / 12 + 1, H); }
  g.strokeStyle = "#ffffffd0"; g.lineWidth = 3;
  g.strokeRect(m, m, L, G);
  g.beginPath(); g.moveTo(W / 2, m); g.lineTo(W / 2, H - m); g.stroke();
  g.beginPath(); g.arc(W / 2, H / 2, G * 0.135, 0, 7); g.stroke();
  [[0, 1], [1, -1]].forEach(([l, s]) => {
    g.strokeRect(l ? X(1) - L * 0.157 : m, Y(0.2), L * 0.157, G * 0.6);
    g.strokeRect(l ? X(1) - L * 0.052 : m, Y(0.365), L * 0.052, G * 0.27);
    g.beginPath(); g.arc(l ? X(1) - L * 0.105 : m + L * 0.105, H / 2, G * 0.135, l ? Math.PI * 0.69 : -Math.PI * 0.31, l ? Math.PI * 1.31 : Math.PI * 0.31); g.stroke();
    g.fillStyle = "#ffffff"; g.fillRect(l ? X(1) : m - 10, Y(0.445), 10, G * 0.11); void s;
  });
  const M = C.M, A = C.anim;
  const evR = M.ev.t.r1, depR = renkFark(M.ev.t.r1, M.dep.t.r1) < 160 ? (renkFark(M.ev.t.r1, M.dep.t.r2) < 160 ? "#ffffff" : M.dep.t.r2) : M.dep.t.r1;
  const kisiCiz = (tr, renk) => {
    const T = tr === "ev" ? M.ev : M.dep;
    A.oyuncu[tr].forEach((p, i) => {
      if (!p) return; const o = oy(T.ilk[i]); if (!o) return;
      const c = i === 0 ? (tr === "ev" ? "#1b1b1b" : "#e0a91c") : renk, x = X(p[0]), y = Y(p[1]);
      g.beginPath(); g.arc(x, y + 2, 19, 0, 7); g.fillStyle = "#0005"; g.fill();
      g.beginPath(); g.arc(x, y, 19, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 2.5; g.strokeStyle = lum(c) > 150 ? "#13245a" : "#ffffff"; g.stroke();
      g.fillStyle = lum(c) > 150 ? "#13245a" : "#ffffff"; g.font = "bold 17px Tahoma, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(o.no || i + 1, x, y + 1);
      if (A.sahip && A.sahip.tr === tr && A.sahip.i === i) { g.font = "bold 18px Tahoma, sans-serif"; const ad = soyad(o.ad), w = g.measureText(ad).width + 12; g.fillStyle = "#000b"; g.fillRect(x - w / 2, y - 46, w, 23); g.fillStyle = "#fff"; g.fillText(ad, x, y - 34); }
    });
  };
  kisiCiz("dep", depR); kisiCiz("ev", evR);
  const tp = A.top; g.beginPath(); g.arc(X(tp[0]), Y(tp[1]) + 2, 7, 0, 7); g.fillStyle = "#0006"; g.fill();
  g.beginPath(); g.arc(X(tp[0]), Y(tp[1]), 7, 0, 7); g.fillStyle = "#ffee33"; g.fill(); g.strokeStyle = "#333"; g.lineWidth = 1.5; g.stroke();
  // saat
  g.fillStyle = "#13245ad0"; g.fillRect(10, 6, 86, 26); g.fillStyle = "#ffe14d"; g.font = "bold 18px Tahoma"; g.textAlign = "left"; g.textBaseline = "middle";
  const sn = Math.floor(A.ilerleme * 60); g.fillText(`${String(Math.max(0, M.dk - 1)).padStart(2, "0")}:${String(sn).padStart(2, "0")}`, 18, 20);
  void now;
}
function devreArasi() {
  const M = C.M;
  modal("Devre arası", `<p style="font-size:16px" class="orta"><b>${esc(M.ev.t.ad)} ${M.ev.gol} - ${M.dep.gol} ${esc(M.dep.t.ad)}</b></p><p>Oyunculara ne söylemek istersin?</p>
  <div class="sira"><button data-v="5">Harika gidiyorsunuz!</button><button data-v="2">Böyle devam</button><button data-v="-2">Daha fazlasını bekliyorum!</button><button data-v="0">Bir şey söyleme</button></div>
  <div class="sira"><button id="dT">Taktik / Değişiklik</button><button class="sari" id="dD">2. yarıyı başlat</button></div>`);
  $$("#modalIc [data-v]").forEach(b => b.onclick = () => {
    const v = +b.dataset.v, f = C.benT.gol - C.rakT.gol, e = v === 5 ? (f >= 0 ? 4 : -3) : v === -2 ? (f <= 0 ? 4 : -4) : v;
    sahadakiler(C.benT).forEach(([p]) => p.moral = kis(p.moral + e, 5, 100));
    yaz({ y: `Devre arası konuşması: "${b.textContent}" ${e > 0 ? "— oyuncular motive oldu" : e < 0 ? "— oyuncular pek hoşlanmadı" : ""}` });
    $$("#modalIc [data-v]").forEach(x => x.disabled = true);
  });
  $("#dT").onclick = () => macTaktik(null, true);
  $("#dD").onclick = () => { modalKapat(); C.dur = false; $("#cDur").textContent = "Duraklat"; yaz({ y: "İkinci yarı başladı." }); dakikaBaslat(); };
}
function macTaktik(uyari, devreden) {
  C.dur = true; if ($("#cDur")) $("#cDur").textContent = "Devam";
  const T = C.benT;
  modal("Maç İçi Taktik", `${uyari ? `<p class="sariY"><b>${uyari}</b></p>` : ""}<div id="mEd"></div><div class="sira"><button class="sari" id="mK">${devreden ? "Devre arasına dön" : "Tamam, maça dön"}</button></div>`, true);
  const ctx = { t: T.t, poz: T.poz, ilk: T.ilk, yedek: T.yedek, macta: true, T, degisiklik: (c, g) => yaz({ dk: dkYazi(C.M), y: `Oyuncu değişikliği (${T.t.kisa}): ${c.ad} çıktı, ${g.ad} girdi.` }) };
  taktikEditor($("#mEd"), ctx);
  $("#mK").onclick = () => {
    T.ilk = ctx.ilk; T.yedek = ctx.yedek;
    if (devreden) return devreArasi();
    modalKapat(); C.dur = false; $("#cDur").textContent = "Duraklat"; C.anim.t0 = performance.now() - C.anim.ilerleme * C.anim.sure;
    yaz({ dk: dkYazi(C.M), y: `${T.t.ad} taktik değiştirdi: ${T.men}, pres ${T.pres}.` });
  };
}
function macSonu() {
  const M = C.M; if (C.bitti) return; C.bitti = true;
  macBitir(M); C.m.s = [M.ev.gol, M.dep.gol]; C.m.g = golcuOzet(M);
  cezalariDus();
  const b = C.benT, r = C.rakT, s = b.gol > r.gol ? "Galibiyet" : b.gol === r.gol ? "Beraberlik" : "Mağlubiyet";
  const mom = oy(M.mom);
  haberEkle("Maç", `${M.ev.t.ad} ${M.ev.gol}-${M.dep.gol} ${M.dep.t.ad}`, `${s}. Goller — ${esc(M.ev.t.kisa)}: ${M.ev.golcu.map(g => esc(g.ad) + " " + g.dk + "'").join(", ") || "-"} · ${esc(M.dep.t.kisa)}: ${M.dep.golcu.map(g => esc(g.ad) + " " + g.dk + "'").join(", ") || "-"}.${mom ? ` Maçın adamı: <b>${esc(mom.ad)}</b>.` : ""}`);
  kaydet();
  if (!$("#cDk")) macEkrani();
  ustGuncelle(); $("#cDk").textContent = "MS"; $("#cYari").textContent = "Maç sonu";
  yaz({ c: "gol", y: `MAÇ SONU: ${M.ev.t.ad} ${M.ev.gol} - ${M.dep.gol} ${M.dep.t.ad}` });
  ["#cDur", "#cTak", "#cHiz", "#cMod"].forEach(s => $(s) && ($(s).disabled = true));
  $("#cSonBtn").innerHTML = `<button class="sari" id="cR">Maç raporu ve sonuçlar</button>`;
  $("#cR").onclick = () => { cancelAnimationFrame(C.raf); git("rapor"); };
  if (C.sekme !== "saha") sekmeCiz();
}
EKRAN.mac = () => { if (C && !C.bitti) { macEkrani(); C.raf = requestAnimationFrame(cizDongu); } else EKRAN.rapor(); };
EKRAN.rapor = () => {
  if (!C) return EKRAN.haberler();
  const M = C.M, b = C.benT, L = lig(b.t.lig), h = S.hafta;
  const top = Math.round(M.top[0] / (M.top[0] + M.top[1]) * 100);
  const pl = T => `<table>${Object.entries(T.puan).map(([id, v]) => [oy(+id), v]).filter(x => x[0]).sort((a, c) => c[1] - a[1]).map(([p, v]) => `<tr class="tik" data-p="${p.id}"><td>${esc(p.ad)}${M.mom === p.id ? ' <span class="sariY">★ MA</span>' : ""}</td><td class="sag ${v >= 7.5 ? "yesilY" : v < 6 ? "kirmiziY" : ""}"><b>${v.toFixed(1)}</b></td></tr>`).join("")}</table>`;
  $("#ekran").innerHTML = `<h2>Maç Raporu</h2><div class="skorBant"><div class="sk ev"><span class="n">${esc(M.ev.t.ad)}</span><span class="gk">${M.ev.gol}</span></div><div class="sk dep"><span class="gk">${M.dep.gol}</span><span class="n" style="text-align:right">${esc(M.dep.t.ad)}</span></div></div>
  <p class="soluk orta">Topa sahip olma %${top}-%${100 - top} · Şut ${M.ev.sut}-${M.dep.sut} · İsabet ${M.ev.isabet}-${M.dep.isabet} · Korner ${M.ev.korner}-${M.dep.korner}</p>
  <div class="sira" style="align-items:flex-start"><div class="kutu">${panel(esc(M.ev.t.ad), pl(M.ev))}</div><div class="kutu">${panel(esc(M.dep.t.ad), pl(M.dep))}</div></div>
  ${panel(`${esc(L.ad)} · ${h + 1}. hafta sonuçları`, `<table>${L.fikstur[h].map(m => `<tr class="${m === C.m ? "ben" : ""}"><td>${esc(takim(m.ev).ad)}</td><td class="orta"><b>${m.s ? m.s.join(" - ") : "-"}</b></td><td class="sag">${esc(takim(m.dep).ad)}</td></tr>`).join("")}</table>`)}
  ${panel("Puan durumu", tabloHtml(L.id, true))}<div class="sira"><button class="sari" id="rD">Devam</button></div>`;
  tikBagla(); $("#rD").onclick = devam;
};

// ================= başlangıç =================
function takimSecEkrani(kovuldu) {
  $("#ust").style.display = "none"; $("#menu").style.display = "none";
  const V = window.LIG_VERI; let sl = "TR1";
  const ciz3 = () => {
    const kaynak = kovuldu ? S.takimlar : V.takimlar, ligler = kovuldu ? S.ligler : V.ligler;
    const gucH = t => { const l = t.oyuncular.map(p => p.guc).sort((a, b) => b - a).slice(0, 14); return l.reduce((a, b) => a + b, 0) / l.length; };
    $("#ekran").innerHTML = `<div class="giris"><div class="logo">MENAJER<span>SEZON 03/04</span></div><p class="alt">2026/27 sezonu · ${V.takimlar.length} kulüp · ${V.takimlar.reduce((a, t) => a + t.oyuncular.length, 0)} oyuncu · güncel kadrolar</p>
    ${kovuldu ? `<p class="sariY">Yeni kulübünü seç</p>` : panel("Menajer", `<input id="gAd" placeholder="Menajer adın" style="width:100%" maxlength="30">`)}
    <div class="sekmeler" style="justify-content:center">${ligler.map(l => `<button class="${l.id === sl ? "secili" : ""}" data-gl="${l.id}">${esc(l.ad)}</button>`).join("")}</div>
    <div class="takimIzgara">${kaynak.filter(t => t.lig === sl && (!kovuldu || t.id !== S.takimId)).sort((a, b) => gucH(b) - gucH(a)).map(t => `<button data-gt="${t.id}"><span class="renk" style="background:linear-gradient(${t.r1} 55%,${t.r2} 55%)"></span><span style="flex:1">${esc(t.ad)}<br><span class="sariY" style="font-size:10px">${yildiz(gucH(t))}</span></span></button>`).join("")}</div></div>`;
    $$("[data-gl]").forEach(b => b.onclick = () => { const ad = $("#gAd") && $("#gAd").value; sl = b.dataset.gl; ciz3(); if (ad && $("#gAd")) $("#gAd").value = ad; });
    $$("[data-gt]").forEach(b => b.onclick = () => {
      if (kovuldu) { S.takimId = b.dataset.gt; S.kovuldu = false; S.guven = 50; hedefBelirle(); const t = benim(); haberEkle("Yönetim", "Yeni görev: " + t.ad, `${esc(S.menajer)}, ${t.ad}'ın yeni teknik direktörü oldu. Hedef: ${hedefYazi(t.hedef)}.`); kaydet(); }
      else yeniOyun((($("#gAd") || {}).value || "").trim() || "Hoca", b.dataset.gt);
      $("#ust").style.display = ""; $("#menu").style.display = ""; gecmisEkran = []; git("haberler", null, true);
    });
  };
  ciz3();
}
$("#devamBtn").onclick = devam;
$("#menuBtn").onclick = () => $("#menu").classList.toggle("acik");
$("#modal").onclick = e => { if (e.target.id === "modal" && !(C && !C.bitti && aktif.ekran === "mac")) modalKapat(); };
window.geriTus = function () {
  if (!$("#modal").classList.contains("gizli")) { if (C && !C.bitti && aktif.ekran === "mac") return true; modalKapat(); return true; }
  if ($("#menu").classList.contains("acik")) { $("#menu").classList.remove("acik"); return true; }
  if (aktif.ekran === "mac" && C && !C.bitti) return true;
  if (S && geri()) return true;
  return false;
};
if (yukle()) git("haberler", null, true); else takimSecEkrani(false);
