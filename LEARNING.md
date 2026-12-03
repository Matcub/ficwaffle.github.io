# Ficwaffle code: 7-day study guide

A guide to every file in this repository, in the order it makes sense to learn it, plus a plan you can finish in a week at 45–60 minutes a day.

## What this site is

A tiny static website dressed up to look like Windows XP. No framework, no build step, no server code — just HTML, CSS and plain JavaScript. That's exactly why it's a good thing to learn from in a week: every line you see is a line you can understand.

Three pages:

| Page | File | What it does |
|---|---|---|
| Home | `index.html` | Fake XP desktop with two "programs" to click |
| Flashcards | `flashcards.html` | The real app: 5 study modes over a German word list |
| To-do list | `to-do.html` | Add tasks, tick them off, count them |

The whole thing is ~1,450 lines, and almost 400 of those are just the word list. You can genuinely know all of it in a week with 45–60 minutes a day.

### The single most important idea

Every page uses the same stylesheet, **`style.css`**. All the HTML lives in the `.html` files — the JavaScript never writes HTML, it only fills in text and shows or hides parts that are already on the page.

The flashcards page has one part per mode (`#mode-cards`, `#mode-quiz`, …). `script.js` shows the part for the open mode, hides the others, and puts the current word into it.

So the mental model is:

```
words.js        →  array of word objects (the data)
flashcards.html →  the boxes for every mode, empty at first
script.js       →  picks a word, writes its text into those boxes, shows the right mode
style.css       →  makes all of it look like Windows XP
```

## File-by-file map

| File | Lines | Kind | What to learn from it |
|---|---|---|---|
| `index.html` | 63 | HTML | Page skeleton, links, images, fake window/taskbar markup |
| `flashcards.html` | 145 | HTML | `onclick=` attributes, `<select>`, one `<div>` per mode, script order |
| `to-do.html` | 56 | HTML | The to-do page; its code is in `todo.js` |
| `todo.js` | 34 | JS | A complete mini-app in about 30 lines |
| `style.css` | 448 | CSS | The XP look for every page: flexbox, gradients, absolute positioning, hover, media query |
| `script.js` | 279 | JS | The flashcards app: modes, quiz logic, localStorage |
| `words.js` | 410 | JS data | An array of objects — the "database" |
| `wallpaper.webp` | — | Image | Referenced from CSS as `url("wallpaper.webp")` |
| `Images/*.svg`, `*.png` | — | Images | Icons + the two "program" screenshots on the home page |

### How the pages are wired

All three pages link `style.css`. `to-do.html` loads `todo.js` at the bottom. `flashcards.html` loads **`words.js` first, then `script.js`**:

```html
<script src="words.js"></script>
<script src="script.js"></script>
```

Order matters. `words.js` creates `const words = [...]`; `script.js` immediately uses `words` at the top level (`learned` display, `updateStatus()`), so if the order were reversed it would crash with "words is not defined".

## Reading the code without getting lost

Open `script.js` and notice it's already divided into labelled sections with `// =====` comments. Read them in this order, not top to bottom:

1. `words.js` — just the first 5 entries. Learn the shape: `{ lesson, topic, de, en, plural? }`.
2. `flashcards.html` — the `<div class="content">` with the five `mode-` parts. These are the boxes the script fills.
3. `script.js` — the top ~20 lines: the five state variables and the `titles` object.
4. `openMode()` and `nextWord()` — the two functions everything funnels through.
5. The `showX()` and `checkX()` functions for each mode.
6. Everything else (window buttons, clock, recycle bin) last — it's cosmetic.

### The state variables (the whole app's memory)

```js
let mode = "cards";      // cards | quiz | write | articles | dictionary
let lesson = "all";      // "all" | "1" | "2" | "3" | "4"  (a string!)
let current = null;      // the ONE word object being shown
let answered = false;    // quiz/write/article already answered?
let options = [];        // the 4 quiz choices
let learned = JSON.parse(localStorage.getItem("learned")) || [];
```

Every screen comes from those six values. That's the core insight: change a variable, then put the new text on the page. No framework needed.

### Every function in `script.js`

| Function | One-line job |
|---|---|
| `get(id)` | Short for `document.getElementById(id)` |
| `lessonWords()` | Returns all words, or only the chosen lesson's |
| `randomWord(list)` | Picks a random element |
| `isNoun(word)` | True if `de` starts with "der ", "die " or "das " |
| `saveProgress()` | Writes `learned` to localStorage, then updates the status bar |
| `updateStatus()` | "Learned: X of Y words" |
| `showResult(isRight, text)` | Shows "Correct!"/"Wrong!" in green/red and shows the Next button |
| `openMode(newMode)` | Switches mode: sets `mode`, title, active tab, shows only that mode's part, new word |
| `changeLesson()` | Reads the `<select>`, then `nextWord()` |
| `nextWord()` | Picks a new word, hides the message and Next button, fills the "Lesson 3 - Food" lines, calls the mode's `showX()` |
| `showCard()` / `turnCard(back)` / `flipCard()` / `knowWord()` | Flashcard: fill in, turn front/back, flip, mark as learned |
| `showQuiz()` / `checkQuiz(i)` | Quiz: picks 4 answers (1 right + 3 random), shuffles, fills the buttons; checks the click |
| `showWrite()` / `checkWrite()` | Typing mode: fill in, compare lowercase input |
| `showArticles()` / `checkArticle(a)` | der/die/das: hides the article, checks the guess |
| `drawDictionary()` | Searchable table, highlights learned rows |
| `showWindow` / `hideWindow` / `maximizeWindow` | `display` and a `.maximized` class |
| `toggleStartMenu` / `closeStartMenu` | `.open` class on the start menu |
| `resetProgress()` | Confirms, empties `learned`, saves, redraws |
| `updateClock()` | Writes `H:MM` into `#clock` |

### The three JavaScript patterns you should be able to explain by Friday

**1. The HTML is already there; JS fills it in.** Each `showX()` puts text into elements that exist in `flashcards.html`:

```js
get("quiz-word").textContent = current.de;
get("next").hidden = true;
```

`textContent` sets plain text (safe, never turned into HTML). `hidden` hides an element when `true` and shows it when `false`. Those two properties do almost all the work.

**2. State → show → event → state.** Example: clicking a quiz option runs `checkQuiz(i)`, which calls `showResult(...)`; that sets `answered = true` and shows the Next button. `nextWord()` sets `answered = false` and hides the button again. While `answered` is `true`, `checkQuiz` ignores more clicks.

**3. Persisting to the browser.** `localStorage` only stores strings, hence:

```js
let learned = JSON.parse(localStorage.getItem("learned")) || [];
// ...
localStorage.setItem("learned", JSON.stringify(learned));
```

The `|| []` covers the first visit, when `getItem` returns `null` and `JSON.parse(null)` gives `null`.

## The data model (`words.js`)

```js
const words = [
  { lesson: 1, topic: "Greetings", de: "Hallo!", en: "Hello!" },
  { lesson: 1, topic: "Numbers", de: "eins", en: "one" },
  { lesson: 2, topic: "Food", de: "der Apfel", en: "apple", plural: "die Äpfel" },
];
```

- `lesson` is a **number** here but `lesson` in `script.js` is a **string** (`"all"`, `"1"`) — that's why `lessonWords()` uses `==` instead of `===`. Reading that quirk is a good exercise.
- Nouns carry their article inside `de` (`"der Apfel"`) so `isNoun()` and the article quiz can work off one field.
- The articles mode filters out words whose `plural` is `"only plural"` (nouns that exist only in plural, which have no der/die/das form).

## How to run and poke at it

```bash
cd ~/Documents/GitHub/ficwaffle.github.io
python3 -m http.server 8000
# open http://localhost:8000
```

A local server beats double-clicking the files, so `localStorage` and relative paths behave the same as on GitHub Pages.

Things to try in DevTools (F12):

- Console: `words.length`, `words[0]`, `localStorage.getItem("learned")`.
- Console: `learned = []` then `saveProgress()` — the status bar changes live.
- Elements panel: click a flashcard, watch `hidden` switch on `#card-hint` and `#card-back`.
- Sources → set a breakpoint inside `nextWord()` and step through.

## The CSS in one page

The whole look comes from one trick: everything is absolutely positioned on top of a full-screen wallpaper, so a web page imitates a desktop.

| Piece | What makes it work |
|---|---|
| `.window` | `position: absolute` + `top/bottom/left/right` = a box pinned to the viewport, `display: flex; flex-direction: column` so the inner `.content` can `flex: 1` and scroll |
| `.title-bar` | `linear-gradient(#3a93ff, #0058ee 30%, #0054e3 70%, #003092)` — a multi-stop gradient is what sells the XP blue |
| `.tabs button.active` | `border-top: 3px solid #ffc83c` — the orange "selected tab" stripe, achieved purely with a border |
| `.card.flipped` | `animation: flip 0.3s` + a `@keyframes` rotating from `rotateY(90deg)` to `0deg` |
| `.icon:hover` | Just a background change; no JS. Hover states belong in CSS |
| `.start-menu` / `.start-menu.open` | `display: none` by default, `display: block` when JS adds the `.open` class — the standard "toggle a class, style the class" pattern |
| `.window.maximized` | Same pattern: CSS defines the bigger box, JS only toggles the class |
| `@media (max-width: 700px)` | On phones: hide the icon column, make the window fill the screen, full-width quiz options |
| `tr.learned` | `background: #dff5df` — the green highlight in the dictionary table |

Notice the division of labour: **JS decides *what* is on screen and which class is on an element; CSS decides what that looks like.** When you're reviewing code, most "why does it look wrong" questions are CSS, most "why is the wrong content showing" are JS.

## The 7-day plan

Each day is 45–60 minutes: ~25 reading, ~25 doing. Do the "Do" part even if it feels slow — that's where the knowledge sticks.

### Day 1 — HTML and the shape of the site

**Read:** `index.html` end to end (63 lines), then skim `flashcards.html`.

**Learn:** `<!DOCTYPE html>`, `<head>` vs `<body>`, `<meta charset>` and `<meta name="viewport">`, `href` vs `src`, `<a>` vs `<button>`, `class` vs `id`, self-closing-ish `<img>`/`<input>`.

**Do:**

1. In `index.html`, change the status-bar text to `3 objects` and the window title to your name. Reload.
2. Add a third desktop icon linking to `to-do.html` (copy an existing `<a class="icon">`).
3. In DevTools → Elements, find `#card-word` in `flashcards.html` — confirm it's empty in the HTML and filled by JS.

**Check yourself:** why does `index.html` use `<a href>` for its icons but `flashcards.html` uses `<button onclick>`? (Answer: one navigates to another page; the other stays on the page and runs a function.)

### Day 2 — CSS: boxes, flexbox and the XP look

**Read:** `style.css` completely. It's split into sections with `/* ===== */` comments — the first few are used by every page, the later ones by one page each.

**Learn:** the box model (`margin`/`border`/`padding`/`content`), `position: absolute` vs static, `display: flex` with `flex-direction`, `justify-content`, `align-items`, `gap`, `flex: 1`, gradients, `:hover`, class toggling, media queries.

**Do:**

1. Change the taskbar gradient in `style.css` to greens — every page picks it up, because they share one file.
2. Make `.card` twice as wide and watch the layout.
3. Add a `:hover` effect to `.card` (e.g. a slight shadow increase).
4. Resize the browser below 700px wide and confirm the media query kicks in.

**Check yourself:** why does `.content` need `overflow: auto` and `flex: 1` to scroll inside the window?

### Day 3 — JavaScript basics from this codebase

**Read:** `script.js`, lines 1–110 (`get`, `lessonWords`, `randomWord`, `isNoun`, `saveProgress`, `updateStatus`, `showResult`, `openMode`, `changeLesson`, `nextWord`).

**Learn:** `let` vs `const`, functions and parameters, `return`, `if/else`, arrays (`filter`, `push`, `includes`, `length`), objects and dot access, `Math.random`/`Math.floor`, template-free string concatenation, `==` vs `===` (and the `lesson` quirk), `for...in`.

**Do:**

1. Add `console.log(lesson)` inside `changeLesson()` and switch lessons with DevTools open.
2. In the console: `words.filter(w => w.lesson == 2).length` — how many words are in Lesson 2?
3. Add a 7th lesson option to the `<select>` in `flashcards.html` and see it return an empty state (then fix it by reading `lessonWords()`).

**Check yourself:** explain out loud what `nextWord()` does, line by line, including why it resets `answered` and hides the Next button.

### Day 4 — The DOM and the five modes

**Read:** the five `mode-` parts in `flashcards.html`, then the `show*` and `check*` functions in `script.js` (roughly lines 110–240).

**Learn:** `document.getElementById`, `textContent`, `hidden`, `classList.toggle/add/remove`, `querySelectorAll`, `onclick`/`onchange`/`oninput`/`onkeydown`, `insertRow`/`insertCell`, `focus()`.

**Do:**

1. Add a "Skip" button next to "I don't know" in the `mode-cards` part of `flashcards.html` that just calls `nextWord()`.
2. In the quiz, also show the topic in bold (add an element to `mode-quiz`, fill it in `showQuiz()`).
3. In `checkWrite()`, make the comparison ignore trailing spaces of the answer (you already have `.trim()` on the input — do it on the word too).
4. Break something on purpose: rename `showCard` to `showCardX` in one place only, reload, and read the console error. That error-reading skill matters more than any single fact.

**Check yourself:** what's the difference between `.option` and `#quiz-word`? Why is one a class and the other an id?

### Day 5 — State, persistence and the to-do app

**Read:** `todo.js` (~30 lines) and the last 50 lines of `script.js` (window/start menu/clock/recycle bin).

**Learn:** `localStorage` + `JSON.stringify`/`parse`, `setInterval`, `new Date()`, `padStart`, the event-object pattern `(event) => { if (event.key === "Enter") ... }`, `confirm()`, `alert()`, `createElement`/`append`.

**Do:**

1. Make the to-do list **persist**: save the tasks array to `localStorage` on add and reload it on page load. (This is the single best exercise in the repo — it mirrors exactly what flashcards already does with `learned`.)
2. In the console on the flashcards page: `JSON.parse(localStorage.getItem("learned"))` then delete it with `localStorage.removeItem("learned")` and reload.
3. Make the to-do counter show `Tasks: 2 (1 done)` by counting `.done` items.

**Check yourself:** why does `localStorage` need `JSON` at all? What would happen to an array of objects stored without it?

### Day 6 — Data, correctness and edge cases

**Read:** `words.js` structure plus `showQuiz()`, `checkQuiz()`, `checkArticle()`, `drawDictionary()`.

**Learn:** the shape of the word objects, the `plural: "only plural"` sentinel, filtering before randomising, Fisher-Yates vs `.sort(() => Math.random() - 0.5)` (a known-biased shuffle), duplicate-prevention with `options.includes(word)`, case-insensitive search with `.toLowerCase().includes()`.

**Do:**

1. Count duplicates in the quiz: temporarily allow `showQuiz` to push duplicates and see what the quiz looks like. Revert.
2. Replace the shuffle with a real Fisher-Yates and confirm the quiz still works.
3. Search the dictionary for `Apfel` and then `apple` — confirm both find the row, and explain in one sentence why.
4. Find a word in `words.js` whose `de` has no article and would break `showArticles()` if it slipped through the filter (e.g. a verb) — the filter is what saves it.

**Check yourself:** what breaks if `current` is `undefined` when `nextWord()` fills in the page? (Try a lesson with no words.)

### Day 7 — Rebuild a piece from scratch

No reading today. **Write** one of these in a separate scratch folder, no copy-paste:

1. A "Reverse" flashcard mode (English on the front, German on the back), added as a sixth mode + a new tab — you'll touch the `titles` object, the tabs, a new `mode-` part in the HTML, `nextWord`, and a new `showX()` function. This proves you understand the mode architecture.
2. Or: a "Lesson progress" bar on the dictionary page showing `learned.length / lessonWords().length` as a percentage.

Then explain the whole site out loud in 5 minutes, as if teaching someone. Anything you stumble on is what you re-read tomorrow.

## Day-by-day checklist

Tick these off as you finish them — edit this file and change `[ ]` to `[x]`, then commit.

- [ ] **Day 1 — HTML structure**
  - [ ] Read `index.html` top to bottom
  - [ ] Change the status bar to `3 objects` and the window title
  - [ ] Add a third desktop icon
  - [ ] Find `#card-word` in DevTools and confirm it's empty in the HTML and filled by JS
- [ ] **Day 2 — CSS and layout**
  - [ ] Read `style.css` completely
  - [ ] Recolour the taskbar
  - [ ] Double `.card`'s width and observe
  - [ ] Add a `:hover` rule to `.card`
  - [ ] See the 700px media query fire
- [ ] **Day 3 — JavaScript basics**
  - [ ] Read `script.js` lines 1–110
  - [ ] `console.log(lesson)` in `changeLesson()` and switch lessons
  - [ ] Count Lesson 2 words in the console
  - [ ] Add a 7th lesson option and explain the empty state
  - [ ] Explain `nextWord()` out loud, line by line
- [ ] **Day 4 — DOM and the five modes**
  - [ ] Read the `mode-` parts and all `show*` / `check*` functions
  - [ ] Add a "Skip" button to the flashcard
  - [ ] Show the topic in bold in the quiz
  - [ ] Make `checkWrite()` ignore trailing spaces on the answer
  - [ ] Deliberately break a function name and read the console error
- [ ] **Day 5 — State and persistence**
  - [ ] Read `todo.js`
  - [ ] Make the to-do list persist in `localStorage`
  - [ ] Inspect and clear `localStorage` in the console
  - [ ] Show `Tasks: 2 (1 done)` by counting `.done` items
- [ ] **Day 6 — Data and edge cases**
  - [ ] Study the shape of the `words` objects
  - [ ] Replace the quiz shuffle with Fisher-Yates
  - [ ] Search the dictionary for `Apfel` and `apple`
  - [ ] Find a word that would break `showArticles()` without the filter
- [ ] **Day 7 — Rebuild something**
  - [ ] Build the Reverse flashcard mode (or the lesson progress bar) without copy-paste
  - [ ] Answer all 10 self-test questions
  - [ ] Explain the whole site out loud in 5 minutes

### Progress log

| Day | Date | Time spent | Stuck on |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |
| 4 | | | |
| 5 | | | |
| 6 | | | |
| 7 | | | |

## Practice exercises (answers are in the code)

- Make the clock show seconds.
- Make "I know it" also auto-advance after a 500 ms delay so you can see the answer flash.
- Add a `lesson: 5` word and make Lesson 5 appear in the `<select>` (two files to touch — this is the "data + UI" lesson).
- Make the recycle bin only clear the *current lesson's* learned words.
- Make the flashcard show the plural *before* flipping (then decide which is better for learning and explain why).

## Self-test — you're ready when you can answer these

1. In what order do the scripts load on `flashcards.html`, and what breaks if you swap them?
2. What are the six state variables in `script.js` and what does each control?
3. Which function is the single entry point for "show me a new word"?
4. Why does `lessonWords()` use `==` and not `===`?
5. Why is `learned` stored as a string in `localStorage`?
6. Who shows the Next button, who hides it, and what does that have to do with the `answered` flag?
7. Where does the "selected tab" orange stripe come from — JS or CSS?
8. Why does `showArticles()` slice `current.de` at 4 and 3?
9. Which parts of `style.css` are used by every page, and which by only one?
10. What happens on a phone-width screen, and which single CSS rule makes it happen?

## Glossary of the terms used above

| Term | Meaning here |
|---|---|
| **DOM** | The browser's live tree of elements; `document.getElementById`, `textContent` and `hidden` manipulate it |
| **`textContent`** | The plain text inside an element; setting it replaces that text |
| **`hidden`** | `true` hides an element, `false` shows it |
| **state** | The variables that describe what's currently on screen |
| **render** | Putting the state on the page (the `show*` functions) |
| **event handler** | A function run in response to a click/keypress (`onclick`, `addEventListener`) |
| **`localStorage`** | Per-origin key/value storage in the browser; strings only, survives reloads |
| **flexbox** | One-dimensional layout system; `flex: 1` means "take remaining space" |
| **absolute positioning** | Placing an element relative to its positioned ancestor using `top/left/bottom/right` |
| **media query** | CSS block applied only when a condition (viewport width) holds |
| **semicolon-free JS** | `script.js` omits most semicolons; ASI (automatic semicolon insertion) handles it — keep your own code consistent |
