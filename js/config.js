// ==========================================

// 1. ŞİFRE VE ORTAK VERİTABANI AYARI

// ==========================================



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




// Oturum ve giriş işlemleri js/auth.js tarafından yönetilir.
