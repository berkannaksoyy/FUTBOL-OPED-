// ==========================================
// OYUN 3: YAKLAŞAN KAZANIR
// ==========================================
const closestQuestions = [
{ q: "Real Madrid Şampiyonlar Ligi'ni kaç kez kazanmıştır?", answer: 15 },
{ q: "Paris Saint-Germain'in kuruluş yılı kaçtır?", answer: 1970 },
{ q: "Barcelona'nın kaç La Liga şampiyonluğu vardır?", answer: 29 },
{ q: "Fenerbahçe Süper Lig tarihinde toplam kaç puan toplamıştır? (17 Aralık 2026 itibarıyla)", answer: 4539 },
{ q: "Beşiktaş namağlup lider çıktığı UCL grubunda kaç gol atmıştır?", answer: 11 },
{ q: "Liverpool'un Premier Lig'de en uzun şampiyon olamama serisi kaç yıldır?", answer: 28 },
{ q: "Arsenal namağlup şampiyon olduğunda kaç beraberlik almıştır?", answer: 12 },
{ q: "Mohamed Salah'ın Premier Lig'de toplam kaç golü vardır?", answer: 193 },
{ q: "Okan Buruk Inter'de kaç maç oynamıştır?", answer: 42 },
{ q: "Emre Belözoğlu Newcastle'da kaç gol atmıştır?", answer: 6 },
{ q: "Vincenzo Italiano Konferans Ligi'nde Fiorentina ile iki kez ikinci olurken takımı bu iki turnuvada toplam kaç gol atmıştır?", answer: 66 }
];

const CLOSEST_TABLE = "closest_leaderboard";
const CLOSEST_SECONDS = 15;
const CLOSEST_TIMEOUT_GUESS = 1000; // süre dolunca kabul edilen cevap

let closestCurrentQIdx = 0;
let closestUserGuesses = [];
let closestStarted = false;
let closestDeadline = 0;
let closestTimerId = null;

const closestEl = id => document.getElementById(id);

function closestPoints(diff) {
  if (diff >= 1000) return 0;
  const steps = [[50, 100], [100, 80], [200, 70], [300, 60], [400, 50], [600, 40], [800, 30]];
  const step = steps.find(([max]) => diff <= max);
  return step ? step[1] : 20;
}

const closestNumber = n => Number(n.toFixed(2)).toString();

function initClosestGame() {
  stopClosestTimer();
  closestCurrentQIdx = 0;
  closestUserGuesses = [];
  closestStarted = false;
  closestEl("closest-question-step").classList.add("hidden");
  closestEl("closest-finished-step").classList.add("hidden");
  loadClosestLeaderboard();
  openClosestHelp();
}

function openClosestDialog(id) {
  const dialog = closestEl(id);
  if (!dialog.open) dialog.showModal();
}

function closeClosestDialog(id) {
  closestEl(id).close();
}

function openClosestHelp() { openClosestDialog("closest-help"); }

function openClosestDetails() {
  openClosestDialog("closest-details");
  loadClosestLeaderboard();
}

// Oyun, "Nasıl Oynanır" penceresi ilk kez kapatıldığında başlar.
closestEl("closest-help").addEventListener("close", () => {
  if (closestStarted) return;
  closestStarted = true;
  closestEl("closest-question-step").classList.remove("hidden");
  renderClosestQuestion();
});

function renderClosestProgress() {
  closestEl("closest-progress").innerHTML = closestQuestions
    .map((_, i) => `<i class="${i < closestCurrentQIdx ? "done" : i === closestCurrentQIdx ? "now" : ""}"></i>`)
    .join("");
}

function renderClosestQuestion() {
  const number = closestCurrentQIdx + 1;
  renderClosestProgress();
  closestEl("closest-current-index").textContent = number;
  closestEl("closest-question-text").textContent = `${number}. ${closestQuestions[closestCurrentQIdx].q}`;
  closestEl("closest-question-error").textContent = "";
  const input = closestEl("closest-answer-input");
  input.value = "";
  input.focus();
  startClosestTimer();
}

function startClosestTimer() {
  stopClosestTimer();
  closestDeadline = Date.now() + CLOSEST_SECONDS * 1000;
  tickClosestTimer();
  closestTimerId = setInterval(tickClosestTimer, 200);
}

function stopClosestTimer() {
  clearInterval(closestTimerId);
  closestTimerId = null;
}

function tickClosestTimer() {
  // Oyuncu menüye döndüyse veya çıkış yaptıysa sayaç durur.
  if (closestEl("game-closest").classList.contains("hidden") ||
      closestEl("app-container").classList.contains("hidden")) return stopClosestTimer();

  const left = Math.max(0, Math.ceil((closestDeadline - Date.now()) / 1000));
  const timer = closestEl("closest-timer");
  timer.textContent = `${left} sn`;
  timer.classList.toggle("low", left <= 5);
  if (left === 0) recordClosestGuess(CLOSEST_TIMEOUT_GUESS);
}

function submitClosestAnswer() {
  const raw = closestEl("closest-answer-input").value.trim();
  if (Date.now() >= closestDeadline) return recordClosestGuess(CLOSEST_TIMEOUT_GUESS);
  if (raw === "" || !Number.isFinite(Number(raw))) {
    closestEl("closest-question-error").textContent = "Lütfen geçerli bir sayı yaz.";
    return;
  }
  recordClosestGuess(Number(raw));
}

function recordClosestGuess(guess) {
  if (closestCurrentQIdx >= closestQuestions.length) return;
  stopClosestTimer();
  const diff = Math.abs(guess - closestQuestions[closestCurrentQIdx].answer);
  closestUserGuesses.push({ guess, diff });
  closestCurrentQIdx++;
  if (closestCurrentQIdx < closestQuestions.length) renderClosestQuestion();
  else finishClosestGame();
}

function finishClosestGame() {
  const total = key => closestUserGuesses.reduce((sum, item) => sum + item[key], 0);
  const avgDiff = Number((total("diff") / closestQuestions.length).toFixed(2));
  const result = {
    score: closestPoints(avgDiff), // puan, 11 sorunun ortalama sapmasına göre verilir
    avg_diff: avgDiff,
    exact_hits: closestUserGuesses.filter(item => item.diff === 0).length
  };

  closestEl("closest-question-step").classList.add("hidden");
  closestEl("closest-finished-step").classList.remove("hidden");
  closestEl("closest-result-diff").textContent = result.avg_diff;
  closestEl("closest-result-exact").textContent = result.exact_hits;
  closestEl("closest-result-score").textContent = result.score;
  closestEl("closest-answers").classList.add("hidden");
  closestEl("closest-answers-btn").textContent = "Cevapları Gör";
  closestEl("closest-answers").innerHTML = closestQuestions.map((item, i) => {
    const mine = closestUserGuesses[i];
    return `<li><p>${i + 1}. ${item.q}</p>
      <div><span>Doğru cevap: <b>${item.answer}</b></span><span>Tahminin: <b>${closestNumber(mine.guess)}</b></span></div></li>`;
  }).join("");

  saveClosestScore(result);
}

function replayClosestGame() {
  stopClosestTimer();
  closestCurrentQIdx = 0;
  closestUserGuesses = [];
  closestStarted = true;
  closestEl("closest-finished-step").classList.add("hidden");
  closestEl("closest-question-step").classList.remove("hidden");
  renderClosestQuestion();
}

function toggleClosestAnswers() {
  const hidden = closestEl("closest-answers").classList.toggle("hidden");
  closestEl("closest-answers-btn").textContent = hidden ? "Cevapları Gör" : "Cevapları Gizle";
}

// Sadece kayıtlı kullanıcılar kaydedilir; ilk sonuç geçerlidir.
async function saveClosestScore(result) {
  const note = closestEl("closest-save-note");
  note.textContent = "";
  if (guestMode || !currentPlayer) {
    note.textContent = "Misafir sonuçları Puan Tablosuna yazılmaz. Sıralamaya girmek için kayıt ol.";
    return;
  }
  if (!SUPABASE_CLIENT) {
    note.textContent = "Puanın kaydedilemedi.";
    return;
  }
  const { error } = await SUPABASE_CLIENT.from(CLOSEST_TABLE).insert({
    username: currentPlayer.username, ...result
  });
  if (error?.code === "23505") {
    note.textContent = "Puan Tablosunda ilk sonucun geçerlidir.";
  } else if (error) {
    console.warn("Skor kaydedilemedi:", error.message);
    note.textContent = "Puanın kaydedilemedi.";
  }
  loadClosestLeaderboard();
}

async function loadClosestLeaderboard() {
  const body = closestEl("closest-leaderboard-body");
  const details = closestEl("closest-details-body");
  const message = text => {
    body.innerHTML = `<tr><td colspan="2">${text}</td></tr>`;
    details.innerHTML = `<tr><td colspan="4">${text}</td></tr>`;
  };
  if (!SUPABASE_CLIENT) return message("Puan tablosu şu an yüklenemiyor.");
  const { data, error } = await SUPABASE_CLIENT.from(CLOSEST_TABLE)
    .select("username,score,avg_diff,exact_hits")
    .order("score", { ascending: false })
    .order("avg_diff", { ascending: true })
    .order("exact_hits", { ascending: false })
    .order("created_at", { ascending: true })
    .limit(20);
  if (error) return message("Puan tablosu şu an yüklenemiyor.");
  if (!data.length) return message("Henüz skor yok");
  body.innerHTML = data.map((r, i) => `<tr class="${i === 0 ? "rank-1" : ""}"><td>${rankBadge(i)}${escapeHtml(r.username)}</td><td>${r.score}</td></tr>`).join("");
  details.innerHTML = data.map((r, i) => `<tr class="${i === 0 ? "rank-1" : ""}"><td>${rankBadge(i)}${escapeHtml(r.username)}</td><td>${Number(r.avg_diff)}</td><td>${r.score}</td><td>${r.exact_hits} / ${closestQuestions.length}</td></tr>`).join("");
}

closestEl("closest-answer-input").addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.repeat) {
    e.preventDefault();
    submitClosestAnswer();
  }
});
