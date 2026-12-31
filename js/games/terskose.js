// OYUN 10: TERS KÖŞE (PENALTI OYUNU)
// ==========================================
const TK_TOTAL_SHOTS = 5;
const TK_POINTS_PER_GOAL = 100;
const TK_DIRS = ["sol", "orta", "sag"];
const TK_BEST_VIEW = "ters_kose_best";
const TK_KEEPER_SPRITES = {
  idle: "assets/kaleci-orta.png",
  sol: "assets/kaleci-sol.png",
  orta: "assets/kaleci-orta.png",
  sag: "assets/kaleci-sag.png"
};
const TK_BALL_ICON = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#eef4ff" stroke="#bcd6f5" stroke-width="2"/><path fill="#3b5998" d="M20 12l7.6 5.5-2.9 9h-9.4l-2.9-9zM15 2.2h10L20 7zM35.5 10l3 9.5-6.3-3zM33 33l-8 5.6.8-7zM7 33l8 5.6-.8-7zM4.5 10l-3 9.5 6.3-3z"/><path stroke="#3b5998" stroke-width="1.6" d="M20 12V7M27.6 17.5l4.6-1M24.7 26.5l1.1 5.1M15.3 26.5l-1.1 5.1M12.4 17.5l-4.6-1"/></svg>`;

let tkRound = null;
let tkRingTimer = null;

const tkEl = id => document.getElementById(id);
const tkOwner = () => !currentPlayer ? "" : guestMode ? currentPlayer.username : currentPlayer.id;
const tkPendingKey = userId => `terskose_pending_${userId}`;

function newTersKoseRound() {
  return { owner: tkOwner(), results: [], score: 0, started: false, animating: false };
}
const tkFinished = () => tkRound.results.length >= TK_TOTAL_SHOTS;

function initTersKoseGame() {
  // Yarım kalan seri devam eder; biten serinin yerine yenisi açılır.
  if (!tkRound || tkRound.owner !== tkOwner() || tkFinished()) {
    tkRound = newTersKoseRound();
    resetTersKoseStage();
    tkEl("tk-note").textContent = "";
  }
  Object.values(TK_KEEPER_SPRITES).forEach(src => { new Image().src = src; });
  clearTimeout(tkRingTimer);
  tkEl("tk-rings").classList.add("hidden");
  renderTersKose();
  loadTersKoseLeaderboard();
  openTersKoseHelp();
}

function replayTersKose() {
  tkRound = newTersKoseRound();
  tkEl("tk-note").textContent = "";
  resetTersKoseStage();
  startTersKoseRound();
}

// Çemberler ilk vuruştan önce 2 saniye görünür.
function startTersKoseRound() {
  tkRound.started = true;
  renderTersKose();
  clearTimeout(tkRingTimer);
  if (tkRound.results.length) return;
  tkEl("tk-rings").classList.remove("hidden");
  tkRingTimer = setTimeout(() => tkEl("tk-rings").classList.add("hidden"), 2000);
}

function openTersKoseHelp() {
  const dialog = tkEl("tk-help");
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
tkEl("tk-help").addEventListener("close", () => {
  if (tkRound && !tkFinished() && (!tkRound.started || !tkRound.results.length)) startTersKoseRound();
});

function resetTersKoseStage() {
  tkEl("tk-stage").classList.remove("is-animating");
  tkEl("tk-keeper").className = "tk-keeper";
  tkEl("tk-keeper").src = TK_KEEPER_SPRITES.idle;
  tkEl("tk-ball").className = "tk-ball";
  tkEl("tk-player").className = "tk-player";
  tkEl("tk-banner-text").className = "tk-banner-text";
  tkEl("tk-banner-text").textContent = "";
}

function renderTersKose() {
  const { results, score, started, animating } = tkRound;
  tkEl("tk-shots").innerHTML = Array.from({ length: TK_TOTAL_SHOTS }, (_, i) =>
    `<span class="tk-shot ${results[i] || ""}">${TK_BALL_ICON}</span>`).join("");
  tkEl("tk-shots").setAttribute("aria-label", `${TK_TOTAL_SHOTS - results.length} şut hakkı kaldı`);
  tkEl("tk-score").textContent = score;
  document.querySelectorAll("#game-terskose .tk-arrow").forEach(btn => {
    btn.disabled = !started || animating;
  });
  tkEl("tk-controls").classList.toggle("hidden", tkFinished() && !animating);
  tkEl("tk-result").classList.toggle("hidden", !tkFinished() || animating);
  tkEl("tk-total").textContent = score;
}

function shootTersKose(direction) {
  const round = tkRound;
  if (!round || !round.started || round.animating || tkFinished() || !TK_DIRS.includes(direction)) return;
  round.animating = true;
  clearTimeout(tkRingTimer);
  tkEl("tk-rings").classList.add("hidden");
  renderTersKose();

  const keeper = tkEl("tk-keeper");
  const ball = tkEl("tk-ball");
  const player = tkEl("tk-player");
  tkEl("tk-stage").classList.add("is-animating");
  // Kaleci köşeyi (ya da ortada kalmayı) kendisi rastgele seçer.
  const keeperDir = TK_DIRS[Math.floor(Math.random() * TK_DIRS.length)];
  const isGoal = direction !== keeperDir;

  player.classList.add("kicking");
  requestAnimationFrame(() => {
    ball.classList.add(`shoot-${direction}`);
    keeper.src = TK_KEEPER_SPRITES[keeperDir];
    keeper.classList.add(`dive-${keeperDir}`);
  });

  setTimeout(() => {
    if (round !== tkRound) return;
    player.classList.remove("kicking");
    if (!isGoal) ball.classList.add("rebound");
    round.results.push(isGoal ? "goal" : "save");
    if (isGoal) round.score += TK_POINTS_PER_GOAL;
    const banner = tkEl("tk-banner-text");
    banner.textContent = isGoal ? "GOOOOL !" : "KAÇTI!";
    banner.className = `tk-banner-text ${isGoal ? "goal" : "save"} show`;
    renderTersKose();
  }, 460);

  setTimeout(() => {
    if (round !== tkRound) return;
    round.animating = false;
    if (tkFinished()) {
      renderTersKose();
      if (!tkEl("game-terskose").classList.contains("hidden")) tkEl("tk-result").scrollIntoView({ block: "nearest" });
      finishTersKose(round.score);
    } else {
      resetTersKoseStage();
      renderTersKose();
    }
  }, 1550);
}

// ---------- Puan tablosu (Supabase) ----------
function tkRestUrl(table) {
  return `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${table}`;
}

async function saveTersKoseScore(score) {
  const res = await fetch(tkRestUrl(CLOUD_CONFIG.penaltyTable), {
    method: "POST",
    headers: {
      apikey: CLOUD_CONFIG.anonKey,
      Authorization: `Bearer ${CLOUD_CONFIG.anonKey}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal"
    },
    body: JSON.stringify({ username: currentPlayer.username, score })
  });
  // 409: ilk oyunun puanı zaten kayıtlı
  if (res.status === 409) return "exists";
  if (!res.ok) throw new Error(res.status);
  return "saved";
}

async function finishTersKose(score) {
  if (guestMode) {
    tkEl("tk-note").textContent = "Misafir puanları tabloya kaydedilmez.";
    return;
  }
  const key = tkPendingKey(currentPlayer.id);
  try {
    if (await saveTersKoseScore(score) === "exists") {
      tkEl("tk-note").textContent = "Tabloda ilk oyununun puanı geçerli. Bu tur antrenman sayılır.";
    }
  } catch (e) {
    console.error("TERS KÖŞE puanı kaydedilemedi:", e);
    try { if (localStorage.getItem(key) === null) localStorage.setItem(key, score); } catch (_) {}
    tkEl("tk-note").textContent = "Puanın şu an kaydedilemedi. Oyuna tekrar girdiğinde yeniden denenecek.";
  }
  loadTersKoseLeaderboard();
}

async function loadTersKoseLeaderboard() {
  // Daha önce gönderilemeyen puan varsa yeniden dene.
  if (!guestMode && currentPlayer) {
    const key = tkPendingKey(currentPlayer.id);
    let pending = null;
    try { pending = localStorage.getItem(key); localStorage.removeItem(key); } catch (_) {}
    if (pending !== null) {
      try { await saveTersKoseScore(Number(pending)); }
      catch (_) { try { localStorage.setItem(key, pending); } catch (e) {} }
    }
  }
  const tbody = tkEl("tk-leaderboard-body");
  const message = text => `<tr><td colspan="2" style="text-align:center;color:var(--text-muted)">${text}</td></tr>`;
  try {
    const res = await fetch(`${tkRestUrl(TK_BEST_VIEW)}?select=username,score&order=score.desc,created_at.asc`, {
      headers: { apikey: CLOUD_CONFIG.anonKey, Authorization: `Bearer ${CLOUD_CONFIG.anonKey}` }
    });
    if (!res.ok) throw new Error(res.status);
    const rows = await res.json();
    tbody.innerHTML = rows.length ? rows.map((row, i) =>
      `<tr class="${i === 0 ? "rank-1" : ""}"><td>${["🥇", "🥈", "🥉"][i] || `${i + 1}.`} ${escapeHtml(row.username)}</td><td>${Number(row.score)}</td></tr>`
    ).join("") : message("Henüz puan yok. İlk sırayı sen al!");
  } catch (e) {
    tbody.innerHTML = message("Puan tablosu yüklenemedi.");
  }
}

document.querySelectorAll("#game-terskose .tk-arrow").forEach(btn => {
  btn.addEventListener("click", () => shootTersKose(btn.dataset.dir));
});

// ==========================================
