# Implementation Plan

## Overview

GhostHost is an already-built, fully working client-side app. These tasks document the implementation as it exists, organised so that each task maps to a coherent slice of the codebase. No new code changes are required; this plan serves as the reference for anyone maintaining, extending, or testing the project.

---

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1", "14", "15"] },
    { "id": 1, "tasks": ["2", "3", "4"] },
    { "id": 2, "tasks": ["5"] },
    { "id": 3, "tasks": ["6", "7"] },
    { "id": 4, "tasks": ["8", "13"] },
    { "id": 5, "tasks": ["9"] },
    { "id": 6, "tasks": ["10", "12"] },
    { "id": 7, "tasks": ["11"] }
  ]
}
```

```
1 (core utilities)
│
├── 2 (location/spot)
│   └── 5 (build)
├── 3 (night-times)
│   └── 5
└── 4 (story selection)
    └── 5
        ├── 6 (suggest)
        ├── 8 (chapter display)
        │   └── 9 (chapter nav)
        │       └── 10 (cinema overlay)
        │           └── 11 (session nav)
        ├── 12 (export)
        └── 13 (suggestion panel)

7 (input form) ──► 8

14 (dark mode) — independent
15 (atmospheric visuals) — independent
```

---

## Tasks

- [ ] 1. Story Engine — core utilities (`stories.js`)
  - Implement `between(range)` to return a random integer in `[range[0], range[1]]`
  - Implement `pick(list)` to return a random element from an array
  - Implement `shuffle(list)` to return a Fisher-Yates-shuffled copy
  - Implement `titleCase(s)` to capitalise the first letter of every word
  - Implement `sentenceCase(text)` to capitalise the start of every sentence
  - Implement `fill(text, vars)` to replace `{name}`, `{place}`, `{spot}`, `{time}` placeholders and apply `sentenceCase`
  - **Files:** `stories.js`
  - **Requirements:** 2.6, 2.7, 2.8

- [ ] 2. Story Engine — location and spot resolution (`stories.js`)
  - Define `LOCATIONS` array with 15 predefined haunted locations and their spot lists
  - Define `SPOTS` map with spot lists for free-text location categories (`hostel`, `college`, `village`, `home`, `other`)
  - Implement `placeKind(place)` to classify a free-text location into one of the five categories via keyword matching
  - Implement `spotsFor(place)` to return the correct spot list for predefined or free-text locations
  - **Files:** `stories.js`
  - **Requirements:** 2.5, 1.2

- [ ] 3. Story Engine — night-time generation (`stories.js`)
  - Implement `nightTimes()` to generate 6 timestamps in 12-hour format, starting between 23:00 and 23:45, advancing by 22–48 minutes per step
  - **Files:** `stories.js`
  - **Requirements:** 2.4

- [ ] 4. Story Engine — story selection (`stories.js`)
  - Define `STORIES` array containing all 90 story objects with `level`, `title`, `tagline`, `chapters`, and `endings`
  - Implement `chooseStory(level, storyId)` to select a story by explicit ID or by random pick within the level, excluding the last generated ID
  - **Files:** `stories.js`
  - **Requirements:** 2.1, 2.2, 2.3

- [ ] 5. Story Engine — `build` function (`stories.js`)
  - Implement `build(name, place, fear, storyId)` combining story selection, normalisation, night-time generation, spot assignment, placeholder fill, and case-file numeric generation
  - Expose `build` on `window.GhostStories`
  - **Files:** `stories.js`
  - **Requirements:** 2.1–2.9

- [ ] 6. Story Engine — `suggest` function (`stories.js`)
  - Implement `suggest(name, place)` to return 3 suggestion objects (one per fear level) with filled title and tagline
  - Expose `suggest` on `window.GhostStories`
  - **Files:** `stories.js`
  - **Requirements:** 7.1, 7.2

- [ ] 7. Input form — markup and validation (`index.html`, `script.js`)
  - Add Name input (text, maxlength 30), Location dropdown (15 options + "other"), free-text location input (hidden by default, maxlength 50), Fear Level select, and Session Number select to the form
  - On "other" selection, reveal the free-text location input
  - On form submit, validate that Name is non-empty and a Location is resolved; display error message and block generation on failure
  - **Files:** `index.html`, `script.js`
  - **Requirements:** 1.1, 1.2, 1.3, 1.4, 1.5, 1.6

- [ ] 8. Story rendering — chapter display (`script.js`, `index.html`)
  - On valid form submit, call `GhostStories.build` and store the result
  - Render Chapter 1: chapter label, story title, chapter title, body paragraphs
  - Render the Case_File panel with all fields and the EMF bar indicator
  - **Files:** `script.js`, `index.html`
  - **Requirements:** 3.1, 3.2, 3.3

- [ ] 9. Story rendering — chapter navigation (`script.js`)
  - Wire "Previous chapter" and "Next chapter" buttons to decrement/increment chapter index and re-render
  - Disable "Previous chapter" when on Chapter 1
  - On Chapter 6, hide "Next chapter" and show the three Ending buttons
  - On Ending selection, display the full ending text
  - **Files:** `script.js`
  - **Requirements:** 3.4, 3.5, 3.6, 3.7

- [ ] 10. Cinema overlay (`script.js`, `index.html`)
  - Build the `#cinema` dialog with session, credit, title, chapter, time, and witness fields
  - Show the overlay on initial story generation and on each chapter advance; populate fields from the current chapter data
  - Animate text appearance in sequence; hide the overlay after completion or on "Skip" click
  - **Files:** `script.js`, `index.html`
  - **Requirements:** 4.1, 4.2, 4.3, 4.4

- [ ] 11. Session navigation (`script.js`)
  - Wire "Previous session" and "Next session" buttons to re-call `GhostStories.build` with the adjacent session, retaining name, place, and fear level
  - Disable "Previous session" on Session 1 and "Next session" on the last session
  - **Files:** `script.js`
  - **Requirements:** 5.1, 5.2, 5.3, 5.4

- [ ] 12. Story export — copy and download (`script.js`)
  - Implement `buildPlainText(story)` to assemble all chapter titles, paragraphs, and the selected ending into a plain-text string
  - Wire "Copy" button to `navigator.clipboard.writeText`; show confirmation or failure in `#status`
  - Wire "Download" button to create a Blob, attach it to a temporary `<a>` element, trigger the download, and revoke the object URL
  - **Files:** `script.js`
  - **Requirements:** 6.1, 6.2, 6.3, 6.4

- [ ] 13. Suggestion panel (`script.js`, `index.html`)
  - After story generation, call `GhostStories.suggest` and render three suggestion cards in `#more-list`
  - Each card shows the filled story title and tagline
  - Clicking a card calls `GhostStories.build` with the suggestion's story ID and renders the result
  - **Files:** `script.js`, `index.html`
  - **Requirements:** 7.1, 7.2, 7.3

- [ ] 14. Dark mode toggle (`script.js`, `index.html`, `style.css`)
  - Add `#light-toggle` button that toggles a CSS class controlling the `#lights` overlay
  - On `mousemove`, update the radial-gradient `background-position` to follow the cursor
  - Initialise dark mode as enabled; update `#light-label` text to reflect state
  - **Files:** `script.js`, `index.html`, `style.css`
  - **Requirements:** 8.1, 8.2, 8.3, 8.4, 8.5

- [ ] 15. Atmospheric visuals (`style.css`, `index.html`)
  - Add `.sky`, `.moon`, `.fog`, `.mist`, and `.haze` elements in markup
  - Animate fog and mist layers with CSS `@keyframes` horizontal translations at varied speeds and opacities
  - Apply `bg-trees.jpg` as `body` background image
  - **Files:** `style.css`, `index.html`
  - **Requirements:** 10.1, 10.2, 10.3

---

## Notes

- All tasks map to code that already exists in the repository. This plan is documentation-first rather than change-first.
- Task 4 implicitly includes the full 90-story `STORIES` array in `stories.js`. Because the array is embedded data rather than logic, it has no sub-steps but is the largest single artefact in the codebase by line count.
- Tasks 14 and 15 have no dependencies on the story engine and can be verified independently in the browser.
- The `suggest` function (Task 6) depends on `lastId` being set by a prior `build` call; tests that call `suggest` in isolation should be aware that it excludes `lastId = -1` by default, meaning all stories are eligible on first call.
- The `nightTimes` function (Task 3) uses `Math.random`; property-based tests should run it many times to verify the ordering invariant statistically.
