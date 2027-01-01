// OYUN 6: HIZLI ATAK

const FAST_PLAYERS_LIST = [
{ display: "Ederson", aliases: ["ederson", "ederson moraes"] },
{ display: "Alex de Souza", aliases: ["alex", "alex de souza"] },
{ display: "Roberto Carlos", aliases: ["roberto carlos", "carlos"] },
{ display: "Edu Dracena", aliases: ["edu dracena", "dracena"] },
{ display: "Deivid de Souza", aliases: ["deivid", "deivid de souza"] },
{ display: "Gökçek Vederson", aliases: ["vederson", "wederson", "gokcek vederson"] },
{ display: "Fabio Bilica", aliases: ["bilica", "fabio bilica"] },
{ display: "André Santos", aliases: ["andre santos"] },
{ display: "Cristian Baroni", aliases: ["cristian", "cristian baroni", "baroni"] },
{ display: "Diego Ribas", aliases: ["diego ribas", "diego"] },
{ display: "Fabiano Ribeiro", aliases: ["fabiano ribeiro", "fabiano"] },
{ display: "Fernandão", aliases: ["fernandao"] },
{ display: "Josef de Souza", aliases: ["josef", "josef de souza", "souza"] },
{ display: "Giuliano", aliases: ["giuliano"] },
{ display: "Jailson", aliases: ["jailson"] },
{ display: "Luiz Gustavo", aliases: ["luiz gustavo"] },
{ display: "Mauricio Lemos", aliases: ["lemos", "mauricio lemos"] },
{ display: "Lincoln Henrique", aliases: ["lincoln henrique"] },
{ display: "Gustavo Henrique", aliases: ["gustavo henrique"] },
{ display: "Rodrigo Becão", aliases: ["becao", "rodrigo becao"] },
{ display: "Fred", aliases: ["fred"] },
{ display: "Diego Carlos", aliases: ["diego carlos"] },
{ display: "Anderson Talisca", aliases: ["talisca", "anderson talisca"] },
{ display: "Cassio Lincoln", aliases: ["cassio lincoln", "lincoln"] },
{ display: "Elano Blumer", aliases: ["elano", "elano blumer"] },
{ display: "Jô", aliases: ["jo"] },
{ display: "Felipe Melo", aliases: ["felipe melo", "melo"] },
{ display: "Cris", aliases: ["cris"] },
{ display: "Alex Telles", aliases: ["alex telles", "telles"] },
{ display: "Maicon Roque", aliases: ["maicon", "maicon roque"] },
{ display: "Mariano Filho", aliases: ["mariano", "mariano filho"] },
{ display: "Fernando Reges", aliases: ["fernando", "fernando reges"] },
{ display: "Marcão Teixeira", aliases: ["marcao", "marcao teixeira"] },
{ display: "Gustavo Assunção", aliases: ["gustavo assuncao", "assuncao"] },
{ display: "Tetê", aliases: ["tete"] },
{ display: "Carlos Vinícius", aliases: ["carlos vinicius"] },
{ display: "Gabriel Sara", aliases: ["gabriel sara", "sara"] },
{ display: "Bobô", aliases: ["bobo"] },
{ display: "Mert Nobre", aliases: ["mert nobre", "marcio nobre", "nobre"] },
{ display: "Ricardinho", aliases: ["ricardinho"] },
{ display: "Rodrigo Tabata", aliases: ["tabata", "rodrigo tabata"] },
{ display: "Sidnei", aliases: ["sidnei"] },
{ display: "Edú", aliases: ["edu"] },
{ display: "Dentinho", aliases: ["dentinho"] },
{ display: "Ramon Motta", aliases: ["ramon motta", "ramon"] },
{ display: "Rhodolfo", aliases: ["rhodolfo"] },
{ display: "Marcelo Guedes", aliases: ["marcelo", "marcelo guedes"] },
{ display: "Adriano Correia", aliases: ["adriano", "adriano correia"] },
{ display: "Vágner Love", aliases: ["vagner love", "love"] },
{ display: "Douglas", aliases: ["douglas"] },
{ display: "Victor Ruiz", aliases: ["victor ruiz", "ruiz"] },
{ display: "Welinton", aliases: ["welinton", "wellington"] },
{ display: "Alex Teixeira", aliases: ["alex teixeira", "teixeira"] },
{ display: "Gabriel Paulista", aliases: ["gabriel paulista", "paulista"] },
{ display: "Jefferson", aliases: ["jefferson"] },
{ display: "Fabiano Eller", aliases: ["fabiano eller", "eller"] },
{ display: "Marcelinho", aliases: ["marcelinho"] },
{ display: "Alanzinho", aliases: ["alanzinho"] },
{ display: "Henrique", aliases: ["henrique"] },
{ display: "Flávio", aliases: ["flavio"] },
{ display: "Marlon", aliases: ["marlon"] },
{ display: "Vitor Hugo", aliases: ["vitor hugo"] },
{ display: "Bruno Peres", aliases: ["bruno peres", "peres"] },
{ display: "Joaquim", aliases: ["joaquim"] },
{ display: "Felipe Augusto", aliases: ["felipe augusto"] },
{ display: "Fabinho", aliases: ["fabinho"] }
];

const FAST_INITIAL_SECONDS = 100;
const FAST_RANKING_VIEW = "fast_attack_ranking";

let fastState = "idle"; // idle | running | finished
let fastOwner = "";
let fastEndTimestamp = 0;
let fastMaxSeconds = FAST_INITIAL_SECONDS;
let fastScore = 0;
let fastFound = [];
let fastWrong = []; // { key, label }
let fastTicker = null;
let fastFlashTimeout = null;

const fastEl = id => document.getElementById(id);

function fastSecondsLeft() {
  if (fastState === "idle") return FAST_INITIAL_SECONDS;
  return Math.max(0, (fastEndTimestamp - Date.now()) / 1000);
}

function updateFastTimerUI() {
  const left = fastSecondsLeft();
  fastEl("fast-time-text").textContent = Math.ceil(left);
  fastEl("fast-bar-fill").style.width = Math.min(100, (left / fastMaxSeconds) * 100) + "%";
  const stage = fastEl("fast-play-step");
  stage.classList.toggle("warn", left <= 35 && left > 15);
  stage.classList.toggle("danger", left <= 15);
}

function setFastFeedback(text, type) {
  clearTimeout(fastFlashTimeout);
  const el = fastEl("fast-feedback");
  el.className = "ha-feedback";
  el.textContent = text;
  if (!text) return;
  void el.offsetWidth; // animasyonu baştan başlatır
  el.classList.add(type);
  if (type === "repeat") fastFlashTimeout = setTimeout(() => setFastFeedback(""), 1500);
}

function renderFastAnswers() {
  const fill = (kind, names) => {
    fastEl(`fast-${kind}-group`).classList.toggle("hidden", names.length === 0);
    fastEl(`fast-${kind}-list`).innerHTML = names.map(n => `<li>${escapeHtml(n)}</li>`).join("");
  };
  fill("ok", fastFound);
  fill("no", fastWrong.map(w => w.label));
}

/* Ekranı mevcut oyun durumuna göre çizer */
function renderFastScreen() {
  const finished = fastState === "finished";
  fastEl("fast-play-step").classList.toggle("hidden", finished);
  fastEl("fast-finish-screen").classList.toggle("hidden", !finished);
  fastEl("fast-score").textContent = fastScore;
  renderFastAnswers();
  updateFastTimerUI();
}

function resetFastState() {
  clearInterval(fastTicker);
  fastState = "idle";
  fastScore = 0;
  fastFound = [];
  fastWrong = [];
  fastMaxSeconds = FAST_INITIAL_SECONDS;
  fastEl("fast-guess-input").value = "";
  fastEl("fast-save-note").textContent = "";
  fastEl("fast-all-grid").classList.add("hidden");
  fastEl("fast-reveal-btn").textContent = "Cevapları Gör";
  setFastFeedback("");
}

function initFastAttackGame() {
  const player = currentPlayer ? currentPlayer.username : "";
  if (player !== fastOwner) { resetFastState(); fastOwner = player; }
  renderFastScreen();
  refreshFastLeaderboard();
  if (fastState === "idle") openFastHelp();
}

function openFastHelp() {
  const dialog = fastEl("fast-help");
  if (!dialog.open) dialog.showModal();
}

function closeFastHelp() {
  fastEl("fast-help").close();
}

function startFastAttack() {
  if (fastState !== "idle") return;
  fastState = "running";
  fastEndTimestamp = Date.now() + FAST_INITIAL_SECONDS * 1000;
  fastTicker = setInterval(() => {
    if (Date.now() >= fastEndTimestamp) finishFastAttack();
    else updateFastTimerUI();
  }, 200);
  updateFastTimerUI();
  fastEl("fast-guess-input").focus();
}

// "+5 sn" sürenin yanında 1,5 saniyede uçar.
function flyFastBonus() {
  const fly = document.createElement("span");
  fly.className = "ha-fly";
  fly.textContent = "+5 sn";
  fly.addEventListener("animationend", () => fly.remove());
  document.querySelector("#game-fast .ha-time").appendChild(fly);
}

function submitFastGuess() {
  if (fastState === "idle") startFastAttack();
  if (fastState !== "running") return;
  if (Date.now() >= fastEndTimestamp) { finishFastAttack(); return; }

  const input = fastEl("fast-guess-input");
  const raw = input.value.trim();
  const guess = normalizeText(raw);
  if (!guess) return;
  input.value = "";
  input.focus();

  const match = FAST_PLAYERS_LIST.find(p =>
    [p.display, ...p.aliases].map(normalizeText).includes(guess));

  if (match ? fastFound.includes(match.display) : fastWrong.some(w => w.key === guess)) {
    setFastFeedback("BUNU ZATEN DENEDİNİZ !", "repeat");
    return;
  }

  if (match) {
    fastFound.unshift(match.display);
    fastScore += 10;
    fastEndTimestamp += 5000;
    flyFastBonus();
    fastMaxSeconds = Math.max(fastMaxSeconds, fastSecondsLeft());
    setFastFeedback("");
  } else {
    fastWrong.unshift({ key: guess, label: raw });
    setFastFeedback("");
  }

  fastEl("fast-score").textContent = fastScore;
  renderFastAnswers();
  updateFastTimerUI();
  if (fastFound.length === FAST_PLAYERS_LIST.length) finishFastAttack();
}

async function finishFastAttack() {
  if (fastState !== "running") return;
  fastState = "finished";
  clearInterval(fastTicker);

  const perfect = fastFound.length === FAST_PLAYERS_LIST.length;
  fastEl("fast-finish-title").textContent = perfect ? "TEBRİKLER !" : "SÜRE DOLDU !";
  fastEl("fast-finish-score").textContent = perfect ? "TAM PUAN." : `${fastScore} PUAN KAZANDINIZ.`;
  fastEl("fast-finish-screen").classList.toggle("perfect", perfect);
  renderFastScreen();
  fastEl("fast-guess-input").blur();

  await saveFastScore(fastScore);
}

function fastRestUrl(path) {
  return `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${path}`;
}

async function saveFastScore(score) {
  const note = fastEl("fast-save-note");
  if (guestMode) { note.textContent = "Misafir puanları tabloya kaydedilmez."; return; }
  if (!currentPlayer || currentPlayer.username !== fastOwner) return;
  note.textContent = "Puanın kaydediliyor...";
  try {
    // Oturum bilgisi auth.js tarafından isteğe eklenir
    const res = await fetch(fastRestUrl(CLOUD_CONFIG.fastTable), {
      method: "POST",
      headers: { apikey: CLOUD_CONFIG.anonKey, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ username: currentPlayer.username, score })
    });
    if (res.status === 409) { // bu kullanıcının puanı zaten kayıtlı
      note.textContent = "İlk puanın geçerli. Bu puan tabloya eklenmedi.";
      return;
    }
    if (!res.ok) throw new Error("save");
    note.textContent = "Puanın tabloya kaydedildi.";
    await refreshFastLeaderboard();
  } catch (_) {
    note.textContent = "Puan kaydedilemedi. Bağlantını kontrol et.";
  }
}

async function refreshFastLeaderboard() {
  const body = fastEl("fast-leaderboard-body");
  const message = text => `<tr><td colspan="2" class="ha-empty">${text}</td></tr>`;
  try {
    const res = await fetch(fastRestUrl(`${FAST_RANKING_VIEW}?select=username,score&order=score.desc,created_at.asc&limit=100`), {
      headers: { apikey: CLOUD_CONFIG.anonKey, Authorization: `Bearer ${CLOUD_CONFIG.anonKey}` }
    });
    if (!res.ok) throw new Error("read");
    const rows = await res.json();
    body.innerHTML = rows.length
      ? rows.map((r, i) => `<tr class="${i === 0 ? "rank-1" : ""}">
          <td>${rankBadge(i)}${escapeHtml(r.username)}</td><td>${Number(r.score)}</td></tr>`).join("")
      : message("Henüz puan yok. İlk sırayı sen al!");
  } catch (_) {
    body.innerHTML = message("Puan tablosu şu an yüklenemedi.");
  }
}

function toggleFastAllAnswers() {
  const grid = fastEl("fast-all-grid");
  const show = grid.classList.contains("hidden");
  if (show) {
    grid.innerHTML = FAST_PLAYERS_LIST.map(p =>
      `<li class="${fastFound.includes(p.display) ? "hit" : ""}">${escapeHtml(p.display)}</li>`).join("");
  }
  grid.classList.toggle("hidden", !show);
  fastEl("fast-reveal-btn").textContent = show ? "Cevapları Gizle" : "Cevapları Gör";
}

function resetFastAttack() {
  resetFastState();
  renderFastScreen();
  startFastAttack();
}

// Nasıl Oynanır kapanınca (çarpı veya Esc) süre başlar
fastEl("fast-help").addEventListener("close", () => {
  if (!fastEl("game-fast").classList.contains("hidden")) startFastAttack();
});

fastEl("fast-guess-input").addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); submitFastGuess(); }
});
