// OYUN 7: QUİZBALL
const quizQuestions = [

{

q: "Galatasaray formasıyla 2012-2013 sezonunda 11 sarı kart görüp takımın en çok sarı kart gören oyuncusu kimdir?",

options: ["Felipe Melo", "Dany Nounkeu", "Selçuk İnan", "Engin Baytar"],

answer: 2

},

{

q: "2010'da Barcelona'nın 5-0 galibiyetiyle sonuçlanan El Clasico'da Messi'nin maç istatistikleri nedir?",

options: ["1 gol", "1 gol 2 asist", "2 asist", "1 gol 1 asist"],

answer: 2

},

{

q: "2010 Şampiyonlar Ligi şampiyonu Inter'de aşağıdakilerden hangisi daha fazla maçta forma giymiştir?",

options: ["Javier Zanetti", "Maicon", "Diego Milito", "Lucio"],

answer: 0

},

{

q: "Jose Mourinho'nun \"Manchester United'la yaşadığım ikincilik kariyerimin en büyük başarısı\" sözlerini söylediği 2017-2018 sezonunda takımda en çok gol atan oyuncu kimdir?",

options: ["Anthony Martial", "Marcus Rashford", "Romelu Lukaku", "Wayne Rooney"],

answer: 2

},

{

q: "2020 Şampiyonlar Ligi finalinde Bayern Münih PSG karşısında 1-0 kazandığında golü atan oyuncu kimdir?",

options: ["Choupo-Moting", "Kingsley Coman", "Robert Lewandowski", "Gnabry"],

answer: 1

},

{

q: "2023 Türkiye Kupası Finalinde Fenerbahçe Başakşehir'i 2-0 yenip kupayı kazandığında ikinci golü kim atmıştır?",

options: ["Michy Batshuayi", "Arda Güler", "Enner Valencia", "Serdar Dursun"],

answer: 0

},

{

q: "Beşiktaş'ın Galatasaray'a karşı 5-0 kazandığı Süper Kupa finalinde 1. golün asistini kim yapmıştır?",

options: ["J. Svensson", "Rafa Silva", "Semih Kılıçsoy", "Immobile"],

answer: 0

},

{

q: "Borussia Dortmund'un son şampiyonluğu olan 2011-2012 şampiyonluğunda takımın Lewandowski'den sonra en skorer oyuncusu kimdir?",

options: ["Mario Götze", "Shinji Kagawa", "Ivan Perisic", "Kevin Großkreutz"],

answer: 1

},

{

q: "2015 Şampiyonlar Ligi finalinde Juventus Barcelona'ya 3-1 kaybettiğinde tek golünü kim atmıştır?",

options: ["Kingsley Coman", "Carlos Tevez", "Arturo Vidal", "Alvaro Morata"],

answer: 3

},

{
q: "Fenerbahçenin son şampiyon olduğu 2013-2014 senesinde ligde en fazla gol atan oyuncusu kimdir ?",
options: ["Emmanuel Emenike", "Dirk Kuyt", "Moussa Sow", "Pierre Webo"],
answer: 2
}
];

const QUIZ_SECONDS = 30;
let quizState = "idle"; // idle | running | finished
let quizOwner = "";
let quizIdx = 0;
let quizScore = 0;
let quizResults = [];
let quizDeadline = 0;
let quizTicker = null;
let quizNextTimeout = null;
let quizLocked = false;
const quizEl = id => document.getElementById(id);

function resetQuizState() {
  clearInterval(quizTicker);
  clearTimeout(quizNextTimeout);
  quizState = "idle";
  quizIdx = 0;
  quizScore = 0;
  quizResults = [];
  quizLocked = false;
  quizEl("quiz-save-note").textContent = "";
  quizEl("quiz-answers").classList.add("hidden");
  quizEl("quiz-reveal-btn").textContent = "Cevapları Gör";
  quizEl("quiz-finished-step").classList.add("hidden");
  quizEl("quiz-body").classList.remove("hidden");
  renderQuizQuestion();
}
function initQuizGame() {
  const player = currentPlayer ? currentPlayer.username : "";
  if (player !== quizOwner) { quizOwner = player; resetQuizState(); }
  else if (quizState === "idle") resetQuizState();
  refreshQuizLeaderboard();
  if (quizState === "idle") openQuizHelp();
}
function openQuizHelp() {
  if (!quizEl("quiz-help").open) quizEl("quiz-help").showModal();
}
function closeQuizHelp() {
  quizEl("quiz-help").close();
}
function startQuiz() {
  if (quizState !== "idle") return;
  quizState = "running";
  startQuizTimer();
}
function startQuizTimer() {
  clearInterval(quizTicker);
  quizDeadline = Date.now() + QUIZ_SECONDS * 1000;
  updateQuizTimer();
  quizTicker = setInterval(() => {
    // Oyun ekranı kapalıyken sorular kendiliğinden ilerlemez
    if (quizEl("game-quiz").classList.contains("hidden")) return;
    updateQuizTimer();
    if (Date.now() >= quizDeadline) answerQuiz(-1);
  }, 200);
}
function updateQuizTimer() {
  const left = quizState === "running" ? Math.max(0, (quizDeadline - Date.now()) / 1000) : QUIZ_SECONDS;
  quizEl("quiz-time").textContent = Math.ceil(left);
  quizEl("quiz-time").classList.toggle("low", left <= 10);
}
function renderQuizQuestion() {
  const item = quizQuestions[quizIdx];
  quizLocked = false;
  quizEl("quiz-progress").textContent = `${quizIdx + 1}/${quizQuestions.length}`;
  quizEl("quiz-score").textContent = quizScore;
  quizEl("quiz-bar-fill").style.width = ((quizIdx + 1) / quizQuestions.length * 100) + "%";
  quizEl("quiz-number").textContent = `SORU ${quizIdx + 1}`;
  quizEl("quiz-question").textContent = item.q;
  // Şıklar her soruda yeniden oluşturulur, önceki dokunuş takılı kalmaz
  quizEl("quiz-options").innerHTML = item.options.map((opt, i) =>
    `<button type="button" class="qb-opt" onclick="answerQuiz(${i}, this)"><b>${"ABCD"[i]}</b><span>${escapeHtml(opt)}</span></button>`).join("");
  updateQuizTimer();
}
function answerQuiz(selected, button) {
  if (quizState !== "running" || quizLocked) return;
  quizLocked = true;
  clearInterval(quizTicker);
  const correct = selected === quizQuestions[quizIdx].answer && Date.now() < quizDeadline;
  quizResults[quizIdx] = correct;
  if (correct) quizScore += 10;
  if (button) { button.classList.add(correct ? "correct" : "wrong"); button.blur(); }
  quizEl("quiz-score").textContent = quizScore;
  quizNextTimeout = setTimeout(() => {
    quizIdx++;
    if (quizIdx >= quizQuestions.length) { finishQuiz(); return; }
    renderQuizQuestion();
    startQuizTimer();
  }, 800);
}
async function finishQuiz() {
  quizState = "finished";
  const perfect = quizScore === quizQuestions.length * 10;
  quizEl("quiz-finish-title").textContent = perfect ? "TEBRİKLER !" : "QUİZ TAMAMLANDI !";
  quizEl("quiz-finish-score").textContent = perfect ? `TAM PUAN : ${quizScore}` : `TOPLAM PUAN : ${quizScore}`;
  quizEl("quiz-finished-step").classList.toggle("perfect", perfect);
  quizEl("quiz-body").classList.add("hidden");
  quizEl("quiz-finished-step").classList.remove("hidden");
  await saveQuizScore(quizScore);
}
function toggleQuizAnswers() {
  const list = quizEl("quiz-answers");
  const show = list.classList.contains("hidden");
  if (show) list.innerHTML = quizQuestions.map((item, i) =>
    `<li class="${quizResults[i] ? "hit" : ""}"><p>${i + 1}. ${escapeHtml(item.q)}</p><b>${"ABCD"[item.answer]}) ${escapeHtml(item.options[item.answer])}</b></li>`).join("");
  list.classList.toggle("hidden", !show);
  quizEl("quiz-reveal-btn").textContent = show ? "Cevapları Gizle" : "Cevapları Gör";
}
function replayQuiz() {
  resetQuizState();
  startQuiz();
}
function quizRestUrl(path) {
  return `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${path}`;
}
async function saveQuizScore(score) {
  const note = quizEl("quiz-save-note");
  if (guestMode) { note.textContent = "Misafir puanları tabloya kaydedilmez."; return; }
  if (!currentPlayer || currentPlayer.username !== quizOwner) return;
  note.textContent = "Puanın kaydediliyor...";
  try {
    // Oturum bilgisi auth.js tarafından isteğe eklenir
    const res = await fetch(quizRestUrl(CLOUD_CONFIG.quizTable), {
      method: "POST",
      headers: { apikey: CLOUD_CONFIG.anonKey, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ username: currentPlayer.username, score })
    });
    if (res.status === 409) { note.textContent = "İlk puanın geçerli. Bu puan tabloya eklenmedi."; return; }
    if (!res.ok) throw new Error("save");
    note.textContent = "Puanın tabloya kaydedildi.";
    await refreshQuizLeaderboard();
  } catch (_) {
    note.textContent = "Puan kaydedilemedi. Bağlantını kontrol et.";
  }
}
async function refreshQuizLeaderboard() {
  const body = quizEl("quiz-leaderboard-body");
  const message = text => `<tr><td colspan="2" class="ha-empty">${text}</td></tr>`;
  try {
    const res = await fetch(quizRestUrl(`${CLOUD_CONFIG.quizTable}?select=username,score&order=score.desc,created_at.asc&limit=100`), {
      headers: { apikey: CLOUD_CONFIG.anonKey, Authorization: `Bearer ${CLOUD_CONFIG.anonKey}` }
    });
    if (!res.ok) throw new Error("read");
    const rows = await res.json();
    body.innerHTML = rows.length
      ? rows.map((r, i) => `<tr class="${currentPlayer && r.username === currentPlayer.username ? "me" : ""}"><td><span class="ha-rank">${i + 1}</span>${escapeHtml(r.username)}</td><td>${Number(r.score)}</td></tr>`).join("")
      : message("Henüz puan yok. İlk sırayı sen al!");
  } catch (_) {
    body.innerHTML = message("Puan tablosu şu an yüklenemedi.");
  }
}
// Nasıl Oynanır kapanınca (çarpı veya Esc) süre başlar
quizEl("quiz-help").addEventListener("close", () => {
  if (!quizEl("game-quiz").classList.contains("hidden")) startQuiz();
});
