// ==========================================
// OYUN 1: KİMİN KARİYERİ ?
// ==========================================
const careerPlayers = [
  {
    id: "victor-osimhen",
    name: "Victor Osimhen",
    aliases: ["Osimhen"],
    clubs: [
      { year: "2016-2018", club: "Wolfsburg" },
      { year: "2018-2019", club: "Charleroi" },
      { year: "2019-2020", club: "Lille" },
      { year: "2020-2024", club: "Napoli" },
      { year: "2024-Günümüz", club: "Galatasaray" }
    ],
    hints: [
      "Oyuncu forvet mevkiinde oynamaktadır.",
      "Nijerya milli takım formasını giymektedir.",
      "Türkiye'de bonservisine en çok para ödenen futbolcudur."
    ]
  }
];

const CAREER_TABLE = "career_leaderboard";
const CAREER_POINTS = [100, 80, 70]; // 1., 2. ve 3. tahmin
const CAREER_HINT_COST = 10;

let careerPlayer = careerPlayers[0];
let careerWrong = 0;
let revealedHintsCount = 0;
let careerOver = false;
let careerFlashTimer = null;

const careerEl = id => document.getElementById(id);

const CAREER_SECONDS = 120;
let careerClock = null;
let careerTimeLeft = 0; // milisaniye
const CAREER_REPLAY = '<button type="button" class="btn-primary replay-btn" onclick="initCareerGame(true)">Tekrar Oyna</button>';

function renderCareerTime() {
  const seconds = Math.ceil(careerTimeLeft / 1000);
  careerEl("career-time").textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  careerEl("career-timefill").style.width = `${careerTimeLeft / (CAREER_SECONDS * 10)}%`;
  careerEl("career-stats").classList.toggle("low-time", seconds <= 30);
}

// Süre; nasıl oynanır penceresi açıkken ve "yanlış" uyarısı sırasında durur.
function startCareerClock() {
  clearInterval(careerClock);
  careerTimeLeft = CAREER_SECONDS * 1000;
  renderCareerTime();
  let last = Date.now();
  careerClock = setInterval(() => {
    const now = Date.now();
    const passed = now - last;
    last = now;
    if (careerOver || careerEl("game-career").classList.contains("hidden")) return clearInterval(careerClock);
    if (careerEl("career-help").open || careerEl("career-input").disabled) return;
    careerTimeLeft = Math.max(0, careerTimeLeft - passed);
    renderCareerTime();
    if (!careerTimeLeft) endCareerLost("SÜRE DOLDU !", "Tahmin süreniz bitti.");
  }, 200);
}

function endCareerLost(title, text) {
  careerOver = true;
  clearInterval(careerClock);
  setCareerLocked(true);
  showCareerOverlay("lose", `<strong>${title}</strong><span>${text}</span>
    <button type="button" class="btn-primary" onclick="showCareerAnswer()">Cevabı Gör</button>${CAREER_REPLAY}`);
  saveCareerScore(0);
}

function renderCareerBalls() {
  const left = CAREER_POINTS.length - careerWrong;
  const box = careerEl("career-balls");
  box.innerHTML = CAREER_POINTS.map((_, i) => footballSVG(i >= left, "kk-ball")).join("");
  box.setAttribute("aria-label", `Kalan tahmin hakkı: ${left}`);
}

function initCareerGame(isReplay) {
  clearTimeout(careerFlashTimer);
  careerPlayer = careerPlayers[0];
  careerWrong = 0;
  revealedHintsCount = 0;
  careerOver = false;

  careerEl("career-timeline").innerHTML = careerPlayer.clubs
    .map(c => `<div class="club-step"><span class="club-years">${c.year}</span><span class="club-name">${c.club}</span></div>`)
    .join('<span class="timeline-arrow">↓</span>');
  careerEl("career-hints").innerHTML = "";
  careerEl("career-input").value = "";
  careerEl("career-overlay").className = "kk-overlay hidden";
  setCareerLocked(false);
  renderCareerBalls();
  loadCareerLeaderboard();
  if (!isReplay) openCareerHelp();
  startCareerClock();
}

function openCareerHelp() {
  const dialog = careerEl("career-help");
  if (!dialog.open) dialog.showModal();
}

function closeCareerHelp() {
  careerEl("career-help").close();
}

function setCareerLocked(locked) {
  careerEl("career-input").disabled = locked;
  careerEl("career-guess-btn").disabled = locked;
  careerEl("hint-btn").disabled = locked || revealedHintsCount >= careerPlayer.hints.length;
}

function revealCareerHint() {
  if (careerOver || revealedHintsCount >= careerPlayer.hints.length) return;
  const text = careerPlayer.hints[revealedHintsCount++];
  careerEl("career-hints").innerHTML += `<div class="hint-tag"><b>İpucu ${revealedHintsCount}:</b> ${text}</div>`;
  careerEl("hint-btn").disabled = revealedHintsCount >= careerPlayer.hints.length;
}

function showCareerOverlay(type, html) {
  const overlay = careerEl("career-overlay");
  overlay.className = `kk-overlay ${type}`;
  overlay.innerHTML = `<div class="kk-card">${html}</div>`;
  overlay.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

function checkCareerGuess() {
  if (careerOver || careerEl("career-input").disabled) return;
  const guess = normalizeText(careerEl("career-input").value);
  if (!guess) return;

  const answers = [careerPlayer.name, ...careerPlayer.aliases].map(normalizeText);
  if (answers.includes(guess)) {
    const score = Math.max(0, CAREER_POINTS[careerWrong] - revealedHintsCount * CAREER_HINT_COST);
    careerOver = true;
    clearInterval(careerClock);
    setCareerLocked(true);
    showCareerOverlay("win", `<strong>TEBRİKLER !</strong><span>PUANINIZ : ${score}</span>${CAREER_REPLAY}`);
    saveCareerScore(score);
    return;
  }

  careerWrong++;
  renderCareerBalls();
  careerEl("career-input").value = "";
  setCareerLocked(true);

  if (careerWrong < CAREER_POINTS.length) {
    showCareerOverlay("lose", "<strong>YANLIŞ&nbsp;!<br>TEKRAR&nbsp;DENE.</strong>");
    careerFlashTimer = setTimeout(() => {
      careerEl("career-overlay").className = "kk-overlay hidden";
      setCareerLocked(false);
    }, 2000);
  } else {
    endCareerLost("YANLIŞ CEVAP !", "Tahmin haklarınız bitti.");
  }
}

function showCareerAnswer() {
  showCareerOverlay("win", `<span>Doğru cevap</span><strong>${careerPlayer.name}</strong>${CAREER_REPLAY}`);
}

// Sadece kayıtlı kullanıcılar kaydedilir; her soruda ilk sonuç geçerlidir.
async function saveCareerScore(score) {
  if (guestMode || !currentPlayer || !SUPABASE_CLIENT) return;
  const { error } = await SUPABASE_CLIENT.from(CAREER_TABLE).insert({
    username: currentPlayer.username, puzzle: careerPlayer.id, score
  });
  if (error && error.code !== "23505") console.warn("Skor kaydedilemedi:", error.message);
  loadCareerLeaderboard();
}

async function loadCareerLeaderboard() {
  const body = careerEl("career-leaderboard");
  const message = text => body.innerHTML = `<tr><td colspan="2">${text}</td></tr>`;
  if (!SUPABASE_CLIENT) return message("Puan tablosu şu an yüklenemiyor.");
  const { data, error } = await SUPABASE_CLIENT.from(CAREER_TABLE).select("username,score");
  if (error) return message("Puan tablosu şu an yüklenemiyor.");
  const totals = {};
  (data || []).forEach(r => totals[r.username] = (totals[r.username] || 0) + r.score);
  const rows = Object.entries(totals).sort((a, b) => b[1] - a[1]).slice(0, 20);
  if (!rows.length) return message("Henüz skor yok");
  body.innerHTML = rows.map(([name, score], i) => `<tr class="${i === 0 ? "rank-1" : ""}"><td>${rankBadge(i)}${escapeHtml(name)}</td><td>${score}</td></tr>`).join("");
}

document.getElementById("career-input").addEventListener("keydown", e => {
  if (e.key === "Enter") checkCareerGuess();
});
