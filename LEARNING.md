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

The whole thing is ~1,550 lines. You can genuinely know all of it in a week with 45–60 minutes a day.

### The single most important idea

Almost everything happens in **`script.js`**. The two "simple" pages (`index.html`, `to-do.html`) use one stylesheet, `CSS/firststyle.css`, and almost no JavaScript. The flashcards page loads a big data file, `words.js`, then `script.js` renders everything inside one empty `<div id="content">`.

So the mental model is:

```
words.js  →  array of word objects (the data)
script.js →  reads the data, builds HTML strings, puts them in #content
style.css →  makes that HTML look like Windows XP
```

## File-by-file map

| File | Lines | Kind | What to learn from it |
|---|---|---|---|
| `index.html` | 63 | HTML | Page skeleton, links, images, fake window/taskbar markup |
| `flashcards.html` | 80 | HTML | `onclick=` attributes, `<select>`, empty `#content` container, script order |
| `to-do.html` | 89 | HTML + inline JS | A complete mini-app in 40 lines of JS |
| `style.css` | 337 | CSS | Flexbox layout, gradients, absolute positioning, hover states, media query |
| `CSS/firststyle.css` | 227 | CSS | Same XP look for the two simpler pages; compare it to `style.css` |
| `script.js` | 336 | JS | The main app: modes, rendering, quiz logic, localStorage |
| `words.js` | 410 | JS data | An array of objects — the "database" |
| `wallpaper.webp` | — | Image | Referenced from CSS as `url("wallpaper.webp")` |
| `Images/*.svg`, `*.png` | — | Images | Icons + the two "program" screenshots on the home page |

### How the pages are wired

`index.html` and `to-do.html` link `CSS/firststyle.css` (in `CSS/`, so its `url("wallpaper.webp")` becomes `../wallpaper.webp`).

`flashcards.html` links `style.css` (in the root, so the same image path has no `../`) and at the very bottom loads **`words.js` first, then `script.js`**:

```html
<script src="words.js"></script>
<script src="script.js"></script>
```

Order matters. `words.js` creates `const words = [...]`; `script.js` immediately uses `words` at the top level (`learned` display, `updateStatus()`), so if the order were reversed it would crash with "words is not defined".

## Reading the code without getting lost

Open `script.js` and notice it's already divided into labelled sections with `// =====` comments. Read them in this order, not top to bottom:

1. `words.js` — just the first 5 entries. Learn the shape: `{ lesson, topic, de, en, plural? }`.
2. `script.js` — the top ~30 lines: the six state variables and the `titles` object.
3. `openMode()` and `nextWord()` — the two functions everything funnels through.
4. `draw()` + the five `drawX()` functions.
5. Everything else (window buttons, clock, recycle bin) last — it's cosmetic.

### The state variables (the whole app's memory)

```js
let mode = "cards";      // cards | quiz | write | articles | dictionary
let lesson = "all";      // "all" | "1" | "2" | "3" | "4"  (a string!)
let current = null;      // the ONE word object being shown
let showAnswer = false;  // flashcard flipped?
let answered = false;    // quiz/write/article already answered?
let options = [];        // the 4 quiz choices
let learned = JSON.parse(localStorage.getItem("learned")) || [];
```

Every screen is a function of those seven values. That's the core insight: change a variable, call `draw()`, and the screen redraws. No framework needed.

### Every function in `script.js`

| Function | One-line job |
|---|---|
| `lessonWords()` | Returns all words, or only the chosen lesson's |
| `randomWord(list)` | Picks a random element |
| `isNoun(word)` | True if `de` starts with "der ", "die " or "das " |
| `saveProgress()` | Writes `learned` to localStorage, then updates the status bar |
| `updateStatus()` | "Learned: X of Y words" |
| `wordInfo()` | The grey "Lesson 3 - Food" line |
| `openMode(newMode)` | Switches tab: sets `mode`, title, active tab, shows window, new word |
| `changeLesson()` | Reads the `<select>`, then `nextWord()` |
| `nextWord()` | Picks a new word, applies mode-specific filters, resets flags, redraws |
| `draw()` | Router: calls the right `drawX()` for the current mode |
| `drawCard()` / `flipCard()` / `knowWord()` | Flashcard render, flip, mark as learned |
| `makeOptions()` | Builds the 4 quiz answers (1 right + 3 random) and shuffles |
| `drawQuiz(message)` / `checkQuiz(i)` | Quiz render and answer check |
| `nextButton()` | Returns the "Next" button HTML, but only after answering |
| `drawWrite(message)` / `checkWrite()` | Typing mode: render, compare lowercase input |
| `drawArticles(message)` / `checkArticle(a)` | der/die/das: hides the article, checks the guess |
| `drawDictionary()` / `drawRows()` | Searchable table, highlights learned rows |
| `showWindow` / `hideWindow` / `maximizeWindow` | `display` and a `.maximized` class |
| `toggleStartMenu` / `closeStartMenu` | `.open` class on the start menu |
| `resetProgress()` | Confirms, empties `learned`, saves, redraws |
| `updateClock()` | Writes `H:MM` into `#clock` |

### The three JavaScript patterns you should be able to explain by Friday

**1. Building HTML with strings.** No template library — each `drawX()` concatenates a string and assigns it:

```js
content.innerHTML = '<p class="word">' + current.de + '</p>';
```

`innerHTML` parses that string into real DOM elements, which is why the `onclick="..."` attributes inside it work. Trade-off worth knowing: it's simple but it re-creates the DOM every redraw (losing focus/scroll), and it's an injection risk if the text came from a user instead of a fixed word list.

**2. State → render → event → state.** Example: clicking a quiz option runs `checkQuiz(i)`, which sets `answered = true` and calls `drawQuiz(...)`; `nextWord()` resets `answered = false`. `nextButton()` reads that flag to decide whether to show the button.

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
- Elements panel: click a flashcard, watch `#content` get replaced.
- Sources → set a breakpoint inside `nextWord()` and step through.

## The CSS in one page

Both stylesheets do the same job for different pages, and they share one trick: everything is absolutely positioned on top of a full-screen wallpaper, so a web page imitates a desktop.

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
3. In DevTools → Elements, find `#content` in `flashcards.html` — confirm it's empty in the HTML and filled by JS.

**Check yourself:** why does `index.html` use `<a href>` for its icons but `flashcards.html` uses `<button onclick>`? (Answer: one navigates to another page; the other stays on the page and runs a function.)

### Day 2 — CSS: boxes, flexbox and the XP look

**Read:** `CSS/firststyle.css` (227 lines) completely; then diff mentally against `style.css`.

**Learn:** the box model (`margin`/`border`/`padding`/`content`), `position: absolute` vs static, `display: flex` with `flex-direction`, `justify-content`, `align-items`, `gap`, `flex: 1`, gradients, `:hover`, class toggling, media queries.

**Do:**

1. Change the taskbar in `firststyle.css` from `#245edb` to a green — see which elements pick it up.
2. In `style.css`, make `.card` twice as wide and watch the layout.
3. Add a `:hover` effect to `.card` (e.g. a slight shadow increase).
4. Resize the browser below 700px wide and confirm the media query kicks in.

**Check yourself:** why does `.content` need `overflow: auto` and `flex: 1` to scroll inside the window?

### Day 3 — JavaScript basics from this codebase

**Read:** `script.js`, lines 1–100 (`lessonWords`, `randomWord`, `isNoun`, `saveProgress`, `updateStatus`, `wordInfo`, `openMode`, `changeLesson`, `nextWord`).

**Learn:** `let` vs `const`, functions and parameters, `return`, `if/else`, arrays (`filter`, `push`, `includes`, `length`), objects and dot access, `Math.random`/`Math.floor`, template-free string concatenation, `==` vs `===` (and the `lesson` quirk), `for...in`.

**Do:**

1. Add `console.log(lesson)` inside `changeLesson()` and switch lessons with DevTools open.
2. In the console: `words.filter(w => w.lesson == 2).length` — how many words are in Lesson 2?
3. Add a 7th lesson option to the `<select>` in `flashcards.html` and see it return an empty state (then fix it by reading `lessonWords()`).

**Check yourself:** explain out loud what `nextWord()` does, line by line, including why it resets `showAnswer` and `answered`.

### Day 4 — The DOM and the five modes

**Read:** `script.js`, the `draw*` functions (roughly lines 100–300).

**Learn:** `document.getElementById`, `textContent` vs `innerHTML`, `classList.toggle/add/remove`, `onclick`/`onchange`/`oninput`/`onkeydown`, building HTML strings, `addEventListener`, `focus()`.

**Do:**

1. Add a "Skip" button next to "I don't know" in `drawCard()` that just calls `nextWord()`.
2. In `drawQuiz()`, also show the topic in bold.
3. In `checkWrite()`, make the comparison ignore trailing spaces of the answer (you already have `.trim()` on the input — do it on the word too).
4. Break something on purpose: rename `drawCard` to `drawCardX` in one place only, reload, and read the console error. That error-reading skill matters more than any single fact.

**Check yourself:** what's the difference between `.option` and `#content`? Why is one a class and the other an id?

### Day 5 — State, persistence and the to-do app

**Read:** `to-do.html` (the inline script, ~40 lines) and the last 60 lines of `script.js` (window/start menu/clock/recycle bin).

**Learn:** `localStorage` + `JSON.stringify`/`parse`, `setInterval`, `new Date()`, `padStart`, the event-object pattern `(event) => { if (event.key === "Enter") ... }`, `confirm()`, `alert()`, `createElement`/`appendChild`/`append`.

**Do:**

1. Make the to-do list **persist**: save the tasks array to `localStorage` on add and reload it on page load. (This is the single best exercise in the repo — it mirrors exactly what flashcards already does with `learned`.)
2. In the console on the flashcards page: `JSON.parse(localStorage.getItem("learned"))` then delete it with `localStorage.removeItem("learned")` and reload.
3. Make the to-do counter show `Tasks: 2 (1 done)` by counting `.done` items.

**Check yourself:** why does `localStorage` need `JSON` at all? What would happen to an array of objects stored without it?

### Day 6 — Data, correctness and edge cases

**Read:** `words.js` structure plus `makeOptions()`, `checkQuiz()`, `checkArticle()`, `drawRows()`.

**Learn:** the shape of the word objects, the `plural: "only plural"` sentinel, filtering before randomising, Fisher-Yates vs `.sort(() => Math.random() - 0.5)` (a known-biased shuffle), duplicate-prevention with `options.includes(word)`, case-insensitive search with `.toLowerCase().includes()`.

**Do:**

1. Count duplicates in the quiz: temporarily allow `makeOptions` to push duplicates and see what the quiz looks like. Revert.
2. Replace the shuffle with a real Fisher-Yates and confirm the quiz still works.
3. Search the dictionary for `Apfel` and then `apple` — confirm both find the row, and explain in one sentence why.
4. Find a word in `words.js` whose `de` has no article and would break `drawArticles()` if it slipped through the filter (e.g. a verb) — the filter is what saves it.

**Check yourself:** what breaks if `current` is `null` when `draw()` runs?

### Day 7 — Rebuild a piece from scratch

No reading today. **Write** one of these in a separate scratch folder, no copy-paste:

1. A "Reverse" flashcard mode (English on the front, German on the back), added as a sixth `drawX()` + a new tab — you'll touch the `titles` object, the tabs, `openMode`, `draw`, and a new draw function. This proves you understand the mode architecture.
2. Or: a "Lesson progress" bar on the dictionary page showing `learned.length / lessonWords().length` as a percentage.

Then explain the whole site out loud in 5 minutes, as if teaching someone. Anything you stumble on is what you re-read tomorrow.

## Day-by-day checklist

Tick these off as you finish them — edit this file and change `[ ]` to `[x]`, then commit.

- [ ] **Day 1 — HTML structure**
  - [ ] Read `index.html` top to bottom
  - [ ] Change the status bar to `3 objects` and the window title
  - [ ] Add a third desktop icon
  - [ ] Find the empty `#content` in DevTools and confirm JS fills it
- [ ] **Day 2 — CSS and layout**
  - [ ] Read `CSS/firststyle.css` completely
  - [ ] Recolour the taskbar
  - [ ] Double `.card`'s width and observe
  - [ ] Add a `:hover` rule to `.card`
  - [ ] See the 700px media query fire
- [ ] **Day 3 — JavaScript basics**
  - [ ] Read `script.js` lines 1–100
  - [ ] `console.log(lesson)` in `changeLesson()` and switch lessons
  - [ ] Count Lesson 2 words in the console
  - [ ] Add a 7th lesson option and explain the empty state
  - [ ] Explain `nextWord()` out loud, line by line
- [ ] **Day 4 — DOM and the five modes**
  - [ ] Read all `draw*` functions
  - [ ] Add a "Skip" button to the flashcard
  - [ ] Show the topic in bold in the quiz
  - [ ] Make `checkWrite()` ignore trailing spaces on the answer
  - [ ] Deliberately break a function name and read the console error
- [ ] **Day 5 — State and persistence**
  - [ ] Read `to-do.html`'s inline script
  - [ ] Make the to-do list persist in `localStorage`
  - [ ] Inspect and clear `localStorage` in the console
  - [ ] Show `Tasks: 2 (1 done)` by counting `.done` items
- [ ] **Day 6 — Data and edge cases**
  - [ ] Study the shape of the `words` objects
  - [ ] Replace the quiz shuffle with Fisher-Yates
  - [ ] Search the dictionary for `Apfel` and `apple`
  - [ ] Find a word that would break `drawArticles()` without the filter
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
2. What are the seven state variables in `script.js` and what does each control?
3. Which function is the single entry point for "show me a new word"?
4. Why does `lessonWords()` use `==` and not `===`?
5. Why is `learned` stored as a string in `localStorage`?
6. What does `nextButton()` have to do with the `answered` flag?
7. Where does the "selected tab" orange stripe come from — JS or CSS?
8. Why does `drawArticles()` slice `current.de` at 4 and 3?
9. What is the difference between `style.css` and `CSS/firststyle.css`, and why do they need different wallpaper paths?
10. What happens on a phone-width screen, and which single CSS rule makes it happen?

## Glossary of the terms used above

| Term | Meaning here |
|---|---|
| **DOM** | The browser's live tree of elements; `document.getElementById` and `innerHTML` manipulate it |
| **`innerHTML`** | Replaces an element's children with HTML parsed from a string |
| **state** | The variables that describe what's currently on screen |
| **render** | Turning state into DOM (the `draw*` functions) |
| **event handler** | A function run in response to a click/keypress (`onclick`, `addEventListener`) |
| **`localStorage`** | Per-origin key/value storage in the browser; strings only, survives reloads |
| **flexbox** | One-dimensional layout system; `flex: 1` means "take remaining space" |
| **absolute positioning** | Placing an element relative to its positioned ancestor using `top/left/bottom/right` |
| **media query** | CSS block applied only when a condition (viewport width) holds |
| **semicolon-free JS** | `script.js` omits most semicolons; ASI (automatic semicolon insertion) handles it — keep your own code consistent |
