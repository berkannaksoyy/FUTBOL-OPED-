// ==========================================
// 11. OYUN: LOGOMOTİF
// ==========================================
const LM_ANSWER = "GAZİANTEP FK";
const LM_MAX_ATTEMPTS = 5;
const LM_MASK_LEVELS = [7, 15, 25, 32, 45];
const LM_POINTS_TABLE = [100, 90, 80, 70, 50];
const LM_DURATION_MS = 180 * 1000;
const LM_BALL = `<circle cx="20" cy="20" r="19" fill="#eef4ff" stroke="#bcd6f5" stroke-width="2"/><path fill="#3b5998" d="M20 12l7.6 5.5-2.9 9h-9.4l-2.9-9zM15 2.2h10L20 7zM35.5 10l3 9.5-6.3-3zM33 33l-8 5.6.8-7zM7 33l8 5.6-.8-7zM4.5 10l-3 9.5 6.3-3z"/><path stroke="#3b5998" stroke-width="1.6" d="M20 12V7M27.6 17.5l4.6-1M24.7 26.5l1.1 5.1M15.3 26.5l-1.1 5.1M12.4 17.5l-4.6-1"/>`;

let lmClubs = [];
let lmClubsLoaded = false;
let lmRound = null;
let lmTimerId = null;
let lmWarningId = null;
let lmMatches = [];
let lmActiveIndex = 0;

const lmEl = id => document.getElementById(id);
// Büyük/küçük harf ve Türkçe karakter farkını yok sayar ("goz" → "Göztepe").
const lmFold = text => String(text || "").toLocaleLowerCase("tr-TR").replace(/ı/g, "i")
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
const lmOwner = () => !currentPlayer ? "" : guestMode ? currentPlayer.username : currentPlayer.id;
const lmKey = (type, owner) => `logomotif_${type}_${LM_ANSWER}_${owner}`;
function lmRead(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (_) { return null; } }
function lmStore(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch (_) { /* depolama kapalı */ }
}

async function fetchLogomotifClubs() {
  if (lmClubsLoaded) return;
  let names = [];
  try {
    const res = await fetch("./query1.json", { cache: "no-store" });
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    // Ülke bilgisi olmayan kayıtlar futbolcu isimleri; adında "FC" geçen kulüp hariç alınmaz.
    names = (data?.results?.bindings || [])
      .filter(b => b?.countryLabel?.value || /\bFC\b/.test(b?.clubLabel?.value || ""))
      .map(b => b?.clubLabel?.value || "");
    lmClubsLoaded = true;
  } catch (e) {
    console.error("query1.json okuma hatası:", e);
  }
  names.push(LM_ANSWER);
  const seen = new Map();
  names.forEach(name => {
    const key = lmFold(name);
    // Milli takımlar, sezon sayfaları ve adı olmayan kayıtlar (Q123…) listeye alınmaz
    if (/milli futbol takimi|sezonu$|^q\d+$| vs /.test(key)) return;
    if (key && !seen.has(key)) seen.set(key, name.trim());
  });
  // Cevap, listedeki normal yazımıyla görünsün
  lmClubs = [...seen.values()].sort((a, b) => a.localeCompare(b, "tr"));
}

// ---------- Tur ----------
function newLogomotifRound() {
  const owner = lmOwner();
  return { owner, tried: [], deadline: null, over: false, won: false, timedOut: false, replay: Boolean(lmRead(lmKey("done", owner))) };
}
// İlk tur saklanır: sayfayı yenilemek hakları ve süreyi sıfırlamaz.
function saveLogomotifRound() {
  if (!lmRound.replay) lmStore(lmKey("round", lmRound.owner), lmRound.over ? null : lmRound);
}

function initLogomotifGame() {
  const owner = lmOwner();
  if (!lmRound || lmRound.owner !== owner || lmRound.over) {
    stopLogomotifTimer();
    const saved = lmRead(lmKey("round", owner));
    lmRound = saved && !lmRead(lmKey("done", owner)) ? saved : newLogomotifRound();
    resetLogomotifInput();
  }
  lmEl("lg-warning").classList.add("hidden");
  renderLogomotif();
  if (lmRound.deadline) startLogomotifTimer();
  fetchLogomotifClubs();
  loadLogomotifLeaderboard();
  openLogomotifHelp();
}

function replayLogomotif() {
  stopLogomotifTimer();
  lmRound = newLogomotifRound();
  resetLogomotifInput();
  beginLogomotifClock();
  renderLogomotif();
}

function openLogomotifHelp() {
  const dialog = lmEl("lg-help");
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
// Süre, "Nasıl Oynanır" ilk kez kapatıldığında başlar.
lmEl("lg-help").addEventListener("close", () => {
  if (lmRound && !lmRound.over && !lmRound.deadline) {
    beginLogomotifClock();
    renderLogomotif();
  }
});

// ---------- Süre ----------
function beginLogomotifClock() {
  lmRound.deadline = Date.now() + LM_DURATION_MS;
  saveLogomotifRound();
  startLogomotifTimer();
}
function startLogomotifTimer() {
  stopLogomotifTimer();
  if (lmRound.over) return;
  lmTimerId = setInterval(tickLogomotif, 250);
  tickLogomotif();
}
function stopLogomotifTimer() {
  clearInterval(lmTimerId);
  lmTimerId = null;
}
function tickLogomotif() {
  if (!lmRound || lmRound.owner !== lmOwner()) return stopLogomotifTimer();
  renderLogomotifTime();
  if (Date.now() >= lmRound.deadline) {
    lmRound.timedOut = true;
    finishLogomotif(false);
  }
}
function renderLogomotifTime() {
  let left = LM_DURATION_MS;
  if (lmRound.over) left = lmRound.timeLeft || 0;
  else if (lmRound.deadline) left = Math.max(0, lmRound.deadline - Date.now());
  const seconds = Math.ceil(left / 1000);
  lmEl("lg-time").textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  lmEl("lg-timefill").style.width = `${(left / LM_DURATION_MS) * 100}%`;
  lmEl("lg-card").classList.toggle("low-time", seconds <= 30);
}

// ---------- Arama ve tahmin ----------
function resetLogomotifInput() {
  lmEl("lg-input").value = "";
  closeLogomotifList();
  lmEl("lg-note").textContent = "";
}
function closeLogomotifList() {
  lmMatches = [];
  lmEl("lg-list").classList.add("hidden");
  lmEl("lg-list").innerHTML = "";
}

async function handleLogomotifSearch() {
  await fetchLogomotifClubs();
  const query = lmFold(lmEl("lg-input").value);
  if (!query || !lmRound || lmRound.over) return closeLogomotifList();
  const starts = lmClubs.filter(c => lmFold(c).startsWith(query));
  const includes = query.length > 1 ? lmClubs.filter(c => !lmFold(c).startsWith(query) && lmFold(c).includes(query)) : [];
  lmMatches = [...starts, ...includes].slice(0, 40);
  lmActiveIndex = 0;
  renderLogomotifList(query);
}

function renderLogomotifList(query) {
  const list = lmEl("lg-list");
  list.classList.remove("hidden");
  if (!lmMatches.length) {
    list.innerHTML = `<div class="lg-empty">Eşleşen kulüp bulunamadı</div>`;
    return;
  }
  list.innerHTML = lmMatches.map((name, i) => {
    const mark = lmFold(name).startsWith(query) ? query.length : 0;
    return `<button type="button" role="option" class="lg-item${i === lmActiveIndex ? " active" : ""}" data-index="${i}"><b>${escapeHtml(name.slice(0, mark))}</b>${escapeHtml(name.slice(mark))}</button>`;
  }).join("");
}

function submitLogomotifGuess(clubName) {
  if (!lmRound || lmRound.over || !lmRound.deadline) return;
  if (Date.now() >= lmRound.deadline) return tickLogomotif();
  const guess = lmFold(clubName);
  lmEl("lg-input").value = "";
  closeLogomotifList();

  if (guess === lmFold(LM_ANSWER)) return finishLogomotif(true);
  if (lmRound.tried.includes(guess)) return showLogomotifRepeat(); // hak gitmez

  lmRound.tried.push(guess);
  if (lmRound.tried.length >= LM_MAX_ATTEMPTS) return finishLogomotif(false);
  saveLogomotifRound();
  renderLogomotif();
}

function showLogomotifRepeat() {
  const el = lmEl("lg-warning");
  clearTimeout(lmWarningId);
  el.classList.add("hidden");
  void el.offsetWidth; // yanıp sönmeyi baştan başlatır
  el.classList.remove("hidden");
  lmWarningId = setTimeout(() => el.classList.add("hidden"), 2000);
}

const logomotifScore = () => lmRound.won ? LM_POINTS_TABLE[lmRound.tried.length] : 0;

function finishLogomotif(won) {
  stopLogomotifTimer();
  lmRound.timeLeft = Math.max(0, lmRound.deadline - Date.now());
  lmRound.over = true;
  lmRound.won = won;
  closeLogomotifList();
  lmEl("lg-input").blur();
  lmEl("lg-warning").classList.add("hidden");

  if (!lmRound.replay && !guestMode) {
    lmStore(lmKey("done", lmRound.owner), {
      saved: false,
      entry: {
        username: currentPlayer.username,
        score: logomotifScore(),
        attempts: Math.min(LM_MAX_ATTEMPTS, lmRound.tried.length + (won ? 1 : 0)) || 1,
        won,
        seconds: Math.round((LM_DURATION_MS - lmRound.timeLeft) / 1000)
      }
    });
  }
  saveLogomotifRound();
  renderLogomotif();
  if (guestMode) lmEl("lg-note").textContent = "Misafir puanları tabloya kaydedilmez.";
  else if (lmRound.replay) lmEl("lg-note").textContent = "Tabloda ilk oyununun puanı geçerli.";
  if (!lmEl("game-logomotif").classList.contains("hidden")) lmEl("lg-result").scrollIntoView({ block: "nearest" });
  loadLogomotifLeaderboard();
}

// ---------- Ekran ----------
function renderLogomotif() {
  const { tried, over, won, timedOut, deadline } = lmRound;
  lmEl("lg-balls").innerHTML = Array.from({ length: LM_MAX_ATTEMPTS }, (_, i) =>
    `<svg class="lg-ball${i < tried.length ? " spent" : ""}" viewBox="0 0 40 40" aria-hidden="true">${LM_BALL}</svg>`).join("");
  lmEl("lg-balls").setAttribute("aria-label", `${LM_MAX_ATTEMPTS - tried.length} tahmin hakkı kaldı`);
  renderLogomotifTime();

  // Tur bitince (bilindi, haklar ya da süre bitti) logonun tamamı açılır.
  const percent = over ? 100 : LM_MASK_LEVELS[Math.min(tried.length, LM_MASK_LEVELS.length - 1)];
  lmEl("lg-logo").style.clipPath = percent === 100 ? "none" : `circle(${percent}% at 50% 50%)`;

  lmEl("lg-input").disabled = !deadline;
  lmEl("lg-search").classList.toggle("hidden", over);
  lmEl("lg-result").classList.toggle("hidden", !over);
  if (!over) return;

  lmEl("lg-result").classList.toggle("lost", !won);
  lmEl("lg-result-title").textContent = won ? "TEBRİKLER!" : timedOut ? "SÜRE BİTTİ!" : "BİTTİ!";
  if (won) lmEl("lg-result-text").innerHTML = `TOPLAM PUAN : <strong>${logomotifScore()}</strong>`;
  else lmEl("lg-result-text").textContent = "PUAN KAZANAMADINIZ.";
  // Takımın adı yalnızca bilince gösterilir.
  lmEl("lg-answer").textContent = won ? LM_ANSWER : "";
  lmEl("lg-answer").classList.toggle("hidden", !won);
  lmEl("lg-reveal").classList.toggle("hidden", !over || won);
  lmEl("lg-reveal").textContent = "CEVABI GÖR";
}

function toggleLogomotifAnswer() {
  const answer = lmEl("lg-answer");
  answer.textContent = LM_ANSWER;
  const hidden = answer.classList.toggle("hidden");
  lmEl("lg-reveal").textContent = hidden ? "CEVABI GÖR" : "CEVABI GİZLE";
}

// ---------- Puan tablosu (Supabase) ----------
function logomotifEndpoint() {
  return `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.logomotifTable}`;
}

async function saveLogomotifScore() {
  if (guestMode || !currentPlayer || !isCloudEnabled()) return;
  const key = lmKey("done", currentPlayer.id);
  const record = lmRead(key);
  if (!record || record.saved) return;
  lmStore(key, { ...record, saved: true }); // aynı anda iki kez gönderilmesin
  try {
    const res = await fetch(logomotifEndpoint(), {
      method: "POST",
      headers: {
        apikey: CLOUD_CONFIG.anonKey,
        Authorization: `Bearer ${CLOUD_CONFIG.anonKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify(record.entry)
    });
    if (res.status === 409) lmEl("lg-note").textContent = "Tabloda ilk oyununun puanı geçerli.";
    else if (!res.ok) throw new Error(res.status);
  } catch (e) {
    console.error("LOGOMOTİF puanı kaydedilemedi:", e);
    lmStore(key, record);
    lmEl("lg-note").textContent = "Puanın şu an kaydedilemedi. Oyuna tekrar girdiğinde yeniden denenecek.";
  }
}

async function loadLogomotifLeaderboard() {
  await saveLogomotifScore();
  const tbody = lmEl("lm-leaderboard-body");
  const message = text => `<tr><td colspan="3" style="text-align:center;color:var(--text-muted)">${text}</td></tr>`;
  try {
    const res = await fetch(`${logomotifEndpoint()}?select=username,score&order=score.desc,seconds.asc,created_at.asc`, {
      headers: { apikey: CLOUD_CONFIG.anonKey, Authorization: `Bearer ${CLOUD_CONFIG.anonKey}` }
    });
    if (!res.ok) throw new Error(res.status);
    const rows = await res.json();
    // Başka cihazda oynamış kullanıcının yeni turu "tekrar" sayılır.
    if (!guestMode && currentPlayer && lmRound && !lmRound.over && rows.some(r => r.username === currentPlayer.username)) {
      lmRound.replay = true;
    }
    tbody.innerHTML = rows.length ? rows.map((row, i) =>
      `<tr class="${i === 0 ? "rank-1" : ""}"><td><span class="lg-rank">${i + 1}</span></td><td>${escapeHtml(row.username)}</td><td>${Number(row.score)}</td></tr>`
    ).join("") : message("Henüz puan yok. İlk sırayı sen al!");
  } catch (e) {
    tbody.innerHTML = message("Puan tablosu yüklenemedi.");
  }
}

lmEl("lg-input").addEventListener("input", handleLogomotifSearch);
lmEl("lg-input").addEventListener("keydown", e => {
  if (!lmMatches.length) return;
  if (e.key === "Enter") {
    e.preventDefault();
    submitLogomotifGuess(lmMatches[lmActiveIndex]);
  } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const step = e.key === "ArrowDown" ? 1 : -1;
    lmActiveIndex = (lmActiveIndex + step + lmMatches.length) % lmMatches.length;
    renderLogomotifList(lmFold(lmEl("lg-input").value));
    lmEl("lg-list").querySelector(".active").scrollIntoView({ block: "nearest" });
  }
});
lmEl("lg-list").addEventListener("click", e => {
  const item = e.target.closest(".lg-item");
  if (item) submitLogomotifGuess(lmMatches[Number(item.dataset.index)]);
});
