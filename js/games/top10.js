// 6. OYUN 4: 10'U BUL (5 YANLIŞ HAKKI)

// ==========================================

const top10Players = [

{ rank: 1, points: 1, name: "Edin Visca", aliases: ["edin visca", "visca"] },

{ rank: 2, points: 2, name: "Mbaye Diagne", aliases: ["mbaye diagne", "diagne"] },

{ rank: 3, points: 3, name: "Adis Jahovic", aliases: ["adis jahovic", "jahovic"] },

{ rank: 4, points: 4, name: "Mauro Icardi", aliases: ["mauro icardi", "icardi"] },

{ rank: 5, points: 5, name: "Hugo Rodallega", aliases: ["hugo rodallega", "rodallega"] },

{ rank: 6, points: 6, name: "Cenk Tosun", aliases: ["cenk tosun", "cenk"] },

{ rank: 7, points: 7, name: "Bafetimbi Gomis", aliases: ["bafetimbi gomis", "gomis"] },

{ rank: 8, points: 8, name: "Enner Valencia", aliases: ["enner valencia", "valencia"] },

{ rank: 9, points: 9, name: "Mame Thiam", aliases: ["mame thiam", "thiam"] },

{ rank: 10, points: 10, name: "Victor Osimhen", aliases: ["victor osimhen", "osimhen"] }

];

const TOP10_SECONDS = 300;
let top10Owner = null, top10Wrongs, top10Found, top10Score, top10Over, top10Reveal, top10Deadline, top10Tick, top10Flash;
const t10 = id => document.getElementById(id);

// Sıra puanları toplamını tablo puanına çevirir
function top10FinalScore(raw) {
  const table = [[55,100],[50,90],[45,80],[40,70],[30,50],[20,40],[10,30],[5,20],[0,10]];
  return table.find(([min]) => raw >= min)[1];
}

function initTop10Game() {
  const user = currentPlayer ? currentPlayer.username : "";
  if (top10Owner !== user) resetTop10(user);
  loadTop10Leaderboard();
  if (!top10Deadline && !top10Over) openTop10Help();
}

function resetTop10(user) {
  clearInterval(top10Tick);
  top10Owner = user;
  top10Wrongs = 5;
  top10Found = new Set();
  top10Score = 0;
  top10Over = top10Reveal = false;
  top10Deadline = 0;
  t10("top10-over").classList.add("hidden");
  t10("top10-replay").classList.add("hidden");
  t10("top10-wrong").classList.add("hidden");
  t10("top10-feedback").textContent = "";
  t10("top10-guess-input").value = "";
  t10("top10-guess-input").disabled = t10("top10-guess-btn").disabled = false;
  t10("top10-timer").textContent = "05:00";
  t10("top10-timer").classList.remove("low");
  renderTop10Board();
}

function openTop10Help() {
  const d = t10("top10-help");
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}

// Süre, yardım sayfası ilk kez kapatılınca başlar
t10("top10-help").addEventListener("close", () => {
  startTop10Clock();
});

function startTop10Clock() {
  if (top10Deadline || top10Over) return;
  top10Deadline = Date.now() + TOP10_SECONDS * 1000;
  top10Tick = setInterval(updateTop10Timer, 250);
}

function replayTop10() {
  clearTimeout(top10Flash);
  resetTop10(top10Owner);
  startTop10Clock();
}

function updateTop10Timer() {
  // Oturum değiştiyse eski oyunun süresi yeni kullanıcıya yazılmaz
  if (!currentPlayer || currentPlayer.username !== top10Owner) return clearInterval(top10Tick);
  const left = Math.max(0, Math.ceil((top10Deadline - Date.now()) / 1000));
  t10("top10-timer").textContent = String(Math.floor(left / 60)).padStart(2, "0") + ":" + String(left % 60).padStart(2, "0");
  t10("top10-timer").classList.toggle("low", left <= 30);
  if (!left) finishTop10();
}

function renderTop10Board() {
  t10("top10-score").textContent = top10Score;
  t10("top10-found-count").textContent = top10Found.size + "/10";
  t10("top10-balls").innerHTML = [0,1,2,3,4].map(i => footballSVG(i >= top10Wrongs)).join("");
  t10("top10-balls").setAttribute("aria-label", top10Wrongs + " hak kaldı");
  t10("top10-slots").innerHTML = top10Players.map(p => {
    const found = top10Found.has(p.rank);
    const name = found || top10Reveal ? `<span class="t10-name">${p.name}</span>` : `<span class="t10-blank"></span>`;
    return `<div class="t10-row ${found ? "found" : top10Reveal ? "revealed" : ""}" style="--w:${p.rank * 10}%">
      <b>${p.rank}</b>${name}<em>${p.points} puan</em></div>`;
  }).join("");
}

function submitTop10Guess() {
  if (top10Over) return;
  const input = t10("top10-guess-input");
  const clean = s => normalizeText(s.replace(/İ/g, "i")).trim();
  const guess = clean(input.value);
  if (!guess) return;
  const match = top10Players.find(p => [p.name, ...p.aliases].some(a => clean(a) === guess));
  input.value = "";
  t10("top10-feedback").textContent = "";
  if (!match) {
    top10Wrongs--;
    t10("top10-wrong").classList.remove("hidden");
    clearTimeout(top10Flash);
    top10Flash = setTimeout(() => t10("top10-wrong").classList.add("hidden"), 2000);
  } else if (top10Found.has(match.rank)) {
    t10("top10-feedback").textContent = match.name + " zaten listede.";
  } else {
    top10Found.add(match.rank);
    top10Score += match.points;
  }
  renderTop10Board();
  if (!top10Wrongs || top10Found.size === 10) {
    top10Over = true;
    // Son yanlışta uyarı görünsün, ardından sonuç ekranı gelsin
    if (!match) { clearInterval(top10Tick); input.disabled = t10("top10-guess-btn").disabled = true; setTimeout(finishTop10, 2000); }
    else finishTop10();
  } else input.focus();
}

async function finishTop10() {
  clearInterval(top10Tick);
  if (!currentPlayer || currentPlayer.username !== top10Owner) return;
  top10Over = true;
  const final = top10FinalScore(top10Score);
  t10("top10-guess-input").disabled = t10("top10-guess-btn").disabled = true;
  t10("top10-wrong").classList.add("hidden");
  t10("top10-over-found").textContent = top10Found.size + "/10";
  t10("top10-over-score").textContent = final;
  const note = t10("top10-summary");
  note.textContent = guestMode ? "Misafir puanları tabloya kaydedilmez." : "Puanın kaydediliyor…";
  t10("top10-over").classList.remove("hidden");
  if (guestMode) return;
  try {
    const res = await fetch(top10Url(), {
      method: "POST",
      headers: { apikey: CLOUD_CONFIG.anonKey, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ username: top10Owner, score: final, raw_score: top10Score, found_count: top10Found.size })
    });
    if (res.status === 409) note.textContent = "Tabloda ilk oyununun puanı geçerlidir.";
    else if (!res.ok) throw new Error(res.status);
    else note.textContent = "Puanın tabloya kaydedildi.";
    loadTop10Leaderboard();
  } catch (e) {
    note.textContent = "Puan kaydedilemedi (" + e.message + ").";
  }
}

function revealAllTop10Answers() {
  top10Reveal = true;
  t10("top10-replay").classList.remove("hidden");
  t10("top10-over").classList.add("hidden");
  renderTop10Board();
}

function top10Url() {
  return CLOUD_CONFIG.url.replace(/\/+$/, "") + "/rest/v1/" + CLOUD_CONFIG.top10Table;
}

async function loadTop10Leaderboard() {
  const short = t10("top10-leaderboard-body"), long = t10("top10-detail-body");
  const message = (text) => {
    short.innerHTML = `<tr><td colspan="2">${text}</td></tr>`;
    long.innerHTML = `<tr><td colspan="4">${text}</td></tr>`;
  };
  try {
    const res = await fetch(top10Url() + "?select=username,score,raw_score,found_count&order=score.desc,raw_score.desc,created_at.asc", {
      headers: { apikey: CLOUD_CONFIG.anonKey, Authorization: "Bearer " + CLOUD_CONFIG.anonKey }
    });
    if (!res.ok) throw new Error();
    const rows = await res.json();
    if (!rows.length) return message("Henüz puan yok. İlk sırayı sen al.");
    short.innerHTML = rows.map((r, i) => `<tr class="${i === 0 ? "rank-1" : ""}"><td>${rankBadge(i)}${escapeHtml(r.username)}</td><td>${Number(r.score)}</td></tr>`).join("");
    long.innerHTML = rows.map((r, i) => `<tr class="${i === 0 ? "rank-1" : ""}"><td>${rankBadge(i)}${escapeHtml(r.username)}</td><td>${Number(r.found_count)}/10</td><td>${Number(r.raw_score)}</td><td>${Number(r.score)}</td></tr>`).join("");
  } catch (e) {
    message("Puan tablosu yüklenemedi.");
  }
}

t10("top10-guess-input").addEventListener("keydown", e => {
  if (e.key === "Enter") { e.preventDefault(); submitTop10Guess(); }
});

// ==========================================
