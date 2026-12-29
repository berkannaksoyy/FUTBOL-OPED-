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

function careerBall(full) {
  const inside = full
    ? '<path d="M20 12l7.600 5.500-2.900 9h-9.400l-2.900-9z" fill="#0b1c40"/><path d="M20 12V3M27.600 17.500l8.600-2.800M24.700 26.500l5.300 7.300M15.300 26.500L10 33.800M12.400 17.500l-8.600-2.800" stroke="#0b1c40" stroke-width="2" fill="none"/>'
    : "";
  return `<svg class="kk-ball${full ? "" : " empty"}" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18"/>${inside}</svg>`;
}

function renderCareerBalls() {
  const left = CAREER_POINTS.length - careerWrong;
  const box = careerEl("career-balls");
  box.innerHTML = CAREER_POINTS.map((_, i) => careerBall(i < left)).join("");
  box.setAttribute("aria-label", `Kalan tahmin hakkı: ${left}`);
}

function initCareerGame() {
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
  openCareerHelp();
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
    setCareerLocked(true);
    showCareerOverlay("win", `<strong>TEBRİKLER !</strong><span>PUANINIZ : ${score}</span>`);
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
    careerOver = true;
    showCareerOverlay("lose", `<strong>YANLIŞ CEVAP !</strong><span>Tahmin haklarınız bitti.</span>
      <button type="button" class="btn-primary" onclick="showCareerAnswer()">Cevabı Gör</button>`);
    saveCareerScore(0);
  }
}

function showCareerAnswer() {
  showCareerOverlay("win", `<span>Doğru cevap</span><strong>${careerPlayer.name}</strong>`);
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
  body.innerHTML = rows.map(([name, score]) => `<tr><td>${escapeHtml(name)}</td><td>${score}</td></tr>`).join("");
}

document.getElementById("career-input").addEventListener("keydown", e => {
  if (e.key === "Enter") checkCareerGuess();
});
