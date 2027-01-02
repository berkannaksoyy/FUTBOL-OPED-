// 11. OYUN 9: FUTBOLUN ENLERİ 🔝

// ==========================================

const ENLER_TOPIC = "2000 sonrası Türkiyede oynamış oyunculardan en kısa takımı oluşturun";

const ENLER_MODE = "shortest";


const ENLER_JSON_URL = "query.json";



const ENLER_SLOTS = [

{ id: "st", label: "ST", group: "FWD", top: 13, left: 50 },

{ id: "ml", label: "OS/SLA", group: "MID_WING", top: 34, left: 17 },

{ id: "mr", label: "OS/SĞA", group: "MID_WING", top: 34, left: 83 },

{ id: "dl", label: "STP/SLB", group: "DEF_BACK", top: 63, left: 31 },

{ id: "dr", label: "STP/SĞB", group: "DEF_BACK", top: 63, left: 69 },

{ id: "gk", label: "GK", group: "GK", top: 87, left: 50 }

];



const ENLER_TURKEY_PLAYERS = [

{ name: "Alanzinho", height: 164, groups: ["MID_WING"] },

{ name: "Recep Niyaz", height: 165, groups: ["MID_WING"] },

{ name: "Tita", height: 165, groups: ["MID_WING", "FWD"] },

{ name: "Sergio Zijler", height: 165, groups: ["MID_WING"] },

{ name: "Jebrin", height: 165, groups: ["MID_WING"] },

{ name: "Efecan Karaca", height: 166, groups: ["MID_WING"] },

{ name: "Şenol Akın", height: 167, groups: ["MID_WING"] },

{ name: "Miroslav Stoch", height: 168, groups: ["MID_WING"] },

{ name: "Burak Kaplan", height: 168, groups: ["MID_WING"] },

{ name: "Murat Ceylan", height: 168, groups: ["MID_WING"] },

{ name: "Erman Kılıç", height: 168, groups: ["MID_WING"] },

{ name: "Abdülkadir Ömür", height: 168, groups: ["MID_WING"] },

{ name: "Yusuf Sarı", height: 168, groups: ["MID_WING"] },

{ name: "Lucas Torreira", height: 168, groups: ["MID_WING"] },

{ name: "Emre Çolak", height: 169, groups: ["MID_WING"] },

{ name: "Gökdeniz Karadeniz", height: 169, groups: ["MID_WING", "FWD"] },

{ name: "Emre Mor", height: 169, groups: ["MID_WING"] },

{ name: "Okan Buruk", height: 169, groups: ["MID_WING"] },

{ name: "Pablo Batalla", height: 170, groups: ["MID_WING"] },

{ name: "Furkan Özçal", height: 170, groups: ["MID_WING"] },

{ name: "Okan Alkan", height: 170, groups: ["DEF_BACK"] },

{ name: "Mikail Albayrak", height: 170, groups: ["MID_WING"] },

{ name: "Nizamettin Çalışkan", height: 170, groups: ["MID_WING"] },

{ name: "Kenan Özer", height: 170, groups: ["MID_WING", "FWD"] },

{ name: "Sabri Sarıoğlu", height: 170, groups: ["DEF_BACK"] },

{ name: "Rızvan Şahin", height: 171, groups: ["DEF_BACK"] },

{ name: "Murat Yıldırım", height: 171, groups: ["MID_WING"] },

{ name: "Hurşut Meriç", height: 173, groups: ["MID_WING"] },

{ name: "Emre Aygün", height: 173, groups: ["FWD"] },

{ name: "Nurullah Kaya", height: 173, groups: ["MID_WING"] },

{ name: "Fatih Şen", height: 173, groups: ["MID_WING"] },

{ name: "Cengiz Ünder", height: 173, groups: ["MID_WING"] },

{ name: "Kerem Aktürkoğlu", height: 173, groups: ["MID_WING"] },

{ name: "Tümer Metin", height: 174, groups: ["MID_WING"] },

{ name: "Gökhan Gönül", height: 174, groups: ["DEF_BACK"] },

{ name: "Volkan Şen", height: 174, groups: ["MID_WING"] },

{ name: "Ferdi Kadıoğlu", height: 174, groups: ["DEF_BACK", "MID_WING"] },

{ name: "Arda Turan", height: 175, groups: ["MID_WING"] },

{ name: "İrfan Can Kahveci", height: 175, groups: ["MID_WING"] },

{ name: "Nihat Kahveci", height: 175, groups: ["FWD", "MID_WING"] },

{ name: "Eren Albayrak", height: 175, groups: ["DEF_BACK"] },

{ name: "Gökhan Töre", height: 176, groups: ["MID_WING"] },

{ name: "Hakan Çalhanoğlu", height: 176, groups: ["MID_WING"] },

{ name: "Tugay Kerimoğlu", height: 176, groups: ["MID_WING"] },

{ name: "Hasan Şaş", height: 177, groups: ["MID_WING"] },

{ name: "Arif Erdem", height: 178, groups: ["FWD"] },

{ name: "Tolgay Arslan", height: 179, groups: ["MID_WING"] },

{ name: "Nuri Şahin", height: 180, groups: ["MID_WING"] },

{ name: "Salih Özcan", height: 180, groups: ["MID_WING"] },

{ name: "Caner Erkin", height: 181, groups: ["DEF_BACK"] },

{ name: "Mathieu Valbuena", height: 167, groups: ["MID_WING"] },

{ name: "Dries Mertens", height: 169, groups: ["FWD", "MID_WING"] },

{ name: "Wesley Sneijder", height: 170, groups: ["MID_WING"] },

{ name: "Emre Belözoğlu", height: 170, groups: ["MID_WING"] },

{ name: "Yunus Akgün", height: 173, groups: ["MID_WING"] },

{ name: "Yusuf Demir", height: 173, groups: ["MID_WING"] },

{ name: "Emre Demir", height: 175, groups: ["MID_WING"] },

{ name: "Alex de Souza", height: 175, groups: ["MID_WING"] },

{ name: "Ricardo Quaresma", height: 175, groups: ["MID_WING"] },

{ name: "Melih İbrahimoğlu", height: 175, groups: ["MID_WING"] },

{ name: "Sinan Alkaş", height: 175, groups: ["FWD"] },

{ name: "Ali Yavuz Kol", height: 175, groups: ["FWD", "MID_WING"] },

{ name: "Aatif Chahechouhe", height: 176, groups: ["FWD", "MID_WING"] },

{ name: "Sergen Yalçın", height: 176, groups: ["MID_WING"] },

{ name: "Özer Hurmacı", height: 176, groups: ["MID_WING"] },

{ name: "Mehmet Topuz", height: 177, groups: ["MID_WING"] },

{ name: "Gökhan İnler", height: 183, groups: ["MID_WING"] },

{ name: "Diego Ribas", height: 173, groups: ["MID_WING"] },

{ name: "Diego Biseswar", height: 173, groups: ["MID_WING"] },

{ name: "Tuncay Şanlı", height: 182, groups: ["MID_WING", "FWD"] },

{ name: "Olcan Adın", height: 175, groups: ["MID_WING", "DEF_BACK"] },

{ name: "Mehmet Ekici", height: 180, groups: ["MID_WING"] },

{ name: "Alper Potuk", height: 177, groups: ["MID_WING"] },

{ name: "Ömer Ali Şahiner", height: 175, groups: ["DEF_BACK", "MID_WING"] },

{ name: "Sinan Gümüş", height: 179, groups: ["MID_WING", "FWD"] },

{ name: "Bruma", height: 173, groups: ["MID_WING"] },

{ name: "Garry Rodrigues", height: 173, groups: ["MID_WING"] },

{ name: "Nani", height: 177, groups: ["MID_WING"] },

{ name: "Gheorghe Hagi", height: 174, groups: ["MID_WING"] },

{ name: "Daniel Pancu", height: 178, groups: ["FWD"] },

{ name: "Sebastian Pinto", height: 176, groups: ["FWD"] },

{ name: "Jaja Coelho", height: 175, groups: ["MID_WING"] },

{ name: "Djalma Campos", height: 175, groups: ["MID_WING"] },

{ name: "Cristian Baroni", height: 178, groups: ["MID_WING"] },

{ name: "Diego Lugano", height: 188, groups: ["DEF_BACK"] },

{ name: "Gökhan Ünal", height: 183, groups: ["FWD"] },

{ name: "Mustafa Pektemek", height: 182, groups: ["FWD"] },

{ name: "İbrahim Akın", height: 178, groups: ["MID_WING"] },

{ name: "Mehmet Yıldız", height: 180, groups: ["FWD"] },

{ name: "Ertuğrul Sağlam", height: 180, groups: ["FWD"] },

{ name: "Serdar Özkan", height: 176, groups: ["MID_WING"] },

{ name: "Erkan Zengin", height: 178, groups: ["MID_WING"] },

{ name: "Ömer Erdoğan", height: 185, groups: ["DEF_BACK"] },

{ name: "Turgay Bahadır", height: 181, groups: ["FWD"] },

{ name: "Selçuk Şahin", height: 188, groups: ["MID_WING"] },

{ name: "Bülent Korkmaz", height: 181, groups: ["DEF_BACK"] },

{ name: "Erce Kardeşler", height: 186, groups: ["GK"] },

{ name: "Mustafa Sarp", height: 183, groups: ["MID_WING"] },

{ name: "Mehmet Güven", height: 178, groups: ["MID_WING"] },

{ name: "Gökhan Emreciksin", height: 175, groups: ["MID_WING"] },

{ name: "Beto", height: 182, groups: ["GK"] },

{ name: "Ömer Çatkıç", height: 183, groups: ["GK"] },

{ name: "Orkun Uşak", height: 183, groups: ["GK"] },

{ name: "Oğuz Dağlaroğlu", height: 183, groups: ["GK"] },

{ name: "Scott Carson", height: 183, groups: ["GK"] },

{ name: "Muhammet Taha Tepe", height: 184, groups: ["GK"] },

{ name: "Murat Şahin", height: 184, groups: ["GK"] },

{ name: "Haluk Güngör", height: 184, groups: ["GK"] },

{ name: "Emre Selen", height: 183, groups: ["GK"] },

{ name: "Oscar Cordoba", height: 185, groups: ["GK"] },

{ name: "Tolgahan Acar", height: 185, groups: ["GK"] },

{ name: "Ramazan Kurşunlu", height: 185, groups: ["GK"] },

{ name: "Fevzi Tuncay", height: 185, groups: ["GK"] },

{ name: "Serdar Kulbilge", height: 185, groups: ["GK"] },

{ name: "Tony Sylva", height: 185, groups: ["GK"] },

{ name: "Oğuzhan Bahadır", height: 185, groups: ["GK"] },

{ name: "Fatih Öztürk", height: 190, groups: ["GK"] },

{ name: "Sinan Bolat", height: 186, groups: ["GK"] },

{ name: "Dimitar Ivankov", height: 186, groups: ["GK"] }

];



let enlerQueryPlayersMap = new Map();

let enlerQueryLoaded = false;

let enlerQueryCount = 0;












function readBindingValue(binding, keys) {

if (!binding || typeof binding !== "object") return "";

for (const k of keys) {

const cell = binding[k];

if (cell && typeof cell === "object" && typeof cell.value === "string" && cell.value.trim()) {

return cell.value.trim();

}

if (typeof cell === "string" && cell.trim()) {

return cell.trim();

}

}

return "";

}



function parseHeightToCm(val) {

if (typeof val === "number" && Number.isFinite(val)) {

if (val > 0 && val < 3) return Math.round(val * 100);

if (val >= 120 && val <= 230) return Math.round(val);

return 0;

}

if (typeof val === "string") {

const match = val.replace(",", ".").match(/\d+(?:\.\d+)?/);

if (!match) return 0;

const num = parseFloat(match[0]);

if (!Number.isFinite(num) || num <= 0) return 0;

if (num < 3) return Math.round(num * 100);

if (num >= 120 && num <= 230) return Math.round(num);

}

return 0;

}



function mapPositionLabelToGroups(posText) {

const p = normalizeText(posText);

const groups = new Set();

if (!p) return [];

if (p.includes("goalkeeper") || p.includes("kaleci") || p === "gk") groups.add("GK");

if (p.includes("forward") || p.includes("striker") || p.includes("forvet") || p.includes("santrfor") || p === "st" || p === "sf") groups.add("FWD");

if (p.includes("midfield") || p.includes("winger") || p.includes("orta") || p.includes("kanat") || p.includes("wing") || p === "os" || p === "sla" || p === "sga") groups.add("MID_WING");

if (p.includes("back") || p.includes("defender") || p.includes("defans") || p.includes("stoper") || p.includes("bek") || p === "stp" || p === "slb" || p === "sgb") groups.add("DEF_BACK");

return Array.from(groups);

}



function extractPlayerNameFromRecord(rec) {

if (!rec || typeof rec !== "object") return "";

const raw = rec.name || rec.playerName || rec.player_name || rec.fullName || rec.full_name || rec.displayName || "";

if (typeof raw === "string" && raw.trim()) return raw.trim();

const first = rec.firstName || rec.first_name || "";

const last = rec.lastName || rec.last_name || "";

return `${first} ${last}`.trim();

}



function extractHeightFromRecord(rec) {

if (!rec || typeof rec !== "object") return 0;

const candidates = [rec.heightCm, rec.height_cm, rec.height, rec.cm, rec.boy];

for (const c of candidates) {

const cm = parseHeightToCm(c);

if (cm > 0) return cm;

}

return 0;

}



function extractGroupsFromRecord(rec) {

if (!rec || typeof rec !== "object") return [];

const set = new Set();

if (Array.isArray(rec.groups)) {

rec.groups.forEach(g => set.add(String(g)));

}

const labelCandidates = [

rec.positionLabel,

rec.position_label,

rec.position,

rec.pos,

rec.role,

rec.mevki

];

labelCandidates.forEach(lbl => {

if (typeof lbl === "string") {

mapPositionLabelToGroups(lbl).forEach(g => set.add(g));

}

});

return Array.from(set);

}



async function loadQueryJsonDatabase() {

if (enlerQueryLoaded) return enlerQueryPlayersMap;



const urls = [`./${ENLER_JSON_URL}?v=${Date.now()}`, `${ENLER_JSON_URL}?v=${Date.now()}`];

let data = null;



for (const url of urls) {

try {

const res = await fetch(url, { cache: "no-store" });

if (!res.ok) continue;

data = await res.json();

break;

} catch (e) {}

}



if (!data) {

enlerQueryLoaded = false;

enlerQueryCount = 0;

return enlerQueryPlayersMap;

}



const map = new Map();



const bindings = Array.isArray(data?.results?.bindings) ? data.results.bindings : null;

if (bindings) {

for (const b of bindings) {

const name = readBindingValue(b, ["playerLabel", "name", "label", "player"]);

const norm = normalizeText(name);

if (!norm) continue;



const heightRaw = readBindingValue(b, ["height", "heightCm", "cm", "boy"]);

const height = parseHeightToCm(heightRaw);

const posRaw = readBindingValue(b, ["positionLabel", "position", "pos", "role"]);

const groups = mapPositionLabelToGroups(posRaw);



const existing = map.get(norm);

if (!existing) {

map.set(norm, { name, height, groups });

} else {

if (!existing.height && height) existing.height = height;

if (height && existing.height && height < existing.height) existing.height = height;

groups.forEach(g => {

if (!existing.groups.includes(g)) existing.groups.push(g);

});

}

}

} else {

const records = Array.isArray(data)

? data

: Array.isArray(data?.players)

? data.players

: Array.isArray(data?.data)

? data.data

: Array.isArray(data?.items)

? data.items

: [];



for (const rec of records) {

const name = extractPlayerNameFromRecord(rec);

const norm = normalizeText(name);

if (!norm) continue;



const height = extractHeightFromRecord(rec);

const groups = extractGroupsFromRecord(rec);



const existing = map.get(norm);

if (!existing) {

map.set(norm, { name, height, groups });

} else {

if (!existing.height && height) existing.height = height;

if (height && existing.height && height < existing.height) existing.height = height;

groups.forEach(g => {

if (!existing.groups.includes(g)) existing.groups.push(g);

});

}

}

}



enlerQueryPlayersMap = map;

enlerQueryCount = map.size;

enlerQueryLoaded = true;



return enlerQueryPlayersMap;

}



function findLocalTurkeyPlayer(rawName) {

const q = normalizeText(rawName);

if (!q) return null;



if (enlerQueryPlayersMap.size > 0) {

const qExact = enlerQueryPlayersMap.get(q);

if (qExact) {

const localFallback = ENLER_TURKEY_PLAYERS.find(p => normalizeText(p.name) === q);

const mergedGroups = qExact.groups.length > 0

? qExact.groups

: (localFallback ? localFallback.groups : []);

const mergedHeight = qExact.height || (localFallback ? localFallback.height : 0);

return {

name: qExact.name,

height: mergedHeight,

groups: mergedGroups,

source: "query.json"

};

}



for (const [norm, entry] of enlerQueryPlayersMap.entries()) {

const parts = norm.split(" ");

if (parts.includes(q) || (q.length >= 4 && norm.includes(q))) {

const localFallback = ENLER_TURKEY_PLAYERS.find(p => normalizeText(p.name) === norm);

const mergedGroups = entry.groups.length > 0

? entry.groups

: (localFallback ? localFallback.groups : []);

const mergedHeight = entry.height || (localFallback ? localFallback.height : 0);

return {

name: entry.name,

height: mergedHeight,

groups: mergedGroups,

source: "query.json"

};

}

}

}



const exact = ENLER_TURKEY_PLAYERS.find(p => normalizeText(p.name) === q);

if (exact) return { ...exact, source: "local-120" };



const partial = ENLER_TURKEY_PLAYERS.find(p => {

const norm = normalizeText(p.name);

const parts = norm.split(" ");

return parts.includes(q) || (q.length >= 4 && norm.includes(q));

});

return partial ? { ...partial, source: "local-120" } : null;

}



async function verifyPlayerLocalOnly(playerName, slot) {

await loadQueryJsonDatabase();

const hit = findLocalTurkeyPlayer(playerName);



if (!hit) {

return {

ok: false,

name: playerName,

height: 0,

playedInTurkey: false,

positionOk: false,

source: "none",

reason: ""

};

}



const hasGroupInfo = Array.isArray(hit.groups) && hit.groups.length > 0;

const positionOk = hasGroupInfo ? hit.groups.includes(slot.group) : true;

const hasHeight = Number(hit.height) > 0;



if (!hasHeight) {

return {

ok: false,

name: hit.name,

height: 0,

playedInTurkey: true,

positionOk,

source: hit.source || "local",

reason: ""

};

}



return {

ok: positionOk,

name: hit.name,

height: Number(hit.height),

playedInTurkey: true,

positionOk,

source: hit.source || "local",

reason: positionOk

? "Doğrulandı"

: `Mevki uyuşmuyor (${slot.label}). Tekrar dene.`

};

}



// ---------- Tur durumu ----------
const ENLER_DURATION_MS = 180 * 1000;
let enlerRound = null;
let enlerTimerId = null;
let enlerWarningId = null;
let enlerBadId = null;
let enlerLeaderboardCache = [];
let enlerSaving = false;

const feEl = id => document.getElementById(id);
const enlerOwner = () => !currentPlayer ? "" : guestMode ? currentPlayer.username : currentPlayer.id;
const enlerPendingKey = userId => `enler_pending_v2_${ENLER_TOPIC}_${userId}`;

function newEnlerRound() {
  return { owner: enlerOwner(), squad: {}, slot: "st", bad: null, deadline: null, timeLeft: ENLER_DURATION_MS, over: false, completed: false, checking: false };
}

function initEnlerGame() {
  if (!enlerRound || enlerRound.owner !== enlerOwner() || enlerRound.over) {
    stopEnlerTimer();
    enlerRound = newEnlerRound();
    feEl("fe-input").value = "";
    feEl("fe-note").textContent = "";
  }
  feEl("fe-warning").classList.add("hidden");
  renderEnler();
  if (enlerRound.deadline) startEnlerTimer();
  loadQueryJsonDatabase();
  loadEnlerLeaderboard();
  openEnlerHelp();
}

function replayEnler() {
  stopEnlerTimer();
  enlerRound = newEnlerRound();
  feEl("fe-input").value = "";
  feEl("fe-note").textContent = "";
  beginEnlerClock();
  renderEnler();
}

// ---------- Pencereler ----------
function openEnlerHelp() {
  const dialog = feEl("fe-help");
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function openEnlerDetails() {
  feEl("fe-details").showModal();
  loadEnlerLeaderboard();
}
// Süre, "Nasıl Oynanır" ilk kez kapatıldığında başlar.
feEl("fe-help").addEventListener("close", () => {
  if (enlerRound && !enlerRound.over && !enlerRound.deadline) {
    beginEnlerClock();
    renderEnler();
  }
});

// ---------- Süre ----------
function beginEnlerClock() {
  enlerRound.deadline = Date.now() + ENLER_DURATION_MS;
  startEnlerTimer();
}
function startEnlerTimer() {
  stopEnlerTimer();
  if (enlerRound.over) return;
  enlerTimerId = setInterval(tickEnlerTimer, 250);
  tickEnlerTimer();
}
function stopEnlerTimer() {
  clearInterval(enlerTimerId);
  enlerTimerId = null;
}
function tickEnlerTimer() {
  if (!enlerRound || enlerRound.owner !== enlerOwner()) return stopEnlerTimer();
  enlerRound.timeLeft = Math.max(0, enlerRound.deadline - Date.now());
  renderEnlerTime();
  if (enlerRound.timeLeft === 0 && !enlerRound.over) {
    // Kadro tamamlanmadı: hiçbir kayıt gönderilmez.
    stopEnlerTimer();
    enlerRound.over = true;
    enlerRound.bad = null;
    feEl("fe-warning").classList.add("hidden");
    renderEnler();
    showEnlerResult();
  }
}
function renderEnlerTime() {
  const seconds = Math.ceil(enlerRound.timeLeft / 1000);
  feEl("fe-time").textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  feEl("fe-timefill").style.width = `${(enlerRound.timeLeft / ENLER_DURATION_MS) * 100}%`;
  feEl("fe-card").classList.toggle("low-time", seconds <= 30);
}

// ---------- Oyun ----------
function enlerTotal() {
  return Object.values(enlerRound.squad).reduce((sum, p) => sum + p.height, 0);
}

function selectEnlerSlot(id) {
  if (!enlerRound || enlerRound.over || !enlerRound.deadline || enlerRound.squad[id]) return;
  enlerRound.slot = id;
  renderEnler();
  feEl("fe-input").focus({ preventScroll: true });
}

async function submitEnlerGuess() {
  const round = enlerRound;
  if (!round || round.over || round.checking || !round.deadline) return;
  const input = feEl("fe-input");
  const rawName = input.value.trim();
  const slot = ENLER_SLOTS.find(s => s.id === round.slot);
  if (!rawName || !slot) return;

  round.checking = true;
  let result;
  try {
    result = await verifyPlayerLocalOnly(rawName, slot);
  } finally {
    round.checking = false;
  }
  if (round !== enlerRound || round.over || Date.now() >= round.deadline) return;

  input.value = "";
  const duplicate = Object.values(round.squad).some(p => normalizeText(p.name) === normalizeText(result.name));
  if (!result.ok || duplicate) return showEnlerMistake(slot.id);

  round.squad[slot.id] = { name: result.name, height: Number(result.height) };
  round.bad = null;
  const next = ENLER_SLOTS.find(s => !round.squad[s.id]);
  round.slot = next ? next.id : null;
  if (!next) return completeEnlerSquad();
  renderEnler();
}

function showEnlerMistake(slotId) {
  clearTimeout(enlerWarningId);
  clearTimeout(enlerBadId);
  const warning = feEl("fe-warning");
  warning.classList.remove("hidden");
  enlerRound.bad = slotId;
  renderEnler();
  enlerWarningId = setTimeout(() => warning.classList.add("hidden"), 1500);
  enlerBadId = setTimeout(() => { enlerRound.bad = null; renderEnler(); }, 1500);
}

async function completeEnlerSquad() {
  stopEnlerTimer();
  enlerRound.timeLeft = Math.max(0, enlerRound.deadline - Date.now());
  enlerRound.over = true;
  enlerRound.completed = true;
  renderEnler();
  showEnlerResult();

  if (guestMode) {
    feEl("fe-note").textContent = "Misafir skorları tabloya kaydedilmez.";
    return;
  }
  const key = enlerPendingKey(currentPlayer.id);
  const entry = {
    username: currentPlayer.username,
    total_cm: enlerTotal(),
    topic: ENLER_TOPIC,
    squad: ENLER_SLOTS.map(s => ({ slot: s.label, ...enlerRound.squad[s.id] }))
  };
  try {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(entry));
  } catch (_) { /* depolama kapalı */ }
  const status = await saveEnlerScore(entry);
  if (status === "exists") feEl("fe-note").textContent = "Puan tablosunda ilk tamamladığın kadro geçerli.";
  if (status === "error") feEl("fe-note").textContent = "Skorun şu an kaydedilemedi. Oyuna tekrar girdiğinde yeniden denenecek.";
  loadEnlerLeaderboard();
}

// ---------- Ekran ----------
function renderEnler() {
  const { squad, slot, bad, over, deadline } = enlerRound;
  feEl("fe-slots").innerHTML = ENLER_SLOTS.map(s => {
    const player = squad[s.id];
    let cls = "fe-slot";
    if (player) cls += " full";
    else if (bad === s.id) cls += " bad";
    else if (slot === s.id && !over) cls += " active";
    const inner = player
      ? `<span class="fe-name">${player.name.split(/\s+/).map(escapeHtml).join("<br>")}</span><span class="fe-cm">${player.height} cm</span>`
      : `<span class="fe-plus">+</span><span class="fe-pos">${s.label}</span>`;
    return `<button type="button" class="${cls}" style="top:${s.top}%;left:${s.left}%" onclick="selectEnlerSlot('${s.id}')">${inner}</button>`;
  }).join("");
  fitEnlerNames();

  feEl("fe-total").textContent = `${enlerTotal()} cm`;
  renderEnlerTime();

  const current = ENLER_SLOTS.find(s => s.id === slot);
  const input = feEl("fe-input");
  input.placeholder = current ? `${current.label} için oyuncu adı yazınız` : "";
  input.disabled = over || !deadline;
  feEl("fe-entry").classList.toggle("hidden", over);
  feEl("fe-result").classList.toggle("hidden", !over);
}

// Uzun isimler çemberin dışına taşmasın diye yazı küçültülür.
function fitEnlerNames() {
  document.querySelectorAll("#fe-slots .fe-slot.full").forEach(circle => {
    const name = circle.querySelector(".fe-name");
    const size = circle.clientWidth;
    if (!size) return;
    let font = size * 0.155;
    name.style.fontSize = `${font}px`;
    while (font > 6 && (name.offsetWidth > size * 0.78 || name.offsetHeight > size * 0.52)) {
      font -= 0.5;
      name.style.fontSize = `${font}px`;
    }
  });
}
window.addEventListener("resize", () => { if (enlerRound) fitEnlerNames(); });

function showEnlerResult() {
  const done = enlerRound.completed;
  feEl("fe-result").classList.toggle("lost", !done);
  feEl("fe-result-title").textContent = done ? "KADRO TAMAMLANDI!" : "SÜRE BİTTİ !";
  if (done) feEl("fe-result-text").innerHTML = `TOPLAM BOY : <strong>${enlerTotal()} cm</strong>`;
  else feEl("fe-result-text").textContent = "PUAN ALAMADINIZ.";
  if (!feEl("game-enler").classList.contains("hidden")) feEl("fe-result").scrollIntoView({ block: "nearest" });
}

// ---------- Puan tablosu (Supabase) ----------
function enlerEndpoint() {
  return `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.enlerTable}`;
}

async function saveEnlerScore(entry) {
  if (enlerSaving || guestMode || !currentPlayer || !isCloudEnabled()) return "skipped";
  const key = enlerPendingKey(currentPlayer.id);
  enlerSaving = true;
  try {
    const res = await fetch(enlerEndpoint(), {
      method: "POST",
      headers: {
        apikey: CLOUD_CONFIG.anonKey,
        Authorization: `Bearer ${CLOUD_CONFIG.anonKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify(entry)
    });
    // 409: bu kullanıcının skoru zaten kayıtlı
    if (!res.ok && res.status !== 409) throw new Error(res.status);
    try { localStorage.removeItem(key); } catch (_) { /* depolama kapalı */ }
    return res.ok ? "saved" : "exists";
  } catch (e) {
    console.error("FUTBOLUN ENLERİ skoru kaydedilemedi:", e);
    return "error";
  } finally {
    enlerSaving = false;
  }
}

// Liste en kısadan uzuna sıralı gelir. İlk 3: 100/90/80, sonrakiler 3. sıraya farkına göre.
function enlerPoints(rows) {
  return rows.map((row, i) => {
    if (i < 3) return { ...row, points: [100, 90, 80][i] };
    const diff = row.totalCm - rows[2].totalCm;
    return { ...row, points: diff <= 10 ? 70 : diff <= 20 ? 60 : diff <= 30 ? 50 : 0 };
  });
}

async function loadEnlerLeaderboard() {
  if (!guestMode && currentPlayer) {
    let pending = null;
    try { pending = JSON.parse(localStorage.getItem(enlerPendingKey(currentPlayer.id))); } catch (_) {}
    if (pending) await saveEnlerScore(pending);
  }
  try {
    const res = await fetch(`${enlerEndpoint()}?select=username,total_cm,squad&order=total_cm.asc,created_at.asc`, {
      headers: { apikey: CLOUD_CONFIG.anonKey, Authorization: `Bearer ${CLOUD_CONFIG.anonKey}` }
    });
    if (!res.ok) throw new Error(res.status);
    const rows = await res.json();
    enlerLeaderboardCache = enlerPoints(rows.map(r => ({ username: r.username, totalCm: Number(r.total_cm), squad: r.squad })));
    renderEnlerLeaderboard("Henüz skor yok. İlk kadroyu sen kur!");
  } catch (e) {
    enlerLeaderboardCache = [];
    renderEnlerLeaderboard("Puan tablosu yüklenemedi.");
  }
}

function renderEnlerLeaderboard(emptyText) {
  const rank = rankBadge;
  const empty = cols => `<tr><td colspan="${cols}" style="text-align:center;color:var(--text-muted)">${emptyText}</td></tr>`;
  const rows = enlerLeaderboardCache;
  // Kadrolar, oyuncu kendi turunu tamamlayınca açılır.
  const canSee = Boolean(enlerRound && enlerRound.completed);
  feEl("enler-leaderboard-body").innerHTML = rows.length ? rows.map((r, i) =>
    `<tr class="${i === 0 ? "rank-1" : ""}"><td>${rank(i)}${escapeHtml(r.username)}</td><td>${r.points}</td></tr>`
  ).join("") : empty(2);
  feEl("fe-details-body").innerHTML = rows.length ? rows.map((r, i) => {
    const name = canSee
      ? `<button type="button" class="enler-user-link" onclick="openEnlerSquadModal(${i})">${escapeHtml(r.username)}</button>`
      : escapeHtml(r.username);
    return `<tr class="${i === 0 ? "rank-1" : ""}"><td>${rank(i)}${name}</td><td>${r.totalCm} cm</td><td>${r.points}</td></tr>`;
  }).join("") : empty(3);
}

function openEnlerSquadModal(index) {
  const entry = enlerLeaderboardCache[index];
  if (!entry) return;
  feEl("fe-details").close();
  feEl("enler-modal-title").textContent = `${entry.username} (${entry.totalCm} cm)`;
  feEl("enler-modal-body").innerHTML = Array.isArray(entry.squad) && entry.squad.length
    ? entry.squad.map(p => `<div class="enler-report-item ok"><strong>${escapeHtml(p.slot)}:</strong> ${escapeHtml(p.name)} (${Number(p.height)} cm)</div>`).join("")
    : `<div class="enler-report-item" style="grid-column:1 / -1; text-align:center;">Kadro bilgisi bulunamadı.</div>`;
  feEl("enler-squad-modal").classList.remove("hidden");
}
function closeEnlerSquadModal(event) {
  if (event && event.target && event.target.id !== "enler-squad-modal") return;
  feEl("enler-squad-modal").classList.add("hidden");
}

feEl("fe-input").addEventListener("keydown", e => {
  if (e.key !== "Enter") return;
  e.preventDefault();
  submitEnlerGuess();
});

// ==========================================
