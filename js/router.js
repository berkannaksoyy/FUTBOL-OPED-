function setGameMenu(open) {
  const menu = document.getElementById("game-menu");
  const button = document.getElementById("game-menu-toggle");
  if (menu) menu.classList.toggle("hidden", !open);
  if (button) button.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("menu-open", open);
}
function toggleGameMenu() {
  setGameMenu(document.getElementById("game-menu").classList.contains("hidden"));
}
function closeGameMenu() {
  setGameMenu(false);
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeGameMenu();
});
// 2. SAYFA GEÇİŞLERİ

// ==========================================

const ALL_GAME_PANELS = [

"game-career",

"game-goalguess",

"game-closest",

"game-top10",

"game-eksikim",

"game-fast",

"game-quiz",

"game-wordle",

"game-enler",

"game-terskose",

"game-logomotif",

"game-ikilem"

];



function showMenu() {

document.getElementById("menu-view").classList.remove("hidden");

document.getElementById("back-menu-btn").classList.add("hidden");

ALL_GAME_PANELS.forEach(id => document.getElementById(id).classList.add("hidden"));

}



function openGame(gameName) {
closeGameMenu();
window.scrollTo(0, 0);

document.getElementById("menu-view").classList.add("hidden");

document.getElementById("back-menu-btn").classList.remove("hidden");

ALL_GAME_PANELS.forEach(id => document.getElementById(id).classList.add("hidden"));



if (gameName === "career") {

document.getElementById("game-career").classList.remove("hidden");

initCareerGame();

} else if (gameName === "goalguess") {

document.getElementById("game-goalguess").classList.remove("hidden");

initGoalGuessGame();

} else if (gameName === "closest") {

document.getElementById("game-closest").classList.remove("hidden");

initClosestGame();

} else if (gameName === "top10") {

document.getElementById("game-top10").classList.remove("hidden");

initTop10Game();

} else if (gameName === "eksikim") {

document.getElementById("game-eksikim").classList.remove("hidden");

initEksikimGame();

} else if (gameName === "fast") {

document.getElementById("game-fast").classList.remove("hidden");

initFastAttackGame();

} else if (gameName === "quiz") {

document.getElementById("game-quiz").classList.remove("hidden");

initQuizGame();

} else if (gameName === "wordle") {

document.getElementById("game-wordle").classList.remove("hidden");

initWordleGame();

} else if (gameName === "enler") {

document.getElementById("game-enler").classList.remove("hidden");

initEnlerGame();

} else if (gameName === "terskose") {

document.getElementById("game-terskose").classList.remove("hidden");

initTersKoseGame();

} else if (gameName === "logomotif") {

document.getElementById("game-logomotif").classList.remove("hidden");

initLogomotifGame();

} else if (gameName === "ikilem") {

document.getElementById("game-ikilem").classList.remove("hidden");

initIkilemGame();
  
}

}



function normalizeText(str) {

return String(str || "")

.toLowerCase()

.replace(/ğ/g, "g")

.replace(/ü/g, "u")

.replace(/ş/g, "s")

.replace(/ı/g, "i")

.replace(/ö/g, "o")

.replace(/ç/g, "c")

.replace(/á|à|â|ã/g, "a")

.replace(/é|è|ê/g, "e")

.replace(/í|ì|î/g, "i")

.replace(/ó|ò|ô|õ/g, "o")

.replace(/ú|ù|û/g, "u")

.replace(/[^a-z0-9\s]/g, "")

.replace(/\s+/g, " ")

.trim();

}



// ==========================================
// Pencereler açılınca çarpı seçili kalmasın
const nativeShowModal = HTMLDialogElement.prototype.showModal;
HTMLDialogElement.prototype.showModal = function () {
  nativeShowModal.call(this);
  this.tabIndex = -1;
  this.focus();
};
