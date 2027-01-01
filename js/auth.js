/* FUTBOLOPEDİ hesap ve dönemsel skor yönetimi */
const SUPABASE_CLIENT = window.supabase?.createClient(CLOUD_CONFIG.url, CLOUD_CONFIG.anonKey);
let currentPlayer = null;
let authMode = "login";
let guestMode = false;
const USERNAME_DOMAIN = "@users.futbolopedi.com";

function showAuthForm(mode) {
  authMode = mode;
  const register = mode === "register";
  document.getElementById("auth-submit").textContent = register ? "Hesap oluştur" : "Giriş yap";
  document.getElementById("auth-password").autocomplete = register ? "new-password" : "current-password";
  document.getElementById("auth-password").placeholder = register ? "Şifre (en az 8 karakter)" : "Şifreni yaz";
  document.getElementById("auth-switch-text").textContent = register ? "Zaten hesabın var mı?" : "Hesabın yok mu?";
  document.getElementById("auth-switch").textContent = register ? "Giriş yap" : "Kayıt ol";
  document.getElementById("login-error").textContent = "";
}
function toggleAuthMode() { showAuthForm(authMode === "login" ? "register" : "login"); }
function hideAuthForm() {
  document.getElementById("auth-form").reset();
  showAuthForm("login");
}
function normalizeUsername(value) { return value.trim().toLowerCase(); }
function validUsername(value) { return /^[a-zA-Z0-9_]{3,20}$/.test(value); }
function enterApp(player, isGuest) {
  currentPlayer = player;
  guestMode = Boolean(isGuest);
  document.getElementById("lock-screen").classList.add("hidden");
  document.getElementById("app-container").classList.remove("hidden");
  document.getElementById("session-label").textContent = isGuest ? "Misafir: " + player.username : "Kullanıcı: " + player.username;
  document.querySelectorAll("[data-player-username]").forEach(el => el.textContent = player.username);
  document.querySelectorAll('input[id$="-username-input"]').forEach(input => {
    input.value = player.username;
    input.readOnly = true;
    input.placeholder = player.username;
  });
  loadPeriodLeaderboards();
}
function enterAsGuest() {
  const guestName = "Misafir_" + Math.random().toString(36).slice(2, 7);
  enterApp({ username: guestName, id: null }, true);
}
document.getElementById("auth-form").addEventListener("submit", async event => {
  event.preventDefault();
  const username = document.getElementById("auth-username").value.trim();
  const password = document.getElementById("auth-password").value;
  const error = document.getElementById("login-error");
  error.textContent = "";
  if (!validUsername(username)) {
    error.textContent = "Kullanıcı adı 3-20 karakter olmalı; yalnızca harf, rakam ve _ kullanılabilir.";
    return;
  }
  if (!SUPABASE_CLIENT) { error.textContent = "Supabase bağlantısı başlatılamadı. Kurulum ayarlarını kontrol edin."; return; }
  const email = normalizeUsername(username) + USERNAME_DOMAIN;
  const submit = document.getElementById("auth-submit");
  submit.disabled = true;
  try {
    if (authMode === "register") {
      const { data, error: signError } = await SUPABASE_CLIENT.auth.signUp({
        email, password, options: { data: { username } }
      });
      if (signError) throw signError;
      if (!data.user) throw new Error("Hesap oluşturulamadı.");
      const { error: profileError } = await SUPABASE_CLIENT.from("profiles").insert({
        id: data.user.id, username, username_normalized: normalizeUsername(username)
      });
      if (profileError) {
        await SUPABASE_CLIENT.auth.signOut();
        throw profileError.code === "23505" ? new Error("Bu kullanıcı adı zaten alınmış.") : profileError;
      }
      if (!data.session) throw new Error("Supabase Auth ayarlarında e-posta doğrulamasını kapatın; bu sitede kullanıcı adı ile kayıt yapılır.");
      enterApp({ username, id: data.user.id }, false);
    } else {
      const { data, error: signError } = await SUPABASE_CLIENT.auth.signInWithPassword({ email, password });
      if (signError) throw new Error("Kullanıcı adı veya şifre hatalı.");
      const profile = await SUPABASE_CLIENT.from("profiles").select("username").eq("id", data.user.id).single();
      if (profile.error) throw profile.error;
      enterApp({ username: profile.data.username, id: data.user.id }, false);
    }
  } catch (err) {
    error.textContent = err.message || "İşlem tamamlanamadı.";
  } finally { submit.disabled = false; }
});
async function logout() {
  if (!guestMode && SUPABASE_CLIENT) await SUPABASE_CLIENT.auth.signOut();
  currentPlayer = null; guestMode = false;
  document.getElementById("app-container").classList.add("hidden");
  document.getElementById("lock-screen").classList.remove("hidden");
  hideAuthForm();
}
async function loadPeriodLeaderboards() {
  if (!SUPABASE_CLIENT) return;
  const now = new Date();
  const periods = [
    ["weekly-leaders", new Date(now.getTime() - 7 * 86400000)],
    ["monthly-leaders", new Date(now.getFullYear(), now.getMonth(), 1)],
    ["yearly-leaders", new Date(now.getFullYear(), 0, 1)]
  ];
  for (const [id, start] of periods) {
    const { data, error } = await SUPABASE_CLIENT.from("player_scores")
      .select("username,score").gte("created_at", start.toISOString());
    if (error) continue;
    const totals = {};
    (data || []).forEach(row => totals[row.username] = (totals[row.username] || 0) + Number(row.score || 0));
    const sorted = Object.entries(totals).sort((a,b) => b[1]-a[1]).slice(0,10);
    document.getElementById(id).innerHTML = sorted.length
      ? sorted.map(([name, score], i) => `<li>${rankBadge(i)}<span>${escapeHtml(name)}</span><b>${score}</b></li>`).join("")
      : "<li>Henüz skor yok</li>";
  }
}
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

/* Mevcut oyunların kayıt uçları korunur. Misafir skorları hiç gönderilmez.
   Kayıtlı oyuncu istekleri oturum JWT'siyle yapılır ve dönem tablosuna da yazılır. */
const nativeFetch = window.fetch.bind(window);
window.fetch = async function(input, init = {}) {
  const url = typeof input === "string" ? input : input.url;
  const isScoreWrite = /\/rest\/v1\/[a-z_]*leaderboard\b/i.test(url || "") &&
    String(init.method || (input instanceof Request ? input.method : "GET")).toUpperCase() === "POST";
  if (!isScoreWrite) return nativeFetch(input, init);
  if (guestMode || !currentPlayer || !SUPABASE_CLIENT) return new Response(null, { status: 204 });
  const { data } = await SUPABASE_CLIENT.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return new Response(null, { status: 401 });
  const headers = new Headers(init.headers || (input instanceof Request ? input.headers : {}));
  headers.set("Authorization", "Bearer " + token);
  const bodyText = init.body || (input instanceof Request ? await input.clone().text() : "");
  // Tekrar oynanan turlar tabloya yazılmaz: yalnızca ilk oyunun puanı geçerlidir.
  if (await hasFirstScore(url, bodyText, headers)) {
    return new Response(JSON.stringify({ code: "23505", message: "İlk puan zaten kayıtlı" }),
      { status: 409, headers: { "Content-Type": "application/json" } });
  }
  const response = await nativeFetch(input, { ...init, headers, body: bodyText });
  if (response.ok) {
    try {
      const rows = JSON.parse(bodyText);
      const records = (Array.isArray(rows) ? rows : [rows]).map(row => ({
        user_id: currentPlayer.id, username: currentPlayer.username,
        game: (url.match(/\/rest\/v1\/([^?]+)/) || [,"oyun"])[1],
        score: Number(row.score ?? row.points ?? row.correct_count ?? (row.avg_diff != null ? Math.max(0, 1000 - Number(row.avg_diff)) : row.total_cm != null ? Math.max(0, 1000 - Number(row.total_cm)) : 0))
      })).filter(row => Number.isFinite(row.score));
      if (records.length) await SUPABASE_CLIENT.from("player_scores").insert(records);
      loadPeriodLeaderboards();
    } catch (_) { /* Eski oyun kayıt formatı değişmeden kalır. */ }
  }
  return response;
};

async function hasFirstScore(url, bodyText, headers) {
  try {
    const parsed = JSON.parse(bodyText);
    const row = Array.isArray(parsed) ? parsed[0] : parsed;
    const base = url.split("?")[0];
    const views = { fast_attack_leaderboard: "fast_attack_ranking", ters_kose_leaderboard: "ters_kose_best" };
    const table = base.split("/").pop();
    const targets = [base];
    if (views[table]) targets.push(base.replace(table, views[table]));
    for (const target of targets) {
      let query = `${target}?select=username&limit=1&username=eq.${encodeURIComponent(row.username)}`;
      if (row.puzzle) query += `&puzzle=eq.${encodeURIComponent(row.puzzle)}`;
      if (row.topic) query += `&topic=eq.${encodeURIComponent(row.topic)}`;
      const res = await nativeFetch(query, { headers: { apikey: CLOUD_CONFIG.anonKey, Authorization: headers.get("Authorization") } });
      if (res.ok && (await res.json()).length) return true;
    }
  } catch (_) { /* Kontrol yapılamazsa veritabanı kuralı geçerli olur. */ }
  return false;
}

function updateDailyCountdown() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  let seconds = Math.max(0, Math.floor((midnight - now) / 1000));
  const h = String(Math.floor(seconds / 3600)).padStart(2,"0");
  const m = String(Math.floor((seconds % 3600) / 60)).padStart(2,"0");
  const sec = String(seconds % 60).padStart(2,"0");
  [["cd-h", h], ["cd-m", m], ["cd-s", sec]].forEach(([id, value]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  });
  const fill = document.getElementById("cd-fill");
  if (fill) fill.style.width = (100 - seconds / 864) + "%";
}
updateDailyCountdown();
setInterval(updateDailyCountdown, 1000);
