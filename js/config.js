// ==========================================

// 1. ŞİFRE VE ORTAK VERİTABANI AYARI

// ==========================================

const SITE_PASSWORD = "backoyun2026";



const CLOUD_CONFIG = {

url: "https://uwavcqrppkzcdrxdspqs.supabase.co",

anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV3YXZjcXJwcGt6Y2RyeGRzcHFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc0NjE3NjAsImV4cCI6MjExMzAzNzc2MH0.YLzGr4KnkNpQ5idZjlw0b_8ElNZADTlkXm_3XnrFeyE",

table: "closest_leaderboard",

quizTable: "quiz_leaderboard",

top10Table: "top10_leaderboard",

eksikimTable: "eksikim_leaderboard",

fastTable: "fast_attack_leaderboard",

wordleTable: "wordle_leaderboard",

enlerTable: "enler_leaderboard",

penaltyTable: "ters_kose_leaderboard",

logomotifTable: "logomotif_leaderboard",

ikilemTable: "ikilem_leaderboard"

};



function isCloudEnabled() {

return Boolean(CLOUD_CONFIG.url && CLOUD_CONFIG.anonKey);

}



const lockScreen = document.getElementById("lock-screen");
const appContainer = document.getElementById("app-container");
const loginForm = document.getElementById("login-form");
const passwordInput = document.getElementById("password-input");
const loginError = document.getElementById("login-error");
const lockBox = document.getElementById("lock-box");

function setAuthenticated(authenticated) {
    if (authenticated) {
        lockScreen?.classList.add("hidden");
        appContainer?.classList.remove("hidden");
    } else {
        lockScreen?.classList.remove("hidden");
        appContainer?.classList.add("hidden");
    }
}

function checkAuth() {
    let authenticated = false;
    try {
        authenticated = sessionStorage.getItem("backoyun_auth") === "true";
    } catch (error) {
        // Depolama engellense bile şifre formu çalışmaya devam eder.
    }
    setAuthenticated(authenticated);
}

if (loginForm && passwordInput) {
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();

        if (passwordInput.value.trim() === SITE_PASSWORD) {
            try {
                sessionStorage.setItem("backoyun_auth", "true");
            } catch (error) {
                // Oturum depolaması kullanılamıyorsa bu sayfada oturum açmayı sürdür.
            }

            if (loginError) loginError.textContent = "";
            setAuthenticated(true);
        } else {
            if (loginError) loginError.textContent = "Hatalı şifre! Tekrar dene.";
            lockBox?.classList.remove("shake");
            if (lockBox) {
                void lockBox.offsetWidth;
                lockBox.classList.add("shake");
            }
            passwordInput.value = "";
            passwordInput.focus();
        }
    });
}

function logout() {
    try {
        sessionStorage.removeItem("backoyun_auth");
    } catch (error) {
        // Depolama engellense de çıkış ekranını göster.
    }
    setAuthenticated(false);
    if (passwordInput) passwordInput.value = "";
}

checkAuth();

// ==========================================
