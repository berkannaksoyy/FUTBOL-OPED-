// OYUN 5: KADROLOJİ
// x, y: oyuncunun sahadaki yeri (%). "answers" olanlar tahmin edilecek oyuncular.
const KD_PLAYERS = [
  { x: 50, y: 11.5, role: "Kaleci", name: "Volkan", num: 1, keeper: true, answers: ["volkan", "volkan demirel"] },
  { x: 14, y: 35, role: "Sağ bek", name: "Şener", num: 19, answers: ["şener", "şener özbayraklı"] },
  { x: 37, y: 32, num: 4, name: "S. Kjaer" },
  { x: 63, y: 32, num: 22, name: "B. Alves" },
  { x: 86, y: 35, num: 88, name: "Caner" },
  { x: 23, y: 60, role: "Orta saha", name: "Ozan Tufan", num: 8, answers: ["ozan", "ozan tufan"] },
  { x: 50, y: 56, num: 5, name: "Mehmet" },
  { x: 77, y: 60, num: 14, name: "R. Meireles" },
  { x: 20, y: 85, role: "Sağ kanat", name: "L. Markovic", num: 50, answers: ["markovic", "lazar markovic"] },
  { x: 50, y: 89, num: 9, name: "Fernandao" },
  { x: 80, y: 85, num: 17, name: "Nani" }
];
const KD_SECONDS = 120;
let kd = null;

// Lacivert-beyaz top (gönderilen görseldeki gibi).
const KD_BALL = `<svg class="kd-ball" viewBox="0 0 40 40" aria-hidden="true">
  <circle cx="20" cy="20" r="19.3" fill="#f0f1f4"/>
  <path fill="#335a9e" d="M17 11L25.5 8 31.3 15 27.3 20.7 17.3 19.3zM3.5 21.5L11.7 24 12.3 30 7.5 34.3Q2 29 .8 22zM11.5 2.3V7.7L2.6 12.3Q4.8 5.5 11.5 2.3zM23 .9L27.8 2.2 25.5 8zM27.5 29L34 30.3Q30 37.5 22.5 39.2L20.8 34.4zM34.8 7.5Q39.6 14 39.2 22.5L36.8 15.8z"/>
  <path fill="#bfe6f5" d="M7.5 34.3L12.3 30 20.8 34.4 22.5 39.2Q14 40.3 7.5 34.3z"/>
  <path fill="none" stroke="#0f2149" stroke-width="1.1" stroke-linecap="round" d="M11.5 7.7L17 11M25.5 8L27.2 3.3M31.3 15L37 16M27.3 20.7L28.6 29M17.3 19.3L11.7 24M12.3 30L20.8 34.4M3.3 13.5V21.5"/>
</svg>`;

// Süre halkasının rengi: yeşil, 20 sn kala turuncu, 10 sn kala kırmızı.
// ratio: kalan sürenin oranı (1 = dolu halka, 0 = boş).
function paintKdTimer(left, ratio = left / KD_SECONDS) {
  const el = kdEl("kd-timer");
  el.textContent = left;
  el.style.setProperty("--p", ratio);
  el.classList.toggle("warn", left <= 20 && left > 10);
  el.classList.toggle("low", left <= 10);
}

const kdEl = id => document.getElementById(id);
const kdVisible = () => !kdEl("game-eksikim").classList.contains("hidden");

function resetKd() {
  if (kd) { clearInterval(kd.tick); clearTimeout(kd.endDelay); clearTimeout(kd.flashTimer); }
  kd = { owner: currentPlayer?.username, phase: "ready", found: new Set(), lives: 3,
         selected: 0, deadline: 0, pausedAt: 0, revealed: false, seen: false, note: "" };
  kdEl("kd-input").value = "";
  kdEl("kd-flash").className = "kd-flash";
  document.querySelectorAll(".kd-plus").forEach(el => el.remove());
  paintKdTimer(KD_SECONDS);
  renderKd();
}

function initEksikimGame() {
  loadKdBoard();
  const newUser = !kd || kd.owner !== currentPlayer?.username;
  if (newUser || (kd.phase === "over" && kd.seen)) resetKd();
  if (kd.phase === "ready") openKdHelp();
  else if (kd.phase === "over") showKdResult();
}

function openKdHelp() {
  const d = kdEl("kd-help");
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}

// Süre, yardım sayfası ilk kez kapatılınca başlar.
function startKdTimer() {
  if (!kd || kd.phase !== "ready" || !kdVisible()) return;
  kd.phase = "playing";
  kd.deadline = Date.now() + KD_SECONDS * 1000;
  kd.tick = setInterval(() => {
    if (kd.pausedAt) return; // yanlış uyarısı sırasında süre durur
    const left = Math.max(0, Math.ceil((kd.deadline - Date.now()) / 1000));
    paintKdTimer(left, Math.max(0, kd.deadline - Date.now()) / (KD_SECONDS * 1000));
    if (!left) finishKd();
  }, 100);
  renderKd();
}

function renderKd() {
  const playing = kd.phase !== "over";
  kdEl("kd-players").innerHTML = KD_PLAYERS.map((p, i) => {
    const found = kd.found.has(i);
    const hidden = p.answers && !found && !kd.revealed;
    let cls = "kd-player" + (p.keeper ? " keeper" : "");
    if (hidden) cls += " hide" + (playing && kd.selected === i ? " sel" : "");
    else if (p.answers) cls += found ? " found" : " shown";
    const mark = hidden ? "?" : p.num;
    const tag = hidden ? "button" : "div";
    const attr = hidden ? `type="button" onclick="selectKdSlot(${i})"` : "";
    return `<${tag} class="${cls}" style="left:${p.x}%;top:${p.y}%" ${attr}>
      <svg viewBox="0 0 140 125"><path d="M45 3Q70 25 95 3L132 24L138 62L108 68V122H32V68L2 62L8 24Z"/><text x="70" y="78">${mark}</text></svg>
      <em>${hidden ? p.role : p.name}</em></${tag}>`;
  }).join("");
  kdEl("kd-balls").innerHTML = [0, 1, 2].map(i => `<span class="${i < kd.lives ? "" : "off"}">${KD_BALL}</span>`).join("");
  kdEl("kd-balls").setAttribute("aria-label", `Kalan tahmin hakkı: ${kd.lives}`);
  const locked = kd.phase !== "playing" || kd.pausedAt > 0 || kd.lives <= 0 || kd.selected === null;
  kdEl("kd-input").disabled = locked;
  kdEl("kd-guess").disabled = locked;
  kdEl("kd-finish").textContent = playing ? "Oyunu Bitir ve Kaydet" : "Sonucu Gör";
}

function selectKdSlot(i) {
  if (kd.phase !== "playing" || kd.lives <= 0 || kd.pausedAt) return;
  kd.selected = i;
  renderKd();
  kdEl("kd-input").focus();
}

function submitKdGuess() {
  if (kd.phase !== "playing" || kd.lives <= 0 || kd.selected === null || kd.pausedAt) return;
  if (Date.now() >= kd.deadline) return finishKd();
  const input = kdEl("kd-input");
  const guess = normalizeText(input.value);
  if (!guess) return;
  const i = kd.selected;
  const player = KD_PLAYERS[i];
  input.value = "";

  if (player.answers.map(normalizeText).includes(guess)) {
    kd.found.add(i);
    const next = KD_PLAYERS.findIndex((p, n) => p.answers && !kd.found.has(n));
    kd.selected = next < 0 ? null : next;
    const plus = document.createElement("div");
    plus.className = "kd-plus";
    plus.textContent = "+25";
    plus.style.left = player.x + "%";
    plus.style.top = player.y - 6 + "%";
    plus.addEventListener("animationend", () => plus.remove());
    kdEl("kd-flash").parentElement.appendChild(plus);
    renderKd();
    if (next < 0) endKdAfter(1500);
  } else {
    kd.lives--;
    showKdWrong();
  }
  if (!input.disabled) input.focus();
}

// KİM ATTI ? oyunundaki uyarı penceresinin aynısı (2 saniye).
function showKdWrong() {
  const game = kd;
  const flash = kdEl("kd-flash");
  flash.className = "kd-flash kk-overlay lose gg-flash";
  flash.innerHTML = `<div class="kk-card">${game.lives
    ? "<strong>YANLIŞ&nbsp;!<br>TEKRAR&nbsp;DENE.</strong>"
    : "<strong>YANLIŞ CEVAP !</strong><span>Tahmin haklarınız bitti.</span>"}</div>`;
  flash.firstElementChild.scrollIntoView({ block: "nearest", behavior: "smooth" });
  if (!game.lives) return endKdAfter(2000);
  game.pausedAt = Date.now();
  renderKd();
  game.flashTimer = setTimeout(() => {
    game.deadline += Date.now() - game.pausedAt;
    game.pausedAt = 0;
    flash.className = "kd-flash";
    renderKd();
    if (kdVisible() && !kdEl("kd-input").disabled) kdEl("kd-input").focus();
  }, 2000);
}

// Son animasyon görünsün diye kısa bekleme; bu sırada süre durur.
function endKdAfter(ms) {
  clearInterval(kd.tick);
  kd.selected = null;
  renderKd();
  kd.endDelay = setTimeout(finishKd, ms);
}

function kdFinishClick() {
  if (kd.phase === "over") showKdResult();
  else finishKd();
}

async function finishKd() {
  if (!kd || kd.phase === "over") return;
  clearInterval(kd.tick);
  clearTimeout(kd.endDelay);
  clearTimeout(kd.flashTimer);
  kdEl("kd-flash").className = "kd-flash";
  kd.pausedAt = 0;
  kd.phase = "over";
  kd.selected = null;
  const game = kd;
  game.note = guestMode ? "Misafir puanları tabloya kaydedilmez." : "Puanın kaydediliyor...";
  renderKd();
  showKdResult();

  // Çıkış yapıldıysa veya hesap değiştiyse kaydetme.
  if (guestMode || !currentPlayer || currentPlayer.username !== game.owner) return;
  try {
    const res = await fetch(`${CLOUD_CONFIG.url}/rest/v1/${CLOUD_CONFIG.eksikimTable}`, {
      method: "POST",
      headers: { apikey: CLOUD_CONFIG.anonKey, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ username: game.owner, score: game.found.size * 25 })
    });
    game.note = res.ok ? "Puanın tabloya kaydedildi."
      : res.status === 409 ? "Tabloda ilk oyununun puanı geçerli."
      : "Puan kaydedilemedi (hata " + res.status + ").";
  } catch (e) {
    game.note = "Puan kaydedilemedi. İnternet bağlantını kontrol et.";
  }
  if (kd === game) kdEl("kd-end-note").textContent = game.note;
  loadKdBoard();
}

function showKdResult() {
  if (!kdVisible()) return;
  const n = kd.found.size;
  kd.seen = true;
  kdEl("kd-help").close();
  kdEl("kd-end-title").textContent = n === 4 ? "TEBRİKLER !" : "OYUN BİTTİ !";
  kdEl("kd-end-result").innerHTML = `<span>${n}/4</span><span>${n * 25} puan</span>`;
  kdEl("kd-end-note").textContent = kd.note;
  if (!kdEl("kd-end").open) kdEl("kd-end").showModal();
}

function revealKdAnswers() {
  kd.revealed = true;
  kdEl("kd-end").close();
  renderKd();
}

async function loadKdBoard() {
  const body = kdEl("kd-rows");
  const message = text => `<tr><td colspan="2">${text}</td></tr>`;
  try {
    const res = await fetch(`${CLOUD_CONFIG.url}/rest/v1/${CLOUD_CONFIG.eksikimTable}?select=username,score&order=score.desc,created_at.asc&limit=100`,
      { headers: { apikey: CLOUD_CONFIG.anonKey, Authorization: `Bearer ${CLOUD_CONFIG.anonKey}` } });
    if (!res.ok) throw new Error(res.status);
    const rows = await res.json();
    body.innerHTML = rows.length
      ? rows.map(r => `<tr><td>${escapeHtml(r.username)}</td><td>${Number(r.score)}</td></tr>`).join("")
      : message("Henüz puan yok.");
  } catch (e) {
    body.innerHTML = message("Puan tablosu yüklenemedi.");
  }
}

kdEl("kd-help").addEventListener("close", startKdTimer);
kdEl("kd-input").addEventListener("keydown", e => {
  if (e.key === "Enter") { e.preventDefault(); submitKdGuess(); }
});
