// ==========================================
// 12. OYUN: İKİLEM
// ==========================================
const IKILEM_QUESTIONS = [
  {
    players: [
      { name: "Cenk Tosun", goals: 21 },
      { name: "Nihat Kahveci", goals: 19 }
    ],
    correctIndex: 0
  },
  {
    players: [
      { name: "Romelu Lukaku", goals: 94 },
      { name: "Harry Kane", goals: 93 }
    ],
    correctIndex: 0
  },
  {
    players: [
      { name: "Ferenc Puskas", goals: 80 },
      { name: "Robert Lewandowski", goals: 92 }
    ],
    correctIndex: 1
  },
  {
    players: [
      { name: "Edin Dzeko", goals: 73 },
      { name: "Miroslav Klose", goals: 71 }
    ],
    correctIndex: 0
  },
  {
    players: [
      { name: "Didier Drogba", goals: 65 },
      { name: "Ronaldo Nazario", goals: 62 }
    ],
    correctIndex: 0
  },
  {
    players: [
      { name: "Zlatan Ibrahimovic", goals: 62 },
      { name: "Robbie Keane", goals: 68 }
    ],
    correctIndex: 1
  },
  {
    players: [
      { name: "Luis Suarez", goals: 69 },
      { name: "Mohammed Salah", goals: 70 }
    ],
    correctIndex: 1
  },
  {
    players: [
      { name: "Aleksandar Mitrovic", goals: 64 },
      { name: "David Villa", goals: 59 }
    ],
    correctIndex: 0
  },
  {
    players: [
      { name: "Mehdi Taremi", goals: 60 },
      { name: "Serdar Azmoun", goals: 58 }
    ],
    correctIndex: 0
  },
  {
    players: [
      { name: "Heung-min Son", goals: 59 },
      { name: "Gerd Müller", goals: 68 }
    ],
    correctIndex: 1
  }
];

const IKILEM_POINTS_PER_QUESTION = 10;
const IKILEM_QUESTION_MS = 10 * 1000;
const IKILEM_REVEAL_MS = 3000;

let ikRound = null;
let ikTimerId = null;
let ikAdvanceId = null;
let ikSaving = false;

const ikEl = id => document.getElementById(id);
const ikOwner = () => !currentPlayer ? "" : guestMode ? currentPlayer.username : currentPlayer.id;
const ikKey = (type, owner) => `ikilem_${type}_v3_${owner}`;
function ikRead(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (_) { return null; } }
function ikStore(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch (_) { /* depolama kapalı */ }
}

function cleanupIkilemGame() {
  clearInterval(ikTimerId);
  clearTimeout(ikAdvanceId);
  ikTimerId = null;
  ikAdvanceId = null;
}

// ---------- Tur ----------
function newIkilemRound() {
  const owner = ikOwner();
  return { owner, index: 0, score: 0, correct: 0, deadline: null, timeLeft: IKILEM_QUESTION_MS, locked: false, choice: null, over: false, replay: Boolean(ikRead(ikKey("done", owner))) };
}
// İlk tur saklanır: sayfayı yenilemek seriyi baştan başlatmaz.
function saveIkilemRound() {
  if (!ikRound.replay) ikStore(ikKey("round", ikRound.owner), ikRound.over ? null : ikRound);
}

function initIkilemGame() {
  cleanupIkilemGame();
  const owner = ikOwner();
  if (!ikRound || ikRound.owner !== owner || ikRound.over) {
    const saved = ikRead(ikKey("round", owner));
    ikRound = saved && !ikRead(ikKey("done", owner)) ? saved : newIkilemRound();
    ikEl("ik-note").textContent = "";
  }
  ikEl("ik-fly").className = "ik-fly hidden";
  renderIkilem();
  if (ikRound.locked) scheduleIkilemNext();
  else if (ikRound.deadline) startIkilemTimer();
  loadIkilemLeaderboard();
  openIkilemHelp();
}

function replayIkilem() {
  cleanupIkilemGame();
  ikRound = newIkilemRound();
  ikEl("ik-note").textContent = "";
  beginIkilemQuestion();
}

function openIkilemHelp() {
  const dialog = ikEl("ik-help");
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
// İlk sorunun süresi, "Nasıl Oynanır" kapatılınca başlar.
ikEl("ik-help").addEventListener("close", () => {
  if (ikRound && !ikRound.over && !ikRound.locked && !ikRound.deadline) beginIkilemQuestion();
});

function beginIkilemQuestion() {
  cleanupIkilemGame();
  ikRound.locked = false;
  ikRound.choice = null;
  ikRound.deadline = Date.now() + IKILEM_QUESTION_MS;
  ikRound.timeLeft = IKILEM_QUESTION_MS;
  ikEl("ik-fly").className = "ik-fly hidden";
  saveIkilemRound();
  renderIkilem();
  startIkilemTimer();
}

function startIkilemTimer() {
  clearInterval(ikTimerId);
  ikTimerId = setInterval(tickIkilem, 100);
  tickIkilem();
}
function tickIkilem() {
  if (!ikRound || ikRound.owner !== ikOwner()) return cleanupIkilemGame();
  ikRound.timeLeft = Math.max(0, ikRound.deadline - Date.now());
  renderIkilemTime();
  if (ikRound.timeLeft === 0) resolveIkilemQuestion(null);
}
function renderIkilemTime() {
  ikEl("ik-time").textContent = Math.ceil(ikRound.timeLeft / 1000);
  ikEl("ik-timefill").style.width = `${(ikRound.timeLeft / IKILEM_QUESTION_MS) * 100}%`;
  ikEl("ik-card").classList.toggle("low-time", ikRound.timeLeft <= 3000);
}

function selectIkilemOption(choice) {
  if (!ikRound || ikRound.locked || ikRound.over || !ikRound.deadline) return;
  ikRound.timeLeft = Math.max(0, ikRound.deadline - Date.now());
  resolveIkilemQuestion(ikRound.timeLeft > 0 ? choice : null);
}

function resolveIkilemQuestion(choice) {
  if (ikRound.locked) return;
  clearInterval(ikTimerId);
  ikRound.locked = true;
  ikRound.choice = choice;
  const correctIndex = IKILEM_QUESTIONS[ikRound.index].correctIndex;
  if (choice === correctIndex) {
    ikRound.score += IKILEM_POINTS_PER_QUESTION;
    ikRound.correct += 1;
  }
  saveIkilemRound();
  renderIkilem();
  if (choice === correctIndex) flyIkilemPoints(correctIndex);
  scheduleIkilemNext();
}

// "+10" doğru kartın yanından 2 saniyede ekrandan uçar.
function flyIkilemPoints(index) {
  const fly = ikEl("ik-fly");
  // Panelin konumundan etkilenmemesi için doğrudan sayfaya taşınır.
  if (fly.parentElement !== document.body) document.body.appendChild(fly);
  const box = ikEl(`ik-opt-${index}`).getBoundingClientRect();
  fly.style.left = `${box.left + box.width * (index === 0 ? 0.72 : 0.28)}px`;
  fly.style.top = `${box.top + box.height * 0.3}px`;
  fly.style.setProperty("--fly-y", `${-(box.top + box.height * 0.3 + 80)}px`);
  fly.className = "ik-fly hidden";
  void fly.offsetWidth;
  fly.className = "ik-fly";
  setTimeout(() => fly.classList.add("hidden"), 2000);
}

function scheduleIkilemNext() {
  clearTimeout(ikAdvanceId);
  ikAdvanceId = setTimeout(() => {
    if (!ikRound || ikRound.owner !== ikOwner()) return;
    if (ikRound.index + 1 >= IKILEM_QUESTIONS.length) return finishIkilemGame();
    ikRound.index += 1;
    beginIkilemQuestion();
  }, IKILEM_REVEAL_MS);
}

function finishIkilemGame() {
  cleanupIkilemGame();
  ikRound.over = true;
  if (!ikRound.replay && !guestMode) {
    ikStore(ikKey("done", ikRound.owner), {
      saved: false,
      entry: { username: currentPlayer.username, score: ikRound.score, correct_count: ikRound.correct }
    });
  }
  saveIkilemRound();
  renderIkilem();
  if (guestMode) ikEl("ik-note").textContent = "Misafir puanları tabloya kaydedilmez.";
  else if (ikRound.replay) ikEl("ik-note").textContent = "Tabloda ilk oyununun puanı geçerli.";
  loadIkilemLeaderboard();
}

// ---------- Ekran ----------
function renderIkilem() {
  const { index, score, correct, locked, choice, over } = ikRound;
  const q = IKILEM_QUESTIONS[index];
  ikEl("ik-number").textContent = `${index + 1}/${IKILEM_QUESTIONS.length}`;
  ikEl("ik-score").textContent = score;
  renderIkilemTime();
  ikEl("ik-play").classList.toggle("hidden", over);
  ikEl("ik-result").classList.toggle("hidden", !over);
  if (over) {
    ikEl("ik-total").textContent = score;
    ikEl("ik-correct").textContent = `${IKILEM_QUESTIONS.length} soruda ${correct} doğru`;
    return;
  }

  [0, 1].forEach(i => {
    const card = ikEl(`ik-opt-${i}`);
    const player = q.players[i];
    // Doğru seçenek yeşil; diğeri (ya da yanlış seçim) kırmızı
    card.className = `ik-opt${locked ? (i === q.correctIndex ? " correct" : " wrong") : ""}`;
    card.disabled = locked || !ikRound.deadline;
    const turkish = /[çğışöüÇĞİŞÖÜ]/.test(player.name) || ["Nihat Kahveci", "Cenk Tosun"].includes(player.name);
    const upper = turkish ? player.name.toLocaleUpperCase("tr-TR") : player.name.toUpperCase();
    card.innerHTML = `<span class="ik-name">${upper.split(" ").map(escapeHtml).join("<br>")}</span>`
      + (locked ? `<span class="ik-goals">${player.goals}</span><small>gol</small>` : "");
  });

  const feedback = ikEl("ik-feedback");
  feedback.className = "ik-feedback";
  if (!locked) feedback.textContent = "";
  else if (choice === q.correctIndex) feedback.textContent = `Doğru! +${IKILEM_POINTS_PER_QUESTION} puan`;
  else {
    feedback.textContent = choice === null ? "Süre doldu!" : "Yanlış!";
    feedback.classList.add("bad");
  }
}

// ---------- Puan tablosu (Supabase) ----------
function ikilemEndpoint() {
  return `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.ikilemTable}`;
}

async function saveIkilemScore() {
  if (ikSaving || guestMode || !currentPlayer || !isCloudEnabled()) return;
  const key = ikKey("done", currentPlayer.id);
  const record = ikRead(key);
  if (!record || record.saved) return;
  ikSaving = true;
  try {
    const res = await fetch(ikilemEndpoint(), {
      method: "POST",
      headers: {
        apikey: CLOUD_CONFIG.anonKey,
        Authorization: `Bearer ${CLOUD_CONFIG.anonKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify(record.entry)
    });
    if (res.status === 409) ikEl("ik-note").textContent = "Tabloda ilk oyununun puanı geçerli.";
    else if (!res.ok) throw new Error(res.status);
    ikStore(key, { ...record, saved: true });
  } catch (e) {
    console.error("İKİLEM puanı kaydedilemedi:", e);
    ikEl("ik-note").textContent = "Puanın şu an kaydedilemedi. Oyuna tekrar girdiğinde yeniden denenecek.";
  } finally {
    ikSaving = false;
  }
}

async function loadIkilemLeaderboard() {
  await saveIkilemScore();
  const tbody = ikEl("ikilem-leaderboard-body");
  const message = text => `<tr><td colspan="3" style="text-align:center;color:var(--text-muted)">${text}</td></tr>`;
  try {
    const res = await fetch(`${ikilemEndpoint()}?select=username,score&order=score.desc,created_at.asc`, {
      headers: { apikey: CLOUD_CONFIG.anonKey, Authorization: `Bearer ${CLOUD_CONFIG.anonKey}` }
    });
    if (!res.ok) throw new Error(res.status);
    const rows = await res.json();
    // Başka cihazda oynamış kullanıcının yeni turu "tekrar" sayılır.
    if (!guestMode && currentPlayer && ikRound && !ikRound.over && rows.some(r => r.username === currentPlayer.username)) {
      ikRound.replay = true;
    }
    tbody.innerHTML = rows.length ? rows.map((row, i) =>
      `<tr class="${i === 0 ? "rank-1" : ""}"><td><span class="ik-rank">${i + 1}</span></td><td>${escapeHtml(row.username)}</td><td>${Number(row.score)}</td></tr>`
    ).join("") : message("Henüz puan yok. İlk sırayı sen al!");
  } catch (e) {
    tbody.innerHTML = message("Puan tablosu yüklenemedi.");
  }
}
