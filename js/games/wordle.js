// OYUN 8: HARF-SPACE
// ==========================================
const WORDLE_TARGET_DISPLAY = "BERKAN KUTLU";
const WORDLE_WORDS = WORDLE_TARGET_DISPLAY.split(" ");
const WORDLE_LETTERS = WORDLE_WORDS.join("").split("");
const WORDLE_MAX_GUESSES = 6;
const WORDLE_POINTS = [100, 90, 80, 70, 60, 50];
const WORDLE_DURATION_MS = 4 * 60 * 1000;
const WORDLE_KEYBOARD_ROWS = [
  ["E", "R", "T", "Y", "U", "I", "O", "P", "Ğ", "Ü"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ş", "İ"],
  ["Z", "C", "V", "B", "N", "M", "Ö", "Ç"],
  ["DEL", "ENTER"]
];

let wordleRound = null;
let wordleInput = "";
let wordleTimerId = null;
let wordleWarningId = null;
let wordleSaving = false;

const hsEl = id => document.getElementById(id);
const toTrUpper = ch => ch.toLocaleUpperCase("tr-TR");

// ---------- Oyuncu ve yerel kayıt ----------
function wordleOwner() {
  if (!currentPlayer) return "";
  return guestMode ? currentPlayer.username : currentPlayer.id;
}
function wordleStoreKey(type, owner) {
  return `harfspace_${type}_${WORDLE_TARGET_DISPLAY}_${owner}`;
}
function wordleRead(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch (_) { return null; }
}
function wordleWrite(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch (_) { /* Depolama kapalıysa oyun yine çalışır. */ }
}

// ---------- Tur yönetimi ----------
function newWordleRound() {
  const owner = wordleOwner();
  const first = wordleRead(wordleStoreKey("first", owner));
  return { owner, guesses: [], deadline: null, over: false, won: false, timedOut: false, replay: Boolean(first) };
}

// Yalnızca ilk tur saklanır: sayfayı yenilemek süreyi ve hakları sıfırlamaz.
function saveWordleRound() {
  if (wordleRound.replay) return;
  wordleWrite(wordleStoreKey("round", wordleRound.owner), wordleRound.over ? null : wordleRound);
}

function initWordleGame() {
  const owner = wordleOwner();
  if (!wordleRound || wordleRound.owner !== owner || wordleRound.over) {
    stopWordleTimer();
    wordleInput = "";
    const saved = wordleRead(wordleStoreKey("round", owner));
    const first = wordleRead(wordleStoreKey("first", owner));
    wordleRound = saved && !first ? saved : newWordleRound();
  }
  hsEl("hs-warning").classList.add("hidden");
  renderWordle();
  if (wordleRound.deadline) startWordleTimer();
  loadWordleLeaderboard();
  openWordleHelp();
}

function replayWordle() {
  stopWordleTimer();
  wordleInput = "";
  wordleRound = newWordleRound();
  renderWordle();
  beginWordleClock();
}

// ---------- Nasıl oynanır penceresi ----------
function openWordleHelp() {
  const dialog = hsEl("hs-help");
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function closeWordleHelp() {
  hsEl("hs-help").close();
}
// Süre, pencere ilk kez kapatıldığında başlar (çarpı veya Esc).
hsEl("hs-help").addEventListener("close", () => {
  if (wordleRound && !wordleRound.over && !wordleRound.deadline) beginWordleClock();
});

// ---------- Süre ----------
function beginWordleClock() {
  wordleRound.deadline = Date.now() + WORDLE_DURATION_MS;
  saveWordleRound();
  startWordleTimer();
}
function startWordleTimer() {
  stopWordleTimer();
  if (wordleRound.over) return;
  wordleTimerId = setInterval(tickWordleTimer, 250);
  tickWordleTimer();
}
function stopWordleTimer() {
  clearInterval(wordleTimerId);
  wordleTimerId = null;
}
function tickWordleTimer() {
  if (!wordleRound || wordleRound.owner !== wordleOwner()) return stopWordleTimer();
  renderWordleTime();
  if (Date.now() >= wordleRound.deadline) {
    wordleRound.timedOut = true;
    finishWordle(false);
  }
}
function renderWordleTime() {
  let left = WORDLE_DURATION_MS;
  if (wordleRound.over) left = wordleRound.timeLeft || 0;
  else if (wordleRound.deadline) left = Math.max(0, wordleRound.deadline - Date.now());
  const seconds = Math.ceil(left / 1000);
  hsEl("hs-time").textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  hsEl("hs-timefill").style.width = `${(left / WORDLE_DURATION_MS) * 100}%`;
  hsEl("hs-card").classList.toggle("low-time", seconds <= 30);
}

// ---------- Oyun mantığı ----------
function evaluateWordleGuess(letters) {
  const states = Array(WORDLE_LETTERS.length).fill("absent");
  const remaining = {};
  WORDLE_LETTERS.forEach((ch, i) => {
    if (letters[i] === ch) states[i] = "correct";
    else remaining[ch] = (remaining[ch] || 0) + 1;
  });
  letters.forEach((ch, i) => {
    if (states[i] !== "correct" && remaining[ch] > 0) {
      states[i] = "present";
      remaining[ch]--;
    }
  });
  return states;
}

function handleWordleKey(key) {
  if (!wordleRound || wordleRound.over || !wordleRound.deadline) return;
  if (key === "ENTER") return submitWordleGuess();
  if (key === "DEL") wordleInput = wordleInput.slice(0, -1);
  else if (wordleInput.length < WORDLE_LETTERS.length) wordleInput += key;
  renderWordleBoard();
}

function submitWordleGuess() {
  if (Date.now() >= wordleRound.deadline) return tickWordleTimer();
  if (wordleInput.length < WORDLE_LETTERS.length) return showWordleWarning();

  wordleRound.guesses.push(wordleInput);
  const isWin = evaluateWordleGuess(wordleInput.split("")).every(s => s === "correct");
  wordleInput = "";

  if (isWin || wordleRound.guesses.length >= WORDLE_MAX_GUESSES) return finishWordle(isWin);
  saveWordleRound();
  renderWordle();
}

function showWordleWarning() {
  const el = hsEl("hs-warning");
  clearTimeout(wordleWarningId);
  el.classList.add("hidden");
  void el.offsetWidth; // yanıp sönme animasyonunu baştan başlatır
  el.classList.remove("hidden");
  wordleWarningId = setTimeout(() => el.classList.add("hidden"), 1500);
}

function wordleScoreNow() {
  const { guesses, over, won } = wordleRound;
  if (over) return won ? WORDLE_POINTS[guesses.length - 1] : 0;
  return WORDLE_POINTS[guesses.length];
}

function finishWordle(won) {
  stopWordleTimer();
  wordleRound.timeLeft = Math.max(0, wordleRound.deadline - Date.now());
  wordleRound.over = true;
  wordleRound.won = won;
  wordleInput = "";
  hsEl("hs-warning").classList.add("hidden");

  if (!wordleRound.replay && !guestMode) {
    const key = wordleStoreKey("first", wordleRound.owner);
    if (!wordleRead(key)) {
      wordleWrite(key, {
        score: wordleScoreNow(),
        attempts: Math.max(1, wordleRound.guesses.length),
        saved: false
      });
    }
  }
  saveWordleRound();
  renderWordle();
  if (!hsEl("game-wordle").classList.contains("hidden")) {
    hsEl("hs-result").scrollIntoView({ block: "nearest" });
  }
  loadWordleLeaderboard();
}

// ---------- Ekran ----------
function renderWordle() {
  renderWordleBoard();
  renderWordleKeyboard();
  renderWordleStats();
  renderWordleResult();
}

function renderWordleStats() {
  const { guesses, over, won } = wordleRound;
  const used = over && won ? guesses.length - 1 : guesses.length;
  const ball = spent => `<svg class="hs-ball${spent ? " spent" : ""}" viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="19" fill="#eef4ff" stroke="#bcd6f5" stroke-width="2"/>
    <path fill="#3b5998" d="M20 12l7.6 5.5-2.9 9h-9.4l-2.9-9zM15 2.2h10L20 7zM35.5 10l3 9.5-6.3-3zM33 33l-8 5.6.8-7zM7 33l8 5.6-.8-7zM4.5 10l-3 9.5 6.3-3z"/>
    <path stroke="#3b5998" stroke-width="1.6" d="M20 12V7M27.6 17.5l4.6-1M24.7 26.5l1.1 5.1M15.3 26.5l-1.1 5.1M12.4 17.5l-4.6-1"/></svg>`;
  hsEl("hs-balls").innerHTML = Array.from({ length: WORDLE_MAX_GUESSES }, (_, i) => ball(i < used)).join("");
  hsEl("hs-balls").setAttribute("aria-label", `${WORDLE_MAX_GUESSES - used} tahmin hakkı kaldı`);
  hsEl("wordle-score").textContent = wordleScoreNow();
  renderWordleTime();
}

function renderWordleBoard() {
  const { guesses, over } = wordleRound;
  hsEl("wordle-board").innerHTML = Array.from({ length: WORDLE_MAX_GUESSES }, (_, row) => {
    const submitted = guesses[row];
    const states = submitted ? evaluateWordleGuess(submitted.split("")) : null;
    const text = submitted || (row === guesses.length && !over ? wordleInput : "");
    let cursor = 0;
    const words = WORDLE_WORDS.map(word => {
      const tiles = word.split("").map(() => {
        const i = cursor++;
        const cls = states ? states[i] : text[i] ? "filled" : "";
        return `<div class="hs-tile ${cls}">${text[i] || ""}</div>`;
      }).join("");
      return `<div class="hs-word" style="flex:${word.length} 1 0">${tiles}</div>`;
    }).join("");
    return `<div class="hs-row">${words}</div>`;
  }).join("");
}

function renderWordleKeyboard() {
  const keyStates = {};
  const rank = { absent: 1, present: 2, correct: 3 };
  wordleRound.guesses.forEach(guess => {
    evaluateWordleGuess(guess.split("")).forEach((state, i) => {
      const ch = guess[i];
      if (!keyStates[ch] || rank[state] > rank[keyStates[ch]]) keyStates[ch] = state;
    });
  });
  const kb = hsEl("wordle-keyboard");
  kb.classList.toggle("hidden", wordleRound.over);
  kb.innerHTML = WORDLE_KEYBOARD_ROWS.map(row => `<div class="hs-key-row">${row.map(key => {
    const cls = key === "DEL" ? "del" : key === "ENTER" ? "send" : keyStates[key] || "";
    const label = key === "DEL" ? `<svg viewBox="0 0 32 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3h19v18H10L2 12zM15 8l8 8M23 8l-8 8"/></svg>Sil` : key === "ENTER" ? "Gönder" : key;
    return `<button type="button" class="hs-key ${cls}" onclick="handleWordleKey('${key}')">${label}</button>`;
  }).join("")}</div>`).join("");
}

function renderWordleResult() {
  const box = hsEl("hs-result");
  const { over, won, timedOut, replay } = wordleRound;
  box.classList.toggle("hidden", !over);
  hsEl("hs-answer").classList.add("hidden");
  if (!over) return;

  box.classList.toggle("lost", !won);
  hsEl("hs-result-title").textContent = won ? "TEBRİKLER!" : "MAALESEF !";
  if (won) hsEl("hs-result-text").innerHTML = `TOPLAM PUAN : <strong>${wordleScoreNow()}</strong>`;
  else hsEl("hs-result-text").textContent = timedOut ? "SÜRE DOLDU." : "TAHMİNLER BİTTİ.";
  hsEl("hs-result-note").textContent = guestMode
    ? "Misafir puanları tabloya kaydedilmez."
    : replay ? "Tabloda ilk oyununun puanı geçerli." : "";
  hsEl("hs-reveal-btn").classList.toggle("hidden", won);
  hsEl("hs-reveal-btn").textContent = "CEVABI GÖR";
}

function toggleWordleAnswer() {
  const answer = hsEl("hs-answer");
  answer.textContent = WORDLE_TARGET_DISPLAY;
  const hidden = answer.classList.toggle("hidden");
  hsEl("hs-reveal-btn").textContent = hidden ? "CEVABI GÖR" : "CEVABI GİZLE";
}

// ---------- Puan tablosu (Supabase) ----------
function wordleEndpoint() {
  return `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.wordleTable}`;
}

// İlk oyunun puanını bir kez gönderir; bağlantı hatasında sonraki girişte yeniden dener.
async function saveWordleScore() {
  if (wordleSaving || guestMode || !currentPlayer || !isCloudEnabled()) return;
  const player = currentPlayer;
  const key = wordleStoreKey("first", player.id);
  const first = wordleRead(key);
  if (!first || first.saved) return;

  wordleSaving = true;
  try {
    const res = await fetch(wordleEndpoint(), {
      method: "POST",
      headers: {
        apikey: CLOUD_CONFIG.anonKey,
        Authorization: `Bearer ${CLOUD_CONFIG.anonKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify({ username: player.username, score: first.score, attempts: first.attempts })
    });
    // 409: bu kullanıcının ilk puanı zaten kayıtlı
    if (res.ok || res.status === 409) wordleWrite(key, { ...first, saved: true });
    else throw new Error(res.status);
  } catch (e) {
    console.error("HARF-SPACE puanı kaydedilemedi:", e);
    hsEl("hs-result-note").textContent = "Puanın şu an kaydedilemedi. Oyuna tekrar girdiğinde yeniden denenecek.";
  } finally {
    wordleSaving = false;
  }
}

async function loadWordleLeaderboard() {
  await saveWordleScore();
  const tbody = hsEl("wordle-leaderboard-body");
  const message = text => `<tr><td colspan="2" style="text-align:center; color:var(--text-muted)">${text}</td></tr>`;
  try {
    const res = await fetch(`${wordleEndpoint()}?select=username,score&order=score.desc,created_at.asc`, {
      headers: { apikey: CLOUD_CONFIG.anonKey, Authorization: `Bearer ${CLOUD_CONFIG.anonKey}` }
    });
    if (!res.ok) throw new Error(res.status);
    const rows = await res.json();

    // Başka cihazdan daha önce oynamış kullanıcı da "tekrar" sayılır.
    if (!guestMode && currentPlayer && wordleRound && !wordleRound.over
        && !wordleRead(wordleStoreKey("first", currentPlayer.id))
        && rows.some(r => r.username === currentPlayer.username)) {
      wordleRound.replay = true;
    }

    tbody.innerHTML = rows.length ? rows.map((row, i) => `
      <tr class="${i === 0 ? "rank-1" : ""}">
        <td>${["🥇", "🥈", "🥉"][i] || `${i + 1}.`} ${escapeHtml(row.username)}</td>
        <td>${Number(row.score)}</td>
      </tr>`).join("") : message("Henüz puan yok. İlk sırayı sen al!");
  } catch (e) {
    tbody.innerHTML = message("Puan tablosu yüklenemedi.");
  }
}

// ---------- Fiziksel klavye ----------
document.addEventListener("keydown", e => {
  if (hsEl("game-wordle").classList.contains("hidden") || hsEl("app-container").classList.contains("hidden")) return;
  if (hsEl("hs-help").open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (!wordleRound || wordleRound.over) return;
  const active = document.activeElement;
  if (active && active.tagName === "INPUT") return;
  // Odaktaki klavye dışı butonlar Enter ile normal çalışsın
  if (e.key === "Enter" && active && active.tagName === "BUTTON" && !active.classList.contains("hs-key")) return;

  let key = "";
  if (e.key === "Backspace") key = "DEL";
  else if (e.key === "Enter") key = "ENTER";
  else if (e.key.length === 1 && WORDLE_KEYBOARD_ROWS.flat().includes(toTrUpper(e.key))) key = toTrUpper(e.key);
  if (!key) return;
  e.preventDefault();
  handleWordleKey(key);
});

// ==========================================
