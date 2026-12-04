# Requirements Document

## Introduction

GhostHost is a client-side, browser-based personalised ghost story maker. The user enters their name, a haunted location (chosen from a curated dropdown or typed freely), a fear level, and an optional session number. The app generates a 6-chapter ghost story with a paranormal case file for each chapter and three selectable endings, all rendered in the browser with no server-side component.

The story content comes from a library of 90 pre-written stories (15 sessions × 6 stories per session) distributed across three fear levels: mild, scary, and extreme. Placeholder tokens (`{name}`, `{place}`, `{spot}`, `{time}`) in every story are substituted at generation time to make the story feel personal. The app also includes atmospheric visual effects (animated fog, moonlit sky, cursor-following light), an optional dark mode, and a cinematic chapter-preview animation.

## Glossary

- **App**: The GhostHost single-page web application served from `index.html`.
- **Story_Engine**: The logic in `stories.js` and `script.js` that selects, fills, and renders stories.
- **Story_Library**: The 90 pre-written story objects stored in the `STORIES` array in `stories.js`.
- **Story**: A single narrative unit containing a title, tagline, 6 Chapter objects, and 3 Ending objects.
- **Chapter**: One of six sequential sections of a Story, each with a title, body paragraphs, and a Case_File.
- **Case_File**: The paranormal metadata panel displayed alongside each Chapter (location, time, temperature drop, entity, witness, EVP count, cold spots, shadow figures, objects moved, activity index, EMF level).
- **Ending**: One of three user-selectable concluding paragraphs for the final chapter ("Run", "Stay still", "Answer").
- **Fear_Level**: One of three intensity tiers — `mild`, `scary`, or `extreme` — that governs story selection and Case_File numeric ranges.
- **Session**: A group of 6 consecutive stories in the Story_Library (15 sessions total, numbered 1–15).
- **Placeholder**: A token (`{name}`, `{place}`, `{spot}`, `{time}`) in story text that the Story_Engine replaces with user-supplied or derived values at generation time.
- **Location**: A haunted place value. Either one of 15 predefined dropdown options (each with named sub-spots) or a free-text entry classified into a category (hostel, college, village, home, other).
- **Spot**: A specific sub-location within a Location (e.g. "the ruined gateway"), randomly drawn from the Location's spot list and used to fill `{spot}` Placeholders.
- **Night_Time**: A generated timestamp in 12-hour format (e.g. "11:41 PM") used to fill `{time}` Placeholders. Six times are generated per story, spaced 22–48 minutes apart starting after 11:00 PM.
- **Suggestion_Panel**: The "More like this" section that shows three story previews (one per Fear_Level) after a story has been generated.
- **Cinema_Overlay**: The full-screen cinematic animation shown between chapter transitions, displaying the session number, story title, chapter title, time, and witness name.
- **Dark_Mode**: An ambient lighting effect where a spotlight follows the cursor position, obscuring the rest of the screen.
- **Copy_Action**: The button that copies the full story text to the clipboard.
- **Download_Action**: The button that saves the full story text as a `.txt` file.

---

## Requirements

### Requirement 1: Story Input Form

**User Story:** As a user, I want to enter my name, a haunted location, a fear level, and an optional session number, so that the app generates a story personalised to me.

#### Acceptance Criteria

1. THE App SHALL display a form with four fields: Name (text, max 30 characters), Haunted Location (dropdown with 15 predefined options plus an "Other" option), Fear Level (select with values `mild`, `scary`, `extreme`), and Session Number (select with options "Any session (random)" or 1–15).
2. WHEN the user selects "Other" from the Haunted Location dropdown, THE App SHALL reveal a free-text input field (max 50 characters) in place of the dropdown selection.
3. WHEN the user submits the form with the Name field empty, THE App SHALL display a validation error message and SHALL NOT generate a story.
4. WHEN the user submits the form with the Haunted Location field unselected (no location chosen), THE App SHALL display a validation error message and SHALL NOT generate a story.
5. WHEN the user submits the form with the "Other" location option selected but the free-text location field empty, THE App SHALL display a validation error message and SHALL NOT generate a story.
6. WHEN the user submits a valid form, THE App SHALL hide the error message and proceed to story generation.

---

### Requirement 2: Story Generation

**User Story:** As a user, I want the app to generate a complete ghost story when I submit the form, so that I can read a personalised narrative.

#### Acceptance Criteria

1. WHEN a valid form is submitted, THE Story_Engine SHALL select one Story from the Story_Library whose `level` matches the chosen Fear_Level.
2. WHERE a specific Session Number is chosen, THE Story_Engine SHALL restrict selection to the 6 Stories belonging to that Session.
3. WHEN no Session Number is specified, THE Story_Engine SHALL select a Story at random from all Stories matching the chosen Fear_Level, excluding the most recently generated Story ID.
4. THE Story_Engine SHALL generate 6 Night_Time values per story, spaced 22–48 minutes apart, beginning between 11:00 PM and 11:45 PM.
5. THE Story_Engine SHALL select Spots by shuffling the Location's spot list and assigning them to Chapters in round-robin order.
6. THE Story_Engine SHALL substitute all Placeholders (`{name}`, `{place}`, `{spot}`, `{time}`) in every Story text field (titles, paragraphs, taglines, endings) before display.
7. THE Story_Engine SHALL apply title-case formatting to the Name and Location values before substitution.
8. THE Story_Engine SHALL apply sentence-case capitalisation to every filled paragraph and title.
9. THE Story_Engine SHALL generate numeric Case_File fields (EVP voices, cold spots, shadow figures, objects moved, activity index, temperature drop, EMF level) by drawing a random integer within the range defined for the story's Fear_Level.

---

### Requirement 3: Story Display

**User Story:** As a user, I want to read my story chapter by chapter, so that I can follow the narrative at my own pace.

#### Acceptance Criteria

1. THE App SHALL display the story starting at Chapter 1 and SHALL show one Chapter at a time.
2. THE App SHALL display a chapter label (e.g. "Chapter 1 of 6"), the story title, the chapter title, and the chapter body paragraphs for the current Chapter.
3. THE App SHALL display the Case_File alongside each Chapter, showing location, time, temperature drop, entity, witness, EVP count, cold spots, shadow figures, objects moved, activity index, and EMF level rendered as a visual bar indicator.
4. WHEN the user clicks "Next chapter", THE App SHALL advance to the next Chapter and SHALL update the case file and story body accordingly.
5. WHEN the user is on Chapter 1, THE App SHALL disable the "Previous chapter" button.
6. WHEN the user reaches Chapter 6, THE App SHALL display the three Endings and SHALL hide the "Next chapter" button.
7. WHEN the user selects an Ending, THE App SHALL display the full Ending text and SHALL mark that Ending as selected.

---

### Requirement 4: Cinema Overlay

**User Story:** As a user, I want a cinematic chapter-transition animation, so that the experience feels dramatic and immersive.

#### Acceptance Criteria

1. WHEN the story is first generated and when the user advances to a new Chapter, THE App SHALL display the Cinema_Overlay.
2. THE Cinema_Overlay SHALL show the session identifier, a "GhostHost Original" credit, the story title, the upcoming chapter title, the chapter time, and the witness name.
3. THE App SHALL hide the Cinema_Overlay and reveal the Chapter content after the animation sequence completes.
4. WHEN the Cinema_Overlay is visible, THE App SHALL provide a "Skip" button that immediately dismisses the overlay and reveals the Chapter content.

---

### Requirement 5: Session Navigation

**User Story:** As a user, I want to move between sessions without re-entering my details, so that I can continue reading new stories.

#### Acceptance Criteria

1. THE App SHALL display "Previous session" and "Next session" buttons in the story view.
2. WHEN the user clicks "Next session", THE App SHALL generate a new story from the next Session number, keeping the same Name, Location, and Fear_Level.
3. WHEN the user is on Session 1, THE App SHALL disable the "Previous session" button.
4. WHEN the user is on the last available Session, THE App SHALL disable the "Next session" button.

---

### Requirement 6: Story Export

**User Story:** As a user, I want to copy or download my story, so that I can save and share it.

#### Acceptance Criteria

1. THE App SHALL display "Copy" and "Download" buttons in the story view.
2. WHEN the user clicks "Copy", THE App SHALL write the full story text (title, all chapter titles and body paragraphs, and selected ending if any) to the system clipboard.
3. WHEN the clipboard write succeeds, THE App SHALL display a brief confirmation message.
4. WHEN the user clicks "Download", THE App SHALL create and trigger a download of a `.txt` file containing the full story text, named after the story title.

---

### Requirement 7: Suggestion Panel

**User Story:** As a user, I want to see story suggestions related to what I just read, so that I can discover other stories.

#### Acceptance Criteria

1. WHEN a story has been generated, THE App SHALL display the Suggestion_Panel with three story preview cards, one for each Fear_Level (`mild`, `scary`, `extreme`).
2. Each suggestion card SHALL display the story title and tagline filled with the current user's Name and Location.
3. WHEN the user clicks a suggestion card, THE App SHALL generate and display the corresponding story, retaining the same Name and Location.

---

### Requirement 8: Dark Mode Toggle

**User Story:** As a user, I want to toggle a dark-mode lighting effect, so that I can control the atmosphere of my reading experience.

#### Acceptance Criteria

1. THE App SHALL provide a "Dark mode" toggle button that is visible at all times.
2. WHEN dark mode is enabled, THE App SHALL render a spotlight that follows the user's cursor, leaving the surrounding area dark.
3. WHEN dark mode is disabled, THE App SHALL remove the spotlight effect and restore normal page lighting.
4. THE App SHALL initialise with dark mode enabled.
5. THE App SHALL update the toggle button label to reflect the current dark-mode state ("Dark mode: on" or "Dark mode: off").

---

### Requirement 9: Placeholder Round-Trip Consistency

**User Story:** As a developer, I want every Placeholder in story text to resolve to a non-empty, correctly-cased value, so that no raw token ever appears in the generated output.

#### Acceptance Criteria

1. FOR ALL Story objects in the Story_Library, THE Story_Engine SHALL ensure that after generation, no paragraph, title, or ending text contains the literal strings `{name}`, `{place}`, `{spot}`, or `{time}`.
2. THE Story_Engine SHALL apply sentence-case to every generated text field such that the first character of each sentence is uppercase.
3. FOR ALL valid Name and Location inputs, parsing the filled story text and re-extracting the substituted values SHALL recover the title-cased Name and the title-cased short Location name (round-trip property).

---

### Requirement 10: Atmospheric Visual Effects

**User Story:** As a user, I want the page to have animated atmospheric visuals (fog, moon, sky), so that the app feels spooky and immersive.

#### Acceptance Criteria

1. THE App SHALL display an animated sky background with a moon element and multiple fog/mist layers.
2. THE App SHALL animate fog layers continuously using CSS animations.
3. WHILE the page is loaded, THE App SHALL display the background tree imagery and atmospheric sky at all times regardless of the story state.
