# Design Document

## Overview

GhostHost is a fully client-side, single-page web application. There is no backend, build step, or bundler — the app runs directly in the browser from three files: `index.html`, `style.css`, `stories.js`, and `script.js`. All story content is embedded in `stories.js`; all interactivity is in `script.js`. Both scripts are wrapped in IIFEs and exposed only through the `window.GhostStories` object.

The design below documents the architecture, data model, and component behaviour as they exist in the current codebase.

---

## Architecture

```
Browser
│
├── index.html          — single page; holds all DOM structure
├── style.css           — all styling, animations, layout
├── stories.js          — story data + GhostStories API
│       └── window.GhostStories = { build, suggest, locations, … }
└── script.js           — UI controller; consumes GhostStories API
```

**Data flow for story generation:**

1. User fills form → `script.js` reads inputs.
2. `script.js` calls `GhostStories.build(name, place, fear, storyId?)`.
3. `stories.js` selects a story, substitutes placeholders, generates case-file data, and returns a plain JS object.
4. `script.js` renders that object into the DOM.

---

## Components and Interfaces

### 1. Story Input Form (`index.html` + `script.js`)

| Field | Element | Constraint |
|---|---|---|
| Name | `<input id="name">` | text, maxlength 30 |
| Haunted location | `<select id="place">` | 15 predefined options + "other" |
| Free-text location | `<input id="place-other">` | revealed only when "other" is selected, maxlength 50 |
| Fear level | `<select id="fear">` | values: `mild` / `scary` / `extreme` |
| Session number | `<select id="session-pick">` | "Any session (random)" or 1–15 |

Validation runs on `submit`. Empty Name or unresolved Location produces an error message rendered into `<p id="error">`.

---

### 2. Story Engine (`stories.js`)

#### Public API

```js
window.GhostStories = {
  build(name, place, fear, storyId),  // → StoryResult
  suggest(name, place),               // → SuggestionResult[3]
  locations,                          // string[] – 15 predefined location names
  count: 90,
  sessions: 15,
  perSession: 6,
  sessionOf(id)                       // → session number (1-based) for a story id
};
```

#### `build(name, place, fear, storyId?)` — returns `StoryResult`

Steps:

1. **Story selection** — `chooseStory(fear, storyId)`: if `storyId` is provided and valid, use it; otherwise gather all story indices matching `fear`, exclude `lastId`, and pick at random.
2. **Name/place normalisation** — `titleCase()` applied to both.
3. **Night times** — `nightTimes()`: start between 23:00 and 23:45, advance by 22–48 minutes for each of 6 steps.
4. **Spot generation** — `spotsFor(place)` returns the spot list for the location; the list is shuffled. Chapter *i* uses `spots[i % spots.length]`.
5. **Placeholder fill** — `fill(text, vars)` replaces `{name}`, `{place}`, `{spot}`, `{time}` using a regex substitution, then applies `sentenceCase()`.
6. **Case-file generation** — numeric fields drawn from `between(range)` using the Fear_Level range tables (see Data Model below).
7. **Endings** — all three endings filled with the vars of chapter 6.

#### `suggest(name, place)` — returns array of 3 `SuggestionResult`

For each of `["mild", "scary", "extreme"]`, picks a random story from that level (excluding `lastId`), fills title and tagline, and returns `{ id, level, title, tagline }`.

#### Location classification (`placeKind`)

Free-text locations are classified by keyword matching against the place string (lowercase):

| Keywords | Category |
|---|---|
| hostel, dorm, pg, mess | `hostel` |
| college, school, class, campus, university, lab, library | `college` |
| village, farm, forest, wood, jungle, river, field | `village` |
| home, house, flat, apartment, room | `home` |
| (anything else) | `other` |

Each category has its own spot list in `SPOTS`.

---

### 3. UI Controller (`script.js`)

Manages page state through direct DOM manipulation. No framework or virtual DOM.

**Key state variables** (module-scoped):

- `currentStory` — the last `StoryResult` returned by `GhostStories.build`.
- `currentChapter` — integer index (0-based) of the displayed chapter.
- `currentSession` — session number (1-based) currently displayed.

**Story rendering flow:**

1. `renderChapter(index)` — writes chapter title, body paragraphs, and case-file fields into their DOM targets.
2. Chapter navigation buttons update `currentChapter` and call `renderChapter`.
3. On chapter 6, endings are shown; on selection, `renderEnding(key)` fills `#ending-text`.
4. Session navigation recalculates a session-based story ID and calls `GhostStories.build` again.

**Cinema overlay flow:**

1. On story generation and on each chapter advance, `showCinema(chapterData)` populates the `#cinema` dialog and un-hides it.
2. A CSS animation sequence plays text in steps; a timer (or the Skip button) calls `hideCinema()` to remove the overlay and reveal the chapter content.

**Dark mode:**

- Toggle button `#light-toggle` switches a CSS class on `#lights`.
- When active, `#lights` is a full-screen `position: fixed` overlay with a radial-gradient spotlight that updates its `background-position` on `mousemove`.

**Export:**

- **Copy** — `navigator.clipboard.writeText(buildPlainText(currentStory))`.
- **Download** — creates a `Blob`, attaches it to a temporary `<a>` element with `download` attribute, clicks it, then revokes the object URL.

---

### 4. Atmospheric Visuals (`style.css`)

Pure CSS. No JavaScript involvement.

| Element | Technique |
|---|---|
| `.sky` | Layered radial-gradient backgrounds |
| `.moon` | Absolute-positioned `div` with glow `box-shadow` |
| `.fog`, `.mist` | `@keyframes` horizontal translate animations at different speeds |
| Background trees | `bg-trees.jpg` as `background-image` on `body` |

---

## Data Models

### `StoryResult`

```js
{
  id: number,
  session: number,         // 1-based
  sessionStory: number,    // position within session (1–6)
  level: "mild"|"scary"|"extreme",
  title: string,           // filled
  witness: string,         // title-cased name
  place: string,           // title-cased full location
  chapters: Chapter[],     // length 6
  endings: Ending[]        // length 3
}
```

### `Chapter`

```js
{
  num: number,             // 1–6
  title: string,           // filled
  paragraphs: string[],    // filled, length 3
  caseFile: CaseFile
}
```

### `CaseFile`

```js
{
  location: string,
  time: string,            // e.g. "11:41 PM"
  temperature: string,     // e.g. "-3°C drop"
  entity: string,          // filled entity name for this chapter
  witness: string,
  evp: number,
  cold: number,
  shadows: number,
  objects: number,
  activity: string,        // e.g. "72%"
  emf: number,             // 1–5
  level: string
}
```

### `Ending`

```js
{
  label: string,           // "Run", "Stay still", or "Answer"
  text: string             // filled ending paragraph
}
```

### Case-File Numeric Ranges by Fear Level

| Field | mild | scary | extreme |
|---|---|---|---|
| Temperature drop (°C) | 1–2 | 3–5 | 7–17 |
| EMF level | 1–2 | 3–4 | 5 |
| EVP voices | 1–2 | 3–5 | 5–9 |
| Cold spots | 1–2 | 3–4 | 5–8 |
| Shadow figures | 0–1 | 1–2 | 2–4 |
| Objects moved | 1–2 | 2–4 | 4–8 |
| Activity index (%) | 18–42 | 55–78 | 85–99 |

### Story Library Structure

| Property | Value |
|---|---|
| Total stories | 90 |
| Sessions | 15 |
| Stories per session | 6 |
| Stories per level | mild: 33, scary: 34, extreme: 33 (approx.) |
| Chapters per story | 6 |
| Endings per story | 3 (run, stay, answer) |
| Paragraphs per chapter | 3 |

---

## Correctness Properties

### Property 1: Placeholder elimination (Requirement 9.1)

**Type:** Property  
**Validates: Requirements 9.1**  
For every story index `i` in `STORIES` and every `(name, place)` pair from a representative input domain, calling `GhostStories.build(name, place, level, i)` SHALL produce a `StoryResult` in which no `chapter.title`, `chapter.paragraphs[j]`, `caseFile.entity`, story `title`, or `endings[k].text` contains the literal substring `{name}`, `{place}`, `{spot}`, or `{time}`.

### Property 2: Round-trip name and place preservation (Requirement 9.3)

**Type:** Round-trip property  
**Validates: Requirements 9.3**  
For all valid `name` and `place` inputs, the `StoryResult.witness` field SHALL equal `titleCase(name)` and the short location (first comma-delimited segment of `StoryResult.place`) SHALL equal `titleCase(shortPlace)`. The fill/extract cycle is consistent.

### Property 3: Night-time ordering invariant (Requirement 2.4)

**Type:** Invariant  
**Validates: Requirements 2.4**  
The 6 Night_Time values generated by `nightTimes()` SHALL be in strictly increasing chronological order, beginning after 23:00 and ending before 06:00 (the next morning).

### Property 4: Case-file values within range (Requirement 2.9)

**Type:** Invariant  
**Validates: Requirements 2.9**  
For every generated `CaseFile`, each numeric field SHALL fall within the Fear_Level range defined in the Case-File Numeric Ranges table. No value SHALL be below the minimum or above the maximum for its level.

### Property 5: Story selection excludes last story (Requirement 2.3)

**Type:** Metamorphic property  
**Validates: Requirements 2.3**  
Calling `GhostStories.build` twice in succession with the same level and no explicit `storyId` SHALL NOT return the same story `id` twice, as long as more than one story exists for that level.

### Property 6: Idempotent sentence-case (Requirement 2.8)

**Type:** Idempotence  
**Validates: Requirements 2.8**  
Applying `sentenceCase` to any already-sentence-cased string SHALL return a string equal to the input. `sentenceCase(sentenceCase(s)) === sentenceCase(s)` for all strings `s`.

---

## File Structure (Existing)

```
c:\GHOSTHOST\GHOSTHOST\
├── index.html                  — page structure, form, story display, navigation
├── style.css                   — all visual styling and animations
├── script.js                   — UI controller and DOM interaction
├── stories.js                  — story library data and GhostStories API
├── bg-trees.jpg                — background image
├── Moon_pic_hack.jpg           — moon image asset
├── terrifying-hand-silhouette-studio.jpg — welcome screen imagery
├── 01_musicforhack.wav         — background audio
├── Heartbeat_Rhythem.mp3       — heartbeat audio loop
├── New_hand-transition-seen-sound.mp3 — transition sound
├── about.html                  — about page
├── author.html                 — author page
├── info.html                   — information page
└── README.md                   — project readme
```

---

## Error Handling

| Scenario | Handling |
|---|---|
| Name field empty on submit | Display message in `<p id="error">` ("Please enter your name"); block story generation. |
| Location not selected on submit | Display message in `<p id="error">` ("Please choose a location"); block story generation. |
| "Other" location selected but free-text field empty | Display message in `<p id="error">` ("Please type your location"); block story generation. |
| Clipboard write fails | The status message area shows a brief failure notice; no crash. |
| Story library returns no matching stories for a level | `chooseStory` falls back to the full library regardless of level before picking at random. |

---

## Testing Strategy

Because GhostHost has no backend and no build toolchain, testing is done entirely in the browser or via a lightweight test runner that can load the scripts as plain JS modules.

**Unit tests** cover the pure utility functions in `stories.js`: `titleCase`, `sentenceCase`, `fill`, `nightTimes`, `between`, `pick`, `shuffle`, `placeKind`, and `spotsFor`. These functions are deterministic (except for `between`, `pick`, `shuffle` which use `Math.random`) and can be tested in isolation.

**Property-based tests** (see Correctness Properties) are most valuable for:
- Placeholder elimination (Property 1): run against all 90 story indices × a sample of name/place inputs.
- Case-file range invariant (Property 4): run hundreds of `build` calls and assert every numeric field is in range.
- Sentence-case idempotence (Property 6): generate random strings and verify double-application equals single.

**Integration tests** cover the full `GhostStories.build` call: verify that the returned `StoryResult` has the correct shape, all 6 chapters, 3 endings, and no raw placeholders.

**Manual / smoke tests** cover DOM interactions: form validation messages, chapter navigation, cinema overlay skip, dark-mode toggle, copy/download, and session navigation — these are best verified in a real browser where the DOM and clipboard APIs are available.
