// ===== Things the page remembers =====
let mode = "cards";       // which mode is open
let lesson = "all";       // which lesson is chosen
let current = null;       // the word that is on the screen now
let answered = false;     // has the user answered the question?
let options = [];         // the 4 answers in the quiz

// The words the user knows. They are saved in the browser.
let learned = JSON.parse(localStorage.getItem("learned")) || [];

const titles = {
  cards: "Flashcards",
  quiz: "Quiz",
  write: "Write",
  articles: "der die das",
  dictionary: "Dictionary"
};


// ===== Small helper functions =====

// Find an element on the page by its id
function get(id) {
  return document.getElementById(id);
}

// All words from the chosen lesson
function lessonWords() {
  if (lesson === "all") {
    return words;
  }
  return words.filter(word => word.lesson == lesson);
}

// A random word from a list
function randomWord(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// Nouns start with der, die or das
function isNoun(word) {
  return word.de.startsWith("der ") || word.de.startsWith("die ") || word.de.startsWith("das ");
}

function saveProgress() {
  localStorage.setItem("learned", JSON.stringify(learned));
  updateStatus();
}

function updateStatus() {
  get("status").textContent = "Learned: " + learned.length + " of " + words.length + " words";
}

// Show "Correct!" or "Wrong!" and the Next button
function showResult(isRight, text) {
  answered = true;
  get("message").textContent = text;
  get("message").className = isRight ? "correct" : "wrong";
  get("next").hidden = false;
}


// ===== Changing modes and lessons =====

function openMode(newMode) {
  mode = newMode;
  get("title").textContent = titles[mode];

  // Select the right tab and show only the right mode
  for (const name in titles) {
    get("tab-" + name).classList.toggle("active", name === mode);
    get("mode-" + name).hidden = name !== mode;
  }

  showWindow();
  closeStartMenu();
  nextWord();
}

function changeLesson() {
  lesson = get("lesson").value;
  nextWord();
}

// Pick a new word and show it
function nextWord() {
  answered = false;
  get("message").textContent = "";
  get("next").hidden = true;

  let list = lessonWords();
  if (mode === "articles") {
    list = list.filter(word => isNoun(word) && word.plural !== "only plural");
  }
  current = randomWord(list);

  // The grey line above the word, for example "Lesson 3 - Food"
  for (const info of document.querySelectorAll(".info")) {
    info.textContent = "Lesson " + current.lesson + " - " + current.topic;
  }

  if (mode === "cards") showCard();
  if (mode === "quiz") showQuiz();
  if (mode === "write") showWrite();
  if (mode === "articles") showArticles();
  if (mode === "dictionary") drawDictionary();
}


// ===== Flashcards =====

function showCard() {
  get("card-word").textContent = current.de;
  get("card-answer").textContent = current.en;
  get("card-plural").textContent = current.plural ? "Plural: " + current.plural : "";
  turnCard(false);
}

// Show the front (false) or the back (true) of the card
function turnCard(back) {
  get("card-hint").hidden = back;
  get("card-back").hidden = !back;
  get("card").classList.toggle("flipped", back);
}

function flipCard() {
  turnCard(get("card-back").hidden);
}

function knowWord() {
  if (!learned.includes(current.de)) {
    learned.push(current.de);
    saveProgress();
  }
  nextWord();
}


// ===== Quiz =====

function showQuiz() {
  // The right answer plus 3 wrong answers, in random order
  options = [current];
  while (options.length < 4) {
    const word = randomWord(words);
    if (!options.includes(word)) {
      options.push(word);
    }
  }
  options.sort(() => Math.random() - 0.5);

  get("quiz-word").textContent = current.de;
  const buttons = document.querySelectorAll(".option");
  for (let i = 0; i < 4; i++) {
    buttons[i].textContent = options[i].en;
  }
}

function checkQuiz(number) {
  if (answered) return;

  if (options[number] === current) {
    showResult(true, "Correct!");
  } else {
    showResult(false, "Wrong! The answer is: " + current.en);
  }
}


// ===== Write =====

function showWrite() {
  get("write-word").textContent = current.en;
  get("write-tip").textContent = isNoun(current) ? "Write it in German with der, die or das" : "Write it in German";
  get("answer").value = "";
  get("answer").focus();
}

function checkWrite() {
  // After answering, Enter or Check goes to the next word
  if (answered) {
    nextWord();
    return;
  }

  const typed = get("answer").value.trim();
  if (typed === "") return;

  if (typed.toLowerCase() === current.de.toLowerCase()) {
    showResult(true, "Correct! " + current.de);
  } else {
    showResult(false, 'Wrong! You wrote "' + typed + '". The answer is: ' + current.de);
  }
}


// ===== der, die or das =====

function showArticles() {
  const noun = current.de.slice(4);    // the word without "der ", "die " or "das "
  get("articles-word").textContent = "___ " + noun;
  get("articles-english").textContent = current.en;
}

function checkArticle(article) {
  if (answered) return;

  const rightArticle = current.de.slice(0, 3);
  if (article === rightArticle) {
    showResult(true, "Correct! " + current.de);
  } else {
    showResult(false, "Wrong! It is: " + current.de);
  }
}


// ===== Dictionary =====

function drawDictionary() {
  const text = get("search").value.toLowerCase();
  const rows = get("rows");
  rows.innerHTML = "";    // remove the old rows

  for (const word of lessonWords()) {
    if (word.de.toLowerCase().includes(text) || word.en.toLowerCase().includes(text)) {
      const row = rows.insertRow();
      row.insertCell().textContent = word.de;
      row.insertCell().textContent = word.plural || "";
      row.insertCell().textContent = word.en;
      if (learned.includes(word.de)) {
        row.className = "learned";
      }
    }
  }
}


// ===== Window, start menu, recycle bin and clock =====

function showWindow() {
  get("window").style.display = "flex";
}

function hideWindow() {
  get("window").style.display = "none";
}

function maximizeWindow() {
  get("window").classList.toggle("maximized");
}

function toggleStartMenu() {
  get("start-menu").classList.toggle("open");
}

function closeStartMenu() {
  get("start-menu").classList.remove("open");
}

function resetProgress() {
  if (confirm("Empty the Recycle Bin? All your learned words will be deleted.")) {
    learned = [];
    saveProgress();
    drawDictionary();
  }
}

function updateClock() {
  const now = new Date();
  const minutes = String(now.getMinutes()).padStart(2, "0");
  get("clock").textContent = now.getHours() + ":" + minutes;
}


// ===== Start the page =====
updateStatus();
updateClock();
setInterval(updateClock, 1000);
openMode("cards");
