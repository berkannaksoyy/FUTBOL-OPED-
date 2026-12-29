// ==========================================
// OYUN 2: KİM ATTI ?
// ==========================================
const goalGuessMatch = {
  id: "gs-fb-2011-12-07",
  answer: "Felipe Melo",
  aliases: ["Melo"],
  competition: "SÜPER LİG · 2011-2012",
  date: "7 Aralık 2011",
  home: { name: "Galatasaray", short: "GS", colors: ["#a90432", "#fdb912"], score: 3 },
  away: { name: "Fenerbahçe", short: "FB", colors: ["#ffed00", "#002d62"], score: 1 },
  goals: [
    { side: "home", minute: "32'", scorer: "Emmanuel Eboué" },
    { side: "home", minute: "40'", scorer: "Johan Elmander" },
    { side: "home", minute: "65'", mystery: true },
    { side: "away", minute: "90+2'", scorer: "Alex de Souza" }
  ],
  hints: [
    "Oyuncu orta saha mevkiinde oynamaktadır.",
    "Brezilya milli takım formasını giymektedir.",
    "Oyuncu gol sevinçlerini pitbull taklidiyle yapar."
  ]
};

const GOAL_TABLE = "kim_atti_leaderboard";
const GOAL_POINTS = [100, 80, 70]; // 1., 2. ve 3. tahmin
const GOAL_HINT_COST = 10;
const GOAL_SECONDS = 60;

let goalWrong = 0;
let goalHintCount = 0;
let goalOver = false;
let goalFlashTimer = null;
let goalClock = null;
let goalTimeLeft = 0; // milisaniye

const goalEl = id => document.getElementById(id);

// Dolu top: gerçek futbol topu görünümü. Boş top: sadece yuvarlak çerçeve.
function goalBall(full, i) {
  if (!full) return '<svg class="gg-ball" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="none" stroke="#4f6fae" stroke-width="2"/></svg>';
  const patch = "M20 13.2l6.5 4.7-2.5 7.6h-8l-2.5-7.6z";
  const edge = [0, 72, 144, 216, 288]
    .map(a => `<path transform="rotate(${a} 20 20)" d="M15.6 2.2h8.8l1.2 4.3-5.6 3.6-5.6-3.6z"/>`).join("");
  const seams = [0, 72, 144, 216, 288]
    .map(a => `<path transform="rotate(${a} 20 20)" d="M20 13.200V10.100M20 10.100M14.400 6.500L8.600 10.400M25.600 6.500l5.800 3.900"/>`).join("");
  return `<svg class="gg-ball" viewBox="0 0 40 40" aria-hidden="true">
    <defs>
      <radialGradient id="gg-light${i}" cx="35%" cy="30%" r="75%">
        <stop offset="45%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".45"/>
      </radialGradient>
      <clipPath id="gg-clip${i}"><circle cx="20" cy="20" r="18"/></clipPath>
    </defs>
    <circle cx="20" cy="20" r="18" fill="#fff"/>
    <g clip-path="url(#gg-clip${i})">
      <g fill="#65c92a"><path d="${patch}"/>${edge}</g>
      <g fill="none" stroke="#3f8f1c" stroke-width="1">${seams}</g>
    </g>
    <circle cx="20" cy="20" r="18" fill="url(#gg-light${i})" stroke="#222" stroke-width=".8"/>
  </svg>`;
}

function renderGoalBalls() {
  const left = GOAL_POINTS.length - goalWrong;
  const box = goalEl("goal-balls");
  box.innerHTML = GOAL_POINTS.map((_, i) => goalBall(i < left, i)).join("");
  box.setAttribute("aria-label", `Kalan tahmin hakkı: ${left}`);
}

function renderGoalCard(reveal) {
  const m = goalGuessMatch;
  const team = t => `<div class="gg-team"><span class="gg-badge" style="--a:${t.colors[0]};--b:${t.colors[1]}">${t.short}</span><b>${t.name}</b></div>`;
  const pill = g => {
    const minute = `<em>${g.minute}</em>`;
    if (g.mystery && !reveal) return `<button type="button" class="gg-goal gg-mystery" onclick="goalEl('goal-input').focus()" aria-label="Eksik golcü, cevabını yaz"><span>?</span>${minute}</button>`;
    const name = `<span>${g.mystery ? m.answer : g.scorer}</span>`;
    return `<div class="gg-goal${g.mystery ? " gg-mystery" : ""}">${g.side === "home" ? name + minute : minute + name}</div>`;
  };
  goalEl("goal-scoreboard").innerHTML = `
    <div class="gg-head"><b>${m.competition}</b><span>${m.date}</span></div>
    <div class="gg-score">${team(m.home)}<div class="gg-digits"><i>${m.home.score}</i><u>-</u><i>${m.away.score}</i></div>${team(m.away)}</div>
    <div class="gg-goals">${m.goals.map(g => `<div class="gg-row ${g.side}">${pill(g)}<span class="gg-icon">⚽</span></div>`).join("")}</div>`;
}

function renderGoalTimer() {
  const seconds = Math.ceil(goalTimeLeft / 1000);
  const el = goalEl("goal-timer");
  el.textContent = `Süre: ${seconds} sn`;
  el.classList.toggle("low", seconds <= 10);
}

// Süre; nasıl oynanır penceresi açıkken ve "yanlış" uyarısı sırasında durur.
function startGoalClock() {
  clearInterval(goalClock);
  goalTimeLeft = GOAL_SECONDS * 1000;
  renderGoalTimer();
  let last = Date.now();
  goalClock = setInterval(() => {
    const now = Date.now();
    const passed = now - last;
    last = now;
    if (goalOver || goalEl("game-goalguess").classList.contains("hidden")) return clearInterval(goalClock);
    if (goalEl("goal-help").open || goalEl("goal-input").disabled) return;
    goalTimeLeft = Math.max(0, goalTimeLeft - passed);
    renderGoalTimer();
    if (!goalTimeLeft) endGoalGame("SÜRE DOLDU !", "Tahmin süreniz bitti.");
  }, 200);
}

function endGoalGame(title, text) {
  goalOver = true;
  clearInterval(goalClock);
  setGoalLocked(true);
  showGoalOverlay("lose", `<strong>${title}</strong><span>${text}</span>
    <button type="button" class="btn-primary" onclick="showGoalAnswer()">Cevabı Gör</button>`);
  saveGoalScore(0);
}

function initGoalGuessGame() {
  clearTimeout(goalFlashTimer);
  goalWrong = 0;
  goalHintCount = 0;
  goalOver = false;
  goalEl("goal-hints").innerHTML = "";
  goalEl("goal-input").value = "";
  goalEl("goal-overlay").className = "kk-overlay hidden";
  setGoalLocked(false);
  renderGoalBalls();
  renderGoalCard(false);
  loadGoalLeaderboard();
  openGoalHelp();
  startGoalClock();
}

function openGoalHelp() {
  const dialog = goalEl("goal-help");
  if (!dialog.open) dialog.showModal();
}

function closeGoalHelp() {
  goalEl("goal-help").close();
}

function setGoalLocked(locked) {
  goalEl("goal-input").disabled = locked;
  goalEl("goal-guess-btn").disabled = locked;
  goalEl("goal-hint-btn").disabled = locked || goalHintCount >= goalGuessMatch.hints.length;
}

function revealGoalHint() {
  if (goalOver || goalHintCount >= goalGuessMatch.hints.length) return;
  const text = goalGuessMatch.hints[goalHintCount++];
  goalEl("goal-hints").innerHTML += `<div class="hint-tag"><b>İpucu ${goalHintCount}:</b> ${text}</div>`;
  goalEl("goal-hint-btn").disabled = goalHintCount >= goalGuessMatch.hints.length;
}

function showGoalOverlay(type, html) {
  const overlay = goalEl("goal-overlay");
  overlay.className = `kk-overlay ${type}`;
  overlay.innerHTML = `<div class="kk-card">${html}</div>`;
  overlay.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

function checkGoalGuess() {
  if (goalOver || goalEl("goal-input").disabled) return;
  const guess = normalizeText(goalEl("goal-input").value);
  if (!guess) return;

  const answers = [goalGuessMatch.answer, ...goalGuessMatch.aliases].map(normalizeText);
  if (answers.includes(guess)) {
    const score = Math.max(0, GOAL_POINTS[goalWrong] - goalHintCount * GOAL_HINT_COST);
    goalOver = true;
    clearInterval(goalClock);
    setGoalLocked(true);
    renderGoalCard(true);
    showGoalOverlay("win", `<strong>TEBRİKLER !</strong><span>PUANINIZ : ${score}</span>`);
    saveGoalScore(score);
    return;
  }

  goalWrong++;
  renderGoalBalls();
  goalEl("goal-input").value = "";
  setGoalLocked(true);

  if (goalWrong < GOAL_POINTS.length) {
    showGoalOverlay("lose gg-flash", "<strong>YANLIŞ&nbsp;!<br>TEKRAR&nbsp;DENE.</strong>");
    goalFlashTimer = setTimeout(() => {
      goalEl("goal-overlay").className = "kk-overlay hidden";
      setGoalLocked(false);
    }, 2000);
  } else {
    endGoalGame("YANLIŞ CEVAP !", "Tahmin haklarınız bitti.");
  }
}

function showGoalAnswer() {
  renderGoalCard(true);
  goalEl("goal-overlay").className = "kk-overlay hidden";
}

// Sadece kayıtlı kullanıcılar kaydedilir; her maçta ilk sonuç geçerlidir.
async function saveGoalScore(score) {
  if (guestMode || !currentPlayer || !SUPABASE_CLIENT) return;
  const { error } = await SUPABASE_CLIENT.from(GOAL_TABLE).insert({
    username: currentPlayer.username, puzzle: goalGuessMatch.id, score
  });
  if (error && error.code !== "23505") console.warn("Skor kaydedilemedi:", error.message);
  loadGoalLeaderboard();
}

async function loadGoalLeaderboard() {
  const body = goalEl("goal-leaderboard");
  const message = text => body.innerHTML = `<tr><td colspan="2">${text}</td></tr>`;
  if (!SUPABASE_CLIENT) return message("Puan tablosu şu an yüklenemiyor.");
  const { data, error } = await SUPABASE_CLIENT.from(GOAL_TABLE).select("username,score");
  if (error) return message("Puan tablosu şu an yüklenemiyor.");
  const totals = {};
  (data || []).forEach(r => totals[r.username] = (totals[r.username] || 0) + r.score);
  const rows = Object.entries(totals).sort((a, b) => b[1] - a[1]).slice(0, 20);
  if (!rows.length) return message("Henüz skor yok");
  body.innerHTML = rows.map(([name, score]) => `<tr><td>${escapeHtml(name)}</td><td>${score}</td></tr>`).join("");
}

document.getElementById("goal-input").addEventListener("keydown", e => {
  if (e.key === "Enter") checkGoalGuess();
});
