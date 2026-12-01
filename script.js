// ===== Things the page remembers =====
let mode = "cards";       // which tab is open
let lesson = "all";       // which lesson is chosen
let current = null;       // the word that is on the screen now
let showAnswer = false;   // is the flashcard turned over?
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

const content = document.getElementById("content");


// ===== Small helper functions =====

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
  document.getElementById("status").textContent = "Learned: " + learned.length + " of " + words.length + " words";
}

// The text above the word, for example "Lesson 3 - Food"
function wordInfo() {
  return '<p class="small">Lesson ' + current.lesson + ' - ' + current.topic + '</p>';
}


// ===== Changing tabs and lessons =====

function openMode(newMode) {
  mode = newMode;
  document.getElementById("title").textContent = titles[mode];

  // Make the right tab look selected
  for (const name in titles) {
    document.getElementById("tab-" + name).classList.toggle("active", name === mode);
  }

  showWindow();
  closeStartMenu();
  nextWord();
}

function changeLesson() {
  lesson = document.getElementById("lesson").value;
  nextWord();
}

// Pick a new word and show it
function nextWord() {
  showAnswer = false;
  answered = false;

  let list = lessonWords();
  if (mode === "articles") {
    list = list.filter(word => isNoun(word) && word.plural !== "only plural");
  }
  current = randomWord(list);

  if (mode === "quiz") {
    makeOptions();
  }
  draw();
}

function draw() {
  if (mode === "cards") drawCard();
  if (mode === "quiz") drawQuiz("");
  if (mode === "write") drawWrite("");
  if (mode === "articles") drawArticles("");
  if (mode === "dictionary") drawDictionary();
}


// ===== Flashcards =====

function drawCard() {
  let back = '<p class="small">Click the card to see the answer</p>';
  if (showAnswer) {
    back = '<p class="answer">' + current.en + '</p>';
    if (current.plural) {
      back += '<p>Plural: ' + current.plural + '</p>';
    }
  }

  let cardClass = "card";
  if (showAnswer) {
    cardClass = "card flipped";
  }

  content.innerHTML =
    '<div class="' + cardClass + '" onclick="flipCard()">' +
      wordInfo() +
      '<p class="word">' + current.de + '</p>' +
      back +
    '</div>' +
    '<div class="buttons">' +
      '<button onclick="nextWord()">I don\'t know</button>' +
      '<button onclick="knowWord()">I know it</button>' +
    '</div>';
}

function flipCard() {
  showAnswer = !showAnswer;
  drawCard();
}

function knowWord() {
  if (!learned.includes(current.de)) {
    learned.push(current.de);
    saveProgress();
  }
  nextWord();
}


// ===== Quiz =====

// The right answer plus 3 wrong answers, in random order
function makeOptions() {
  options = [current];
  while (options.length < 4) {
    const word = randomWord(words);
    if (!options.includes(word)) {
      options.push(word);
    }
  }
  options.sort(() => Math.random() - 0.5);
}

function drawQuiz(message) {
  let buttons = "";
  for (let i = 0; i < options.length; i++) {
    buttons += '<button class="option" onclick="checkQuiz(' + i + ')">' + options[i].en + '</button>';
  }

  content.innerHTML =
    wordInfo() +
    '<p class="word">' + current.de + '</p>' +
    '<p>What does it mean?</p>' +
    buttons +
    '<p>' + message + '</p>' +
    nextButton();
}

function checkQuiz(number) {
  if (answered) return;
  answered = true;

  if (options[number] === current) {
    drawQuiz('<span class="correct">Correct!</span>');
  } else {
    drawQuiz('<span class="wrong">Wrong! The answer is: ' + current.en + '</span>');
  }
}

// The "Next" button is shown only after the user answers
function nextButton() {
  if (answered) {
    return '<button class="next" onclick="nextWord()">Next</button>';
  }
  return "";
}


// ===== Write =====

function drawWrite(message) {
  let tip = "Write it in German";
  if (isNoun(current)) {
    tip = "Write it in German with der, die or das";
  }

  content.innerHTML =
    wordInfo() +
    '<p class="word">' + current.en + '</p>' +
    '<p>' + tip + '</p>' +
    '<input id="answer" onkeydown="if (event.key === \'Enter\') checkWrite()"> ' +
    '<button class="next" onclick="checkWrite()">Check</button>' +
    '<p>' + message + '</p>' +
    nextButton();

  document.getElementById("answer").focus();
}

function checkWrite() {
  if (answered) {
    nextWord();
    return;
  }

  const typed = document.getElementById("answer").value.trim();
  if (typed === "") return;
  answered = true;

  if (typed.toLowerCase() === current.de.toLowerCase()) {
    drawWrite('<span class="correct">Correct! ' + current.de + '</span>');
  } else {
    drawWrite('<span class="wrong">Wrong! You wrote "' + typed + '". The answer is: ' + current.de + '</span>');
  }
}


// ===== der, die or das =====

function drawArticles(message) {
  const noun = current.de.slice(4);    // the word without "der ", "die " or "das "

  content.innerHTML =
    wordInfo() +
    '<p class="word">___ ' + noun + '</p>' +
    '<p>' + current.en + '</p>' +
    '<div class="buttons">' +
      '<button onclick="checkArticle(\'der\')">der</button>' +
      '<button onclick="checkArticle(\'die\')">die</button>' +
      '<button onclick="checkArticle(\'das\')">das</button>' +
    '</div>' +
    '<p>' + message + '</p>' +
    nextButton();
}

function checkArticle(article) {
  if (answered) return;
  answered = true;

  const rightArticle = current.de.slice(0, 3);
  if (article === rightArticle) {
    drawArticles('<span class="correct">Correct! ' + current.de + '</span>');
  } else {
    drawArticles('<span class="wrong">Wrong! It is: ' + current.de + '</span>');
  }
}


// ===== Dictionary =====

function drawDictionary() {
  content.innerHTML =
    '<input id="search" placeholder="Search..." oninput="drawRows()">' +
    '<table>' +
      '<thead><tr><th>German</th><th>Plural</th><th>English</th></tr></thead>' +
      '<tbody id="rows"></tbody>' +
    '</table>';
  drawRows();
}

function drawRows() {
  const text = document.getElementById("search").value.toLowerCase();
  let rows = "";

  for (const word of lessonWords()) {
    if (word.de.toLowerCase().includes(text) || word.en.toLowerCase().includes(text)) {
      let rowClass = "";
      if (learned.includes(word.de)) {
        rowClass = "learned";
      }
      rows += '<tr class="' + rowClass + '"><td>' + word.de + '</td><td>' + (word.plural || "") + '</td><td>' + word.en + '</td></tr>';
    }
  }

  document.getElementById("rows").innerHTML = rows;
}


// ===== Window, start menu, recycle bin and clock =====

function showWindow() {
  document.getElementById("window").style.display = "flex";
}

function hideWindow() {
  document.getElementById("window").style.display = "none";
}

function maximizeWindow() {
  document.getElementById("window").classList.toggle("maximized");
}

function toggleStartMenu() {
  document.getElementById("start-menu").classList.toggle("open");
}

function closeStartMenu() {
  document.getElementById("start-menu").classList.remove("open");
}

function resetProgress() {
  if (confirm("Empty the Recycle Bin? All your learned words will be deleted.")) {
    learned = [];
    saveProgress();
    draw();
  }
}

function updateClock() {
  const now = new Date();
  const minutes = String(now.getMinutes()).padStart(2, "0");
  document.getElementById("clock").textContent = now.getHours() + ":" + minutes;
}


// ===== Start the page =====
updateStatus();
updateClock();
setInterval(updateClock, 1000);
openMode("cards");
