/* GhostHost story engine
   - 100 different stories (33 mild, 34 scary, 33 extreme), each with 6 chapters and 3 endings.
   - The story data is at the bottom of this file (var STORIES).
   - Placeholders in the text: {name} {place} {spot} {time}                              */
(function () {
  "use strict";

  /* ---------- Haunted locations (dropdown) ---------- */
  var LOCATIONS = [
    { value: "Bhangarh Fort, Rajasthan",          spots: ["the ruined gateway", "the old temple steps", "the broken palace wall", "the empty marketplace ruins", "the dark courtyard", "the crumbling stairway"] },
    { value: "Kuldhara Village, Rajasthan",       spots: ["the abandoned lane", "the empty stone houses", "the old village well", "the silent temple", "the dusty courtyard", "the crumbling rooftops"] },
    { value: "Dow Hill, West Bengal",             spots: ["the pine forest path", "the foggy hill road", "the old school corridor", "the dark ridge", "the misty bend", "the wooden stairway"] },
    { value: "Dumas Beach, Gujarat",              spots: ["the dark shoreline", "the black sand", "the empty beach road", "the old casuarina grove", "the tide line", "the wet sand dunes"] },
    { value: "Lambi Dehar Mines, Uttarakhand",    spots: ["the mine entrance", "the flooded tunnel", "the rusted rail track", "the dark shaft", "the collapsed gallery", "the foggy slope"] },
    { value: "Shaniwar Wada, Maharashtra",        spots: ["the great stone gate", "the empty palace hall", "the old fountain", "the high stone wall", "the dark rampart", "the silent courtyard"] },
    { value: "GP Block, Uttar Pradesh",           spots: ["the long corridor", "the dusty verandah", "the old staircase", "the shuttered room", "the cracked terrace", "the overgrown lawn"] },
    { value: "Agrasen Ki Baoli, Delhi",           spots: ["the deep stone steps", "the echoing arches", "the dry stepwell", "the lowest landing", "the dark stone niches", "the long stairway down"] },
    { value: "Jatinga, Assam",                    spots: ["the misty ridge road", "the bamboo path", "the foggy hillside", "the dark village path", "the old tea garden track", "the silent bird-watching hill"] },
    { value: "National Library, Kolkata",         spots: ["the library stacks", "the reading hall", "the long gallery", "the marble staircase", "the locked archive", "the dark corridor"] },
    { value: "Ramoji Film City, Telangana",       spots: ["the empty film set", "the dark studio", "the abandoned street set", "the costume store", "the long backstage corridor", "the lighting gantry"] },
    { value: "Brij Raj Bhavan Palace, Rajasthan", spots: ["the palace veranda", "the grand staircase", "the old ballroom", "the dark gallery", "the shuttered balcony", "the long corridor"] },
    { value: "Three Kings Church, Goa",           spots: ["the stone nave", "the bell tower", "the dim altar", "the old churchyard", "the creaking pews", "the narrow vestry"] },
    { value: "Savoy Hotel, Uttarakhand",          spots: ["the grand lobby", "the dusty ballroom", "the long guest corridor", "the locked room", "the old staircase", "the shuttered dining hall"] },
    { value: "Malcha Mahal, Delhi",               spots: ["the ruined hall", "the overgrown forest path", "the broken archway", "the dark chambers", "the crumbling roof", "the empty courtyard"] }
  ];

  /* Nooks for a place the user types themselves ("Other") */
  var SPOTS = {
    hostel:  ["the long corridor", "the warden's locked gate", "the dark stairwell", "the water tank room", "the empty common room", "the dim washroom"],
    college: ["the empty lab", "the library stacks", "the dark classroom", "the old staircase", "the silent auditorium", "the last bench"],
    village: ["the old well", "the banyan tree", "the empty fields", "the broken bridge", "the dark crossroad", "the abandoned temple"],
    home:    ["the attic", "the staircase", "the locked store room", "the balcony", "the dark kitchen", "the empty bedroom"],
    other:   ["the hallway", "the cellar door", "the basement", "the empty road", "the dark corner", "the broken gate"]
  };

  var TEMP_DROP = { mild: [1, 2], scary: [3, 5], extreme: [7, 17] };
  var EMF_LEVEL = { mild: [1, 2], scary: [3, 4], extreme: [5, 5] };
  var EVP_VOICES    = { mild: [1, 2],   scary: [3, 5],   extreme: [5, 9] };
  var COLD_SPOTS    = { mild: [1, 2],   scary: [3, 4],   extreme: [5, 8] };
  var SHADOW_FIGS   = { mild: [0, 1],   scary: [1, 2],   extreme: [2, 4] };
  var OBJECTS_MOVED = { mild: [1, 2],   scary: [2, 4],   extreme: [4, 8] };
  var ACTIVITY      = { mild: [18, 42], scary: [55, 78], extreme: [85, 99] };

  var ENDING_LABELS = { run: "Run", stay: "Stay still", answer: "Answer" };

  var SUGGEST_TAGLINES = {
    mild: "Soft whispers. Gentle chills.",
    scary: "Cold hands. Long shadows.",
    extreme: "No lights. No mercy."
  };

  var lastId = -1;

  function between(range) {
    return range[0] + Math.floor(Math.random() * (range[1] - range[0] + 1));
  }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function placeKind(place) {
    var p = place.toLowerCase();
    if (/hostel|dorm|\bpg\b|mess/.test(p)) return "hostel";
    if (/college|school|class|campus|university|lab|library/.test(p)) return "college";
    if (/village|farm|forest|wood|jungle|river|field/.test(p)) return "village";
    if (/home|house|flat|apartment|room/.test(p)) return "home";
    return "other";
  }

  function spotsFor(place) {
    for (var i = 0; i < LOCATIONS.length; i++) {
      if (LOCATIONS[i].value === place) return LOCATIONS[i].spots;
    }
    return SPOTS[placeKind(place)];
  }

  function titleCase(s) {
    return s.replace(/(^|\s)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }

  // Capitalise the start of the text and of every sentence.
  function sentenceCase(text) {
    return text
      .replace(/^(\s*["“]?)([a-z])/, function (m, a, b) { return a + b.toUpperCase(); })
      .replace(/([.!?]["”']?\s+["“]?)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); })
      .replace(/(\s["“])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }

  function fill(text, vars) {
    return sentenceCase(text.replace(/\{(name|place|spot|time)\}/g, function (match, key) {
      return vars[key];
    }));
  }

  // Six increasing times for one night, e.g. 11:41 PM ... 3:33 AM
  function nightTimes() {
    var mins = 23 * 60 + between([0, 45]);
    var out = [];
    for (var i = 0; i < 6; i++) {
      var m = mins % 1440;
      var h24 = Math.floor(m / 60), mm = m % 60;
      var h12 = h24 % 12 === 0 ? 12 : h24 % 12;
      out.push(h12 + ":" + (mm < 10 ? "0" : "") + mm + (h24 < 12 ? " AM" : " PM"));
      mins += between([22, 48]);
    }
    return out;
  }

  var PER_SESSION = 6;
  function sessionOf(id) { return Math.floor(id / PER_SESSION) + 1; }

  function chooseStory(level, storyId) {
    if (typeof storyId === "number" && STORIES[storyId]) return storyId;
    var ids = [];
    STORIES.forEach(function (s, i) { if (s.level === level) ids.push(i); });
    if (!ids.length) ids = STORIES.map(function (s, i) { return i; });
    var pool = ids.filter(function (i) { return i !== lastId; });
    return pick(pool.length ? pool : ids);
  }

  function suggest(name, place) {
    var shortPlace = place.split(",")[0].trim();
    var vars = { name: name, place: shortPlace, spot: "", time: "" };
    return ["mild", "scary", "extreme"].map(function (level) {
      var ids = [];
      STORIES.forEach(function (s, i) { if (s.level === level && i !== lastId) ids.push(i); });
      var id = pick(ids);
      var s = STORIES[id];
      return {
        id: id,
        level: level,
        title: fill(s.title, vars),
        tagline: fill(s.tagline || SUGGEST_TAGLINES[level], vars)
      };
    });
  }

  function build(name, place, fear, storyId) {
    var level = SUGGEST_TAGLINES[fear] ? fear : "scary";
    name = titleCase(name);
    place = titleCase(place);
    var shortPlace = place.split(",")[0].trim();

    var id = chooseStory(level, storyId);
    lastId = id;
    var story = STORIES[id];
    level = story.level;

    var times = nightTimes();
    var spots = shuffle(spotsFor(place));

    function varsFor(i) {
      return { name: name, place: shortPlace, spot: spots[i % spots.length], time: times[i] };
    }

    var chapters = story.chapters.map(function (c, i) {
      var v = varsFor(i);
      return {
        num: i + 1,
        title: fill(c.title, v),
        paragraphs: c.p.map(function (t) { return fill(t, v); }),
        caseFile: {
          location: place,
          time: times[i],
          temperature: "-" + between(TEMP_DROP[level]) + "°C drop",
          entity: fill(c.entity, v),
          witness: name,
          evp: between(EVP_VOICES[level]),
          cold: between(COLD_SPOTS[level]),
          shadows: between(SHADOW_FIGS[level]),
          objects: between(OBJECTS_MOVED[level]),
          activity: between(ACTIVITY[level]) + "%",
          emf: between(EMF_LEVEL[level]),
          level: level
        }
      };
    });

    var last = varsFor(5);
    var endings = ["run", "stay", "answer"].map(function (k) {
      return { label: ENDING_LABELS[k], text: fill(story.endings[k], last) };
    });

    return {
      id: id,
      session: sessionOf(id),
      sessionStory: (id % PER_SESSION) + 1,
      level: level,
      title: fill(story.title, { name: name, place: shortPlace, spot: "", time: "" }),
      witness: name,
      place: place,
      chapters: chapters,
      endings: endings
    };
  }

  window.GhostStories = {
    build: build,
    suggest: suggest,
    locations: LOCATIONS.map(function (l) { return l.value; }),
    count: 90,
    sessions: 15,
    perSession: 6,
    sessionOf: sessionOf
  };

  /* ===================== STORY DATA (90 stories = 15 sessions x 6 stories) ===================== */

  var STORIES = [
 {
  "level": "mild",
  "title": "The Clock That Waited for {name}",
  "tagline": "Every clock at {place} stopped together.",
  "chapters": [
   {
    "title": "The Hour That Would Not Move",
    "entity": "Unseen watcher",
    "p": [
     "{name} could not sleep, so at {time} they wandered through {place} with a mug of tea going cold in their hands. Everyone else seemed to be dreaming or gone. The quiet felt soft and padded, like snow, and {name} was almost enjoying it.",
     "Near {spot} hung an old wall clock, round-faced and brass-rimmed, which {name} had passed a hundred times without really looking. Tonight its hands pointed to ten past four, and its second hand sat perfectly still, as if holding its breath.",
     "That was not the odd part. The odd part was that {name}'s phone, their wristwatch and the little clock on the microwave all agreed with it. Every clock at {place} had stopped at the same minute, and the air smelled faintly of machine oil."
    ]
   },
   {
    "title": "A Tick Out of Nowhere",
    "entity": "The ticking",
    "p": [
     "{name} stood very still and listened. Under the silence there was a single tick, dry and delicate, like a fingernail tapping glass. It came once, then a long pause, then once more. It did not seem to come from any clock at all.",
     "{name} followed it back toward {spot}. The ticking moved ahead, always one corner in front of them, patient as a guide leading a guest to a table. Whenever {name} hesitated, it paused too, as though checking that they were still coming.",
     "At the last turning {name} found a tiny brass key lying on the floor, warm as if someone had just been holding it. Its handle was worn smooth by years of thumbs. Beside it the tick came again, softer, almost hopeful."
    ]
   },
   {
    "title": "The Key That Fit",
    "entity": "The Clock Winder",
    "p": [
     "Back at the old clock, {name} noticed a keyhole in the dial that they had never seen before. The brass key fit it like a handshake. {name} hesitated, felt faintly foolish, then turned it once. The hands shivered but did not move.",
     "Behind {name}, a chair scraped. In the gloss of the clock's glass a shape was standing, thin and stooped, in a long apron with pockets full of tiny screwdrivers. It had a face like folded paper, and it was looking at {name} with enormous relief.",
     "It did not speak, but the ticking became a kind of language. It said, very gently, that it had wound every clock here for forty years, that it had never once let the time run down, and that it was so tired of watching the hands stand still."
    ]
   },
   {
    "title": "The Appointment",
    "entity": "The Clockmaker",
    "p": [
     "Slowly, the story came together, told in ticks and in the shapes the figure made with its hands. Long ago it had promised someone a repaired pocket watch by that exact minute. A visitor had come to collect it, and the clockmaker had stepped out for a moment.",
     "The visitor never returned, and neither did the clockmaker, not in any way that counted. Since then, each night at ten past four, every clock in {place} had stopped, because the clockmaker could not bear to let the hour pass without keeping the promise.",
     "From its apron the figure drew a small silver watch, gleaming and wound tight, and held it out toward {name} on an open palm. {name} could see its hands were trembling. It looked like a small, plain thing to wait so long for."
    ]
   },
   {
    "title": "The Watch Begins to Run",
    "entity": "The Clockmaker",
    "p": [
     "{name} took the watch. It was warm and surprisingly heavy, with a faint engraving on the back worn nearly smooth. Inside it something fluttered, a heartbeat of springs. The clockmaker leaned closer, and the room smelled sharply of oil and brass and old wood.",
     "All around {place}, quietly, clocks began to creak. A chime stirred in {spot}. Somewhere a pendulum swung once, twice, as if remembering how. The figure's outline went thin and shimmery, as though the hours it had held back were pressing in all at once.",
     "The clockmaker pointed at the watch, then at the door, then at {name}. The meaning was plain. Someone should carry the watch out into the morning, and someone should say the words of delivery. The figure waited, hand outstretched, asking without any voice at all."
    ]
   },
   {
    "title": "Ten Past Four, Again",
    "entity": "The Waiting Hour",
    "p": [
     "The watch ticked in {name}'s palm, a small brave sound. Every clock in {place} held on the edge of moving, trembling like a held note. The clockmaker stood perfectly still beside the brass-rimmed dial, hands folded, eyes bright and frightened and full of hope.",
     "Outside, the first grey of dawn was still a long way off, but the minute was waiting. {name} understood that it could end here, this very second, or that it could go on for another forty years. And the choice was one {name} could not hand to anybody else.",
     "{name} drew a slow breath. The figure leaned in, very slightly. It seemed to be waiting for some small sign, a step backward, a held stillness, or a few words. The ticking in the room had gone quiet to listen. {name} had to decide."
    ]
   }
  ],
  "endings": {
   "run": "{name} bolted, watch and all, out into the cold. Behind them every clock in {place} chimed the moment their feet left the floor, a great joyful tumble of bells. At the door {name} glanced back and saw only an empty apron on a hook, swaying. The watch kept perfect time in their pocket for years.",
   "stay": "{name} stood motionless and let the silence stretch. The clockmaker sighed, almost fondly, and lifted the watch from {name}'s hand, winding it one last time. As dawn reached the windows every clock in {place} began to tick together, and the figure folded into the light like a page turning.",
   "answer": "\"Ten past four,\" {name} said, clearly, \"and your watch is ready.\" The clockmaker bowed so deeply its apron touched the floor. Then it tipped an imaginary hat and was gone. At dawn the clocks all ran, and on the dial near {spot} a new second hand ticked forward, gleaming and grateful."
  }
 },
 {
  "level": "mild",
  "title": "Developing {name}",
  "tagline": "The photographs were still wet.",
  "chapters": [
   {
    "title": "A Smell of Vinegar",
    "entity": "Unseen watcher",
    "p": [
     "{name} had come back to {place} late, after everyone else had settled, and now stood restless at {time}, unable to go to bed. A sharp sour smell hung in the air, like vinegar and something chemical, which was strange because nobody here did anything like that.",
     "The smell was strongest near {spot}. There, on a shelf nobody ever dusted, sat an old folding camera with a leather bellows, its lens clouded like an old man's eye. {name} picked it up and felt the weight of a story inside it.",
     "On the floor beneath the shelf lay a single strip of glossy paper, curled at the edges, as if it had slid out from somewhere. {name} turned it over. It was blank and white and damp, and the smell made {name}'s nose prickle."
    ]
   },
   {
    "title": "The Image Rises",
    "entity": "The Darkroom Smell",
    "p": [
     "As {name} watched, grey shadows began to bloom on the paper, slow as breath on a cold window. Edges first, then shapes. It was a photograph developing in plain air, with no tray and no red lamp, only the quiet hum of {place} at night.",
     "It showed {spot}, taken from the exact place {name} was standing, and {name} was in the picture, holding the camera, mouth a little open. The photograph was still wet. It had to have been taken seconds ago, by someone standing right behind {name}.",
     "{name} turned slowly. Nobody was there. But a soft click answered from the air, the unmistakable sound of a shutter, and behind it a faint pleased breath, as if someone had finally caught a good light after a very long wait."
    ]
   },
   {
    "title": "More Pictures Than There Should Be",
    "entity": "The Photographer",
    "p": [
     "All night the camera clicked, and prints appeared in unexpected places. One on the stairs showed {name} yawning. One tucked under a door showed {name} laughing at something offscreen. Each was crisp and slightly golden, in a style from decades back.",
     "{name} began to feel not frightened but studied, in the kindest way. The photographer took care over each frame, shifting the light, waiting for the right moment. Between clicks there was a gentle murmur, like a person talking encouragingly to a shy subject.",
     "Then a print dropped from the shadows into {name}'s hands that was different. It showed {place} from the very same spot, but empty of people, and filled instead with dozens of faces, blurred and smiling, pressed together like guests at a wedding."
    ]
   },
   {
    "title": "The Faces on the Wall",
    "entity": "The Photographer",
    "p": [
     "The truth arrived in pieces. The photographer had been the one who recorded everybody who ever lived or studied or visited {place}, year after year, always standing behind the lens and never in the frame. Every face on the wall had been taken by the same hands.",
     "When the photographer's own time ended, nobody thought to take the photographer's picture. There was no portrait anywhere, no name under a frame. The camera had been left on the shelf, and the photographer had stayed beside it, still working, still hoping for one last portrait to be turned around.",
     "{name} realised the odd stillness in the room was not menace but bashfulness. The photographer had spent a whole lifetime making others feel seen and had never once been seen. A faint shape hovered by the shelf, shoulders hunched, gripping the leather strap of the camera as if embarrassed."
    ]
   },
   {
    "title": "The Tripod Stands Empty",
    "entity": "The Cameraless Photographer",
    "p": [
     "Near {spot} a tripod unfolded itself, its three legs finding the floor with soft taps. A cloth hood, patched and brown, hung from it. A pair of dark, shy eyes looked out from beneath, then ducked away again, embarrassed to be noticed so openly.",
     "{name} still held the old folding camera. It felt warmer than before, and the cloudy lens had cleared to a perfect small circle of black. The shutter release sat under {name}'s thumb. The light in the room was soft, golden and perfect for a portrait.",
     "The photographer stepped out from behind the tripod, thin as a smudge of charcoal, then stopped as if waiting for permission. It lifted a hand toward the camera, palms open, and gave a small, hopeful nod that anyone could have understood."
    ]
   },
   {
    "title": "Hold Still",
    "entity": "A Face Waiting to Be Taken",
    "p": [
     "The photographer stood perfectly framed in the lens, a pale outline with a nervous half smile. Every print in the room had turned to face them, curling gently like leaves toward the sun. The smell of vinegar had softened into something that smelled almost of tea.",
     "All the pictures taken in the dark were already in {name}'s pockets, dry and warm. {name} could turn away from this and leave the old camera on its shelf, or stay frozen in the quiet and let the photographer take another, or press the shutter.",
     "The moment hung there, tender and trembling. {name} felt the little button under their thumb, and the whole night seemed to hold still, in the way that people do for the instant before a photograph, when time is almost ready to remember something."
    ]
   }
  ],
  "endings": {
   "run": "{name} hurried away with the prints stuffed in their pockets and did not look back until daylight. At breakfast every photograph had turned to a plain blank white. All except one, tucked inside {name}'s sleeve, showing a smiling stranger behind a tripod, waving. {name} never learned who took it.",
   "stay": "{name} held perfectly still. The photographer, astonished, took the camera and slowly pressed the shutter on {name}, then on the room, then on the dawn creeping through the window. When {name} looked up, only the tripod remained, and on the shelf one neat frame, with a signature in the corner.",
   "answer": "\"Smile,\" {name} whispered, and pressed the button. The shutter clicked, and light bloomed warm and white. The print slid out already dry. In it the photographer stood proud and beaming, finally in the frame. By dawn the picture hung near {spot}, and nobody at {place} ever took it down."
  }
 },
 {
  "level": "mild",
  "title": "The Missing Note",
  "tagline": "The tune stopped one note too early.",
  "chapters": [
   {
    "title": "Three Notes in the Dark",
    "entity": "Unseen watcher",
    "p": [
     "{name} was lying awake at {place} at {time}, thinking about nothing in particular, when a tiny tune drifted in from somewhere beyond the walls. It was three notes, bright and tinny, climbing like someone going up a small staircase.",
     "Then the tune simply stopped, leaving {name} waiting on the top step with their foot lifted. It felt rude, like a story cut off mid-sentence. After a long moment the three notes came again, and again stopped in exactly the same place.",
     "{name} got up and followed the sound toward {spot}. The notes grew louder, and somehow lonelier, the way a lit window looks lonelier at night. Every time the tune reached its third note it hung in the air like a question without an answer."
    ]
   },
   {
    "title": "The Box in the Dust",
    "entity": "The Music Box",
    "p": [
     "In a corner near {spot} sat a small wooden box with a hand-painted lid, so faded that the flowers on it were mere suggestions of colour. Its brass key was turning by itself, slowly, as though a thumb were winding it.",
     "{name} lifted the lid and the little comb inside rippled, each tiny tooth singing its note. Three notes, then silence, then a faint scratch, the sound of the mechanism reaching for a note that was not there. One tooth of the comb was missing.",
     "{name} touched the gap where the missing tooth should have been. The metal was cold, but the air around the box turned warm and smelled faintly of lavender soap and a clean cotton blanket, the smell of someone who tucks in a child at night."
    ]
   },
   {
    "title": "A Hum from the Corner",
    "entity": "The Lullaby",
    "p": [
     "From somewhere nearby came a humming. It was low, a little rough, and entirely tuneless except for exactly the three notes the box played. Whoever hummed had a voice worn smooth by years, and kept trying to climb past the third note and failing.",
     "{name} sat down on the floor with the box in their lap, and the humming sat down too, a gentle weight on the air beside them. A cold hand-shaped patch of warmth rested against {name}'s shoulder, as light as a shawl.",
     "The box began to play again, and this time the humming sang along, hopeful, braver. At the third note there was a tiny gasp, the sound of someone who had come so close to remembering something that the effort made them dizzy."
    ]
   },
   {
    "title": "What the Song Was For",
    "entity": "The Lullaby Keeper",
    "p": [
     "Gradually {name} understood. The song was a lullaby, written long ago by a person who worked at {place} for a family far from home. It was meant for one small, wakeful child, and it had always ended in a fourth note, soft and low, like a door closing gently.",
     "The tune had been scratched into the box when that child grew up and moved away. But the song's author, old and forgetful, had never written the last note down, and the one tooth that played it had broken long before anyone noticed.",
     "Ever since, the humming had been trying to find the ending. Every night it climbed up the little staircase of three notes, reached for the fourth, and found only air. The ghost was not frightening, only a stubborn, patient grandparent of a sound, who would not give up on a goodnight."
    ]
   },
   {
    "title": "The Fourth Step",
    "entity": "The Lullaby Keeper",
    "p": [
     "The humming drew closer, its breath fluttering against {name}'s ear. The box played its three notes once more, slowly, as if offering them like a hand to be held. In the stillness around {spot}, {name} could almost hear the next note waiting to be born.",
     "A faint shape gathered behind the box, hunched like someone leaning over a cot, one hand tracing the air where a tiny sleeper might lie. It was old and kind and very tired. Its eyes did not look at {name} but at the broken comb.",
     "{name} realised the tune was somehow already inside them, as though the box had been teaching it all night. The fourth note was a low, soft one. {name} could feel exactly where it lived in the throat, waiting only for a breath to carry it."
    ]
   },
   {
    "title": "Almost Goodnight",
    "entity": "The Lullaby Keeper",
    "p": [
     "The box played its three notes again, and the whole of {place} seemed to lean in. The shape bent lower over the tiny comb, shoulders trembling, hands folded, so close to the end of a song it had been singing for longer than anyone could count.",
     "Outside, a pale line of dawn was gathering, thin as a pencil mark on the sky. If the lullaby was ever going to be finished, the time was now. If not, the night would end the way every night had ended, with a note missing and an old voice sighing.",
     "{name} looked at the music box, at the figure, at the open door of {spot} where the dark was beginning to thin. Three notes had been played. The fourth was waiting. The stillness felt like an invitation, and also like a held breath, and {name} had to choose."
    ]
   }
  ],
  "endings": {
   "run": "{name} fled, hands over their ears, and ran until the dawn air cooled their face. Behind them the box played its three notes one last time. Then, from far away, came a tiny, wistful fourth note, almost like a sigh of thanks, though {name} never learned who had finally sung it.",
   "stay": "{name} sat perfectly still and let the humming wash over them. As dawn rose, the old voice found its own fourth note at last, low and soft, and the box clicked closed. When {name} looked down, the broken comb held a new, shining tooth, and the whole room smelled of lavender.",
   "answer": "{name} drew a breath and hummed the fourth note, low and soft as a closing door. The box sighed and the song was whole. The warm hand lifted from {name}'s shoulder in a gentle pat. By dawn, the music box was silent, finished, and at {place} nobody ever heard the lullaby again."
  }
 },
 {
  "level": "mild",
  "title": "The Diary With Two Handwritings",
  "tagline": "Someone answered {name} in the margins.",
  "chapters": [
   {
    "title": "A Book Behind the Shelf",
    "entity": "Unseen watcher",
    "p": [
     "At {time}, bored and unable to sleep, {name} pulled a loose board away from near {spot} at {place} and found a small cloth-bound notebook, flat and dry, its corners softened by decades of waiting. A smell of orange peel rose from the pages.",
     "It was a diary. The first entries were bright, written in round, hopeful handwriting about exams, about homesickness, about a favourite tea shop. The writer had clearly been a student here once, someone young and funny, with a talent for noticing small things.",
     "{name} sat on the floor and read for an hour, smiling at the jokes. Then the entries grew shorter, and the last page was blank except for a date and three words, \"I am still...\" The sentence trailed off into a tiny ink blot."
    ]
   },
   {
    "title": "A Pen Where No Pen Was",
    "entity": "The Margin Writer",
    "p": [
     "{name} closed the diary, and when they opened it again, one of the old entries had a new line in its margin. The ink was blue-black and still wet. It said, in neat, careful letters, \"Hello. You read my jokes. Did you laugh?\"",
     "{name} looked around the empty room, heart bumping, and then, because it felt rude not to answer, took out a pen and wrote beneath it, \"A little, yes. The one about the tea was good.\" The page seemed to sigh.",
     "The reply appeared in seconds, handwriting slanting with delight. \"That was my best one!\" it said. {name} felt oddly warm. It was the smallest, politest haunting imaginable, a conversation in the gap between two lives, carried out in the margins of a diary."
    ]
   },
   {
    "title": "Two Handwritings",
    "entity": "The Diary Writer",
    "p": [
     "All through the small hours the diary and {name} wrote back and forth. The writer asked about the building, about the weather, about whether the tea shop was still open. {name} answered, and with each exchange the room seemed to lighten, as though sunlight were slowly arriving.",
     "Their handwritings began to mingle. {name} noticed that some of their own loops and tails were curling in the writer's style, as if the diary were lending a little of its voice. It was not frightening, only strangely intimate, like sharing a coat in the rain.",
     "A new line appeared, slower than the others. \"I am so glad someone found this. I thought it would stay behind the board forever. I did not finish what I wanted to write, and I never could think how the sentence ended.\""
    ]
   },
   {
    "title": "The Sentence Left Open",
    "entity": "The Student of Long Ago",
    "p": [
     "Gradually the writer told the story in the margins. They had been one of the first students at {place}, far from home and often lonely. The diary became their friend, someone to tell everything to. In their final term they had fallen ill, quietly, and left in a hurry.",
     "They never wrote the ending to that last sentence, \"I am still...\" Maybe they meant to write \"hopeful\" or \"here.\" The diary had been shoved behind the board during that rushed departure, and the unfinished sentence had hung over this place ever since.",
     "{name} read it all, and a lump formed in their throat. Whoever this was, they had not wanted anything dramatic or grand. They only wanted someone to read the diary, to laugh at the jokes, and to know that a young person had once lived here and been happy."
    ]
   },
   {
    "title": "A Pen That Hovers",
    "entity": "The Student of Long Ago",
    "p": [
     "In the air above the page a faint blue-black pen floated, held by something just visible, a shimmer in the shape of a hand with ink on the thumb. It hovered beside the unfinished sentence, trembling, as if the writer had finally come back to that very line.",
     "The room around {spot} was quiet in a held-breath way. Down the corridor a window ticked as the cool air shifted. The smell of orange peel was stronger than ever, sweet and sharp, and somewhere a tiny, bright laugh seemed to bubble up.",
     "The pen turned and offered itself to {name}, handle first. The writer wanted help, plainly. They could not find their last word. The pen shook a little, as if waiting for {name} to decide whether to take it, to leave it, or to simply stay and watch."
    ]
   },
   {
    "title": "I Am Still...",
    "entity": "The Student of Long Ago",
    "p": [
     "The page lay open between them, pale and patient. The old sentence waited, three words and a smudge. Every other line in the book was finished and full, and only this one stayed open, like a door left ajar for someone who might one day return.",
     "{name} held the pen, or perhaps the pen held {name}. Outside, the sky was losing its darkness. A bird tried one note in a tree. The diary's pages fluttered though there was no draught, as if a reader were turning them anxiously.",
     "{name} looked at the blot where the sentence ended, at the hovering hand, and at the quiet room that seemed to lean forward over the page. One word was missing, and it was almost morning. Whatever happened next, {name} would be the one who chose it."
    ]
   }
  ],
  "endings": {
   "run": "{name} dropped the pen and hurried out, leaving the diary open on the floor. At first light {name} crept back, braver, and found the last line finished in blue-black ink, in a happy handwriting: \"...here, and laughing.\" The book lay warm, closed, and no longer smelled of anything but sunlight.",
   "stay": "{name} stayed motionless, and the floating pen, after a long moment, began to write by itself, slowly, one careful word. \"Still,\" it wrote, \"remembered.\" Dawn fell on the page, the ink dried, and the little diary closed gently, as a smiling person might at the end of a long day.",
   "answer": "{name} took the pen and wrote, in their own handwriting, \"I am still here, and so are you.\" The ink glowed once, and the page was full. A soft laugh filled {place}, and the diary grew light. By morning, it was only a notebook, and {name} kept it for life."
  }
 },
 {
  "level": "mild",
  "title": "The Unfinished Paper",
  "tagline": "One desk, one pencil, one empty answer.",
  "chapters": [
   {
    "title": "Chalk and Pencil Shavings",
    "entity": "Unseen watcher",
    "p": [
     "{name} was at {place} late, supposedly studying, though the textbook had been open to the same page for an hour. At {time} {name} gave up and wandered toward {spot} for some air, and noticed a smell of chalk dust and sharpened pencils.",
     "It was a smell from school days, from hot classrooms and ticking wall clocks. {name} had not thought about that smell in years, yet here it was, strong and clear, drifting through {place} like a ghost of a ghost of a classroom.",
     "On the floor, curled at the edge of {spot}, was a single sheet of lined paper, yellowed and brittle. Across the top, in a neat childish hand, were the words, \"Examination. Time allowed: three hours. Do not turn over until told.\""
    ]
   },
   {
    "title": "The Sound of a Pencil",
    "entity": "The Scratching",
    "p": [
     "{name} picked up the paper, and somewhere in the dark a pencil began to scratch. It was a quick, anxious sound, the sound of someone who knows time is short, writing fast, stopping, crossing something out, writing again.",
     "A wooden desk stood nearby that had not been there a moment ago, small and scarred, with an inkwell hole in one corner. A chair was pulled out from it. On the desk lay a sharpened pencil, rolling slightly, as if someone had just set it down.",
     "{name} sat, because it felt like the only polite thing to do. The paper in front of them filled with printed questions as though from nowhere, and in the air beside them a faint cool presence breathed out, as grateful as a student who has been waiting for company."
    ]
   },
   {
    "title": "Silent Invigilator",
    "entity": "The Student at the Next Desk",
    "p": [
     "{name} glanced to the next desk. A shape sat there, a thin figure in a faded school jumper, bent so low over the paper that their face was hidden. The pencil moved in tiny, frantic scribbles. Now and then it stopped, and the shape trembled.",
     "The ghostly student sighed, a long, quiet, defeated sigh. They were not trying to frighten anyone. They were only stuck, as everyone is sometimes stuck, on one question near the end of the paper, which they kept reading and rereading with desperate eyes.",
     "{name} leaned over, gently, to see. The question read, \"Describe, in your own words, something you are proud of.\" Beneath it the answer space was blank, scrubbed raw by an eraser, a small grey hole worn in the paper from rubbing out the same words again and again."
    ]
   },
   {
    "title": "What Went Wrong",
    "entity": "The Student Who Never Handed In",
    "p": [
     "A shaky, whispery voice finally spoke. They had been a good student, careful and anxious, and the night before this exam they had studied until the words swam. But they had always believed they were not good enough, however hard they tried, and that nothing could ever be called an achievement.",
     "So the answer stayed blank. The clock ran out, the invigilator rang the bell, and the pencil was taken out of their hand. They had never finished the paper, and somehow the last question had followed them here, to {place}, long after the exam day was over.",
     "{name} felt their own throat tighten. It was not so different from their own late-night worries, the piles of notes, the fear of blank pages. The ghost was no monster. They were simply a student who had gone on sitting an exam for a very long time."
    ]
   },
   {
    "title": "Ten Minutes Remaining",
    "entity": "The Student Who Never Handed In",
    "p": [
     "The room brightened with ghostly daylight from windows that did not exist. A clock appeared on the wall above {spot}, its hands creeping toward the end of the hour. The ghost glanced up, panicked, and the pencil shook so hard it tapped a tiny rhythm on the desk.",
     "{name} placed a hand lightly on the desk beside theirs, not touching, only near. The shaking eased a little, like a rabbit settling. The ghost turned their face at last, young, freckled, tired, with a smudge of pencil on one cheek and eyes full of worry.",
     "Through the window light came the dry hush of a distant bell, rising. Everything in the room felt held together by one thin thread of time. The ghost lifted the pencil toward the blank space, then lowered it again, unable to write, and turned to {name} for help."
    ]
   },
   {
    "title": "Pencils Down",
    "entity": "The Student Who Never Handed In",
    "p": [
     "The bell began to ring, soft and faraway. The ghost froze with the pencil an inch from the page, looking at {name} as if {name} were the only teacher in the world who might understand. The question lay there, simple, enormous, waiting.",
     "Dawn was nearly in the building now, a cool grey seeping through {place}. In the vanishing classroom the desk was fading at its edges, and the paper in front of {name} had grown translucent. Somewhere a pencil rolled, tick, tick, across a floor that was becoming only floor.",
     "{name} could say nothing, touch nothing, or lean in with a word. The ghost waited, eyes wide, the way you wait for your name to be called. The last bell was coming. This was the moment when the paper would be handed in, or taken away, and {name} had to choose."
    ]
   }
  ],
  "endings": {
   "run": "{name} jumped up, knocking the desk, and hurried away down the corridor. The scratching followed for a few steps, then stopped. At dawn {name} returned and found only a sheet of yellowed paper on the floor, the blank answer now filled with four small words in pencil: \"I tried. That is enough.\"",
   "stay": "{name} sat very still and said nothing, simply keeping the ghost company through the last minutes. When the bell rang, the pencil dropped. Dawn cleared the classroom into hallway, and the sheet on the floor was neatly folded in half, ready to be handed in, with a name written at the top at last.",
   "answer": "\"You could write that you stayed to the end,\" {name} said softly. The ghost looked startled, then smiled, and wrote it, and the pencil flew. When the bell rang they stood, handed the paper to the dawn, and bowed. Where the desk had been, a single sharpened pencil lay glowing, waiting for {name}."
  }
 },
 {
  "level": "mild",
  "title": "Requests After Dark",
  "tagline": "The old radio took one more call.",
  "chapters": [
   {
    "title": "Static Between Stations",
    "entity": "Unseen watcher",
    "p": [
     "At {time}, {name} was wandering {place} in socks, carrying a blanket like a cape. The quiet felt heavy, so {name} was glad when a faint crackle of static began somewhere ahead, rising and falling like surf on a faraway beach.",
     "It came from {spot}, where an old wooden radio sat on a shelf, its cloth speaker faded, its dial glowing a warm amber. It was unplugged. The cord lay coiled beside it, dead as a sleeping snake, yet the dial lit the dark with a soft, friendly glow.",
     "{name} crouched beside it. Out of the hiss came a voice, low and smooth as warm honey. \"Good evening, wherever you are,\" it said, \"and welcome to the long dark of the night, with me, your host. Let us begin with something slow.\""
    ]
   },
   {
    "title": "Songs from Another Decade",
    "entity": "The Late-Night Host",
    "p": [
     "A song crackled out, an old slow tune with brushed drums and a trembling clarinet, from a time before {name}'s parents were born. It filled the dim corridor, and the walls seemed to sway to it. {name} sat down, wrapped in the blanket, and listened.",
     "Between songs the host chatted in a drowsy, comforting patter about the weather, about travellers on lonely roads, about night-shift workers and people who could not sleep. Every word was addressed to those awake at that hour, and {name} felt, absurdly, included.",
     "The next song ended and the host paused, and {name} realised the pause was not part of any broadcast. The static hissed softly. Then, in the same warm voice, it said, \"And now, a request. Someone in {place} is listening, I think. Hello, {name}.\""
    ]
   },
   {
    "title": "The Host Knows Your Name",
    "entity": "The Voice on the Dial",
    "p": [
     "{name} jumped, then, because the voice was so mild, laughed a little nervously. \"You can hear me?\" they whispered. \"Loud and clear,\" said the radio. \"I have not had a listener in a long time. Forgive me if I ramble. May I play you a song?\"",
     "Song after song floated out. The host dedicated one to the tired, one to the homesick, one to {name}'s own long, restless night. {name} found their shoulders loosening. The warmth of the amber dial was like a small hearth in the dark.",
     "Yet underneath the friendliness there was something sad. Each time the host spoke, the voice trailed away at the end, like a candle guttering, as if they were searching for someone in the static and not finding them. A small pile of unopened cards seemed to appear beside the radio."
    ]
   },
   {
    "title": "Dedications Never Delivered",
    "entity": "The Late-Night Host",
    "p": [
     "Gradually the host told {name} their story. They had spent years in a tiny studio near {place}, hosting the late shift for people who could not sleep. Everyone was their friend, and nobody ever knew their name. The dedications poured in, and the host read them all, faithfully.",
     "On their last night, a card arrived by hand, addressed to someone who was out there somewhere, tuning in. The host promised to play the song in the morning, but the studio closed that same night. The card, and the dedication, were never read aloud.",
     "Ever since, the radio had been waiting for a listener who would hear the request out. The host's voice quivered, ashamed to bring up something so small. \"It is only a song,\" they said, \"but someone, somewhere, was meant to hear it, and I have kept them waiting for so long.\""
    ]
   },
   {
    "title": "The Card in the Crackle",
    "entity": "The Late-Night Host",
    "p": [
     "On the shelf beside the radio, a cream-coloured card slid out from under a pile of dust, bent at one corner. Handwriting curled across it in faded violet ink. {name} picked it up, and it hummed faintly, like a tuning fork, against their palm.",
     "\"For my sister, wherever the road took her,\" it read. \"Play the one we danced to in the kitchen. Tell her the light is on.\" Underneath was a title, and the radio's dial trembled, as if the song itself were leaning forward, waiting to be asked for.",
     "The static grew thick and tender. The host's voice had gone very small. \"I never could find her,\" it murmured. \"Nobody wrote down where she lived. I can play the song, but I do not know if she is listening, if anyone is. Would you listen with me, just in case?\""
    ]
   },
   {
    "title": "On the Air",
    "entity": "The Late-Night Host",
    "p": [
     "The amber dial glowed brighter, flickering at its edges. Outside the windows, the night was thinning, and {place} felt as though it were holding a breath in time with the radio. The song waited in the static, its first few notes already humming.",
     "The host said, with a weak, brave cheerfulness, \"We have one request left on tonight's programme, folks, and then I will sign off, for good, if that is all right with everybody.\" The voice cracked on the last word, and {name} felt something clench in their chest.",
     "The dial pulsed like a heartbeat. {name} held the card, the blanket, the whole listening dark. It was nearly dawn. The song could be played, or silenced, or answered, and the host was waiting, microphone open, for whatever the last listener decided to do."
    ]
   }
  ],
  "endings": {
   "run": "{name} dropped the card and fled to bed, pulling the blanket over their head. In the dark a distant song played, clear and tender, and then the radio clicked off. At dawn the shelf was empty, and on the pillow lay a cream-coloured card, its dedication marked, in violet ink, \"Delivered.\"",
   "stay": "{name} stayed wrapped in the blanket, listening. The host played the song, every note of it, to the dark and the dawn. When the last chord faded, the dial dimmed and the radio gave one contented click. By morning, {spot} was simply a shelf, but the air held the smell of warm dust.",
   "answer": "{name} lifted the card, cleared their throat, and read the dedication aloud, then said, \"The light is on.\" The song swelled, and a second, faint voice, a woman's, hummed along from somewhere far off. The dial glowed gold, then white. By sunrise the radio was silent, and {name} was smiling."
  }
 },
 {
  "level": "mild",
  "title": "A Circle Around Tomorrow",
  "tagline": "One date was circled in red.",
  "chapters": [
   {
    "title": "The Calendar on the Wall",
    "entity": "Unseen watcher",
    "p": [
     "{name} was passing {spot} at {place} at {time}, carrying a glass of water, when a calendar caught their eye. It hung crookedly on a nail, its pages curled, a picture of a mountain village at the top. {name} was sure it had not been there earlier.",
     "It was an old calendar, and every square was empty, every day blank and crisp, except one. A single date was circled in thick red pencil, circled so many times that the paper had worn thin, like a fingerprint pressed into clay.",
     "{name} checked the date against their phone and felt a small shiver. The circled day was tomorrow, which in an hour or two would simply be today. And beside it, in careful tiny letters, someone had written one word, \"Coming!\" with an exclamation mark."
    ]
   },
   {
    "title": "The Smell of Cardamom",
    "entity": "The Waiting Presence",
    "p": [
     "A smell wafted past, warm and sweet, cardamom and sugar and butter, the smell of a kitchen on a feast day. It was so homely and so out of place in the dim hush of {place} that {name} stopped mid-step and breathed it in.",
     "Somewhere nearby, a plate clinked. A chair was pulled out, with a soft scrape. {name} followed the smell and found, near {spot}, a small table set neatly for two, with a cloth, two cups and a tray of fresh golden sweets, still steaming.",
     "Nobody was there. But the second chair was pulled slightly back, as if someone had just stood to check the door, and the cups held tea that curled with steam. It looked like a place laid for a person who was expected, and who was late."
    ]
   },
   {
    "title": "She Is Almost Here",
    "entity": "The Hostess",
    "p": [
     "A faint figure moved around the table, rearranging the cups, smoothing the cloth. It was a small, round, bustling shape in an apron, with a grey bun and a cardigan buttoned wrongly. It hummed under its breath and glanced over its shoulder every few seconds at the door.",
     "{name} did not feel afraid. The figure fussed so very warmly over every detail, dusting a plate, straightening a spoon, checking the calendar, that it felt like walking in on someone's favourite aunt before a party. The red circle on the calendar glowed softly.",
     "Once it passed close to {name} and looked up, startled, as if noticing a guest. It patted {name}'s cheek with a hand as light as flour and murmured something that sounded like, \"Not yet, my dear, you are not who I am waiting for. But sit, sit, eat.\""
    ]
   },
   {
    "title": "The Date She Circled",
    "entity": "The Hostess",
    "p": [
     "{name} sat, because refusing felt impossible, and the sweet was soft and honeyed and melted on the tongue. Slowly the hostess spoke, in a patchwork of murmurs and humming, and the story came, simple and sad and kind.",
     "Long ago the hostess had lived near {place}, and her granddaughter was supposed to visit on that circled day, after years away. She had baked all morning and set the table. A storm kept the girl from travelling, and a message was lost, and nobody ever told her.",
     "Each year since, on the same date, the hostess laid the table again, circled the day in red, and waited. The visit had been late for a very long time, but she never stopped believing, in the stubborn, unshakeable way that love believes in doorbells."
    ]
   },
   {
    "title": "The Doorbell That Doesn't Ring",
    "entity": "The Hostess",
    "p": [
     "Near the table, a tiny brass bell hung on a string above an invisible door. It stirred in a draught from nowhere, and the hostess flinched toward it with her whole body, hope flaring across her face. The bell swung and was still.",
     "She sank into her chair, disappointed but not defeated, patting the empty seat beside her. \"She is only a little late,\" she told {name}, with a smile that trembled. \"She was always a little late. Even as a baby. We will wait, you and I.\"",
     "{name} looked at the circled date, at the cooling tea, at the soft light spilling from the window that was beginning to turn from black to blue. Dawn was coming, the circled day itself, and the hostess was gazing at the door with all the hope in the world."
    ]
   },
   {
    "title": "Someone at the Door",
    "entity": "The Hostess",
    "p": [
     "A knock sounded, three light taps, though no door stood where the hostess was looking. Her whole face lit up, and she half rose, hands flying to her apron, tidying her hair, whispering, \"She has come, she has come, oh, how do I look?\"",
     "Behind {name} the air stirred, thick with cardamom and sugar and early morning. The tap came again, softer. The tea steamed. The little bell trembled. And the hostess turned toward {name}, eyes shining, asking with all her heart for something, anything, to hold on to.",
     "{name} sat between the table and the door. The ghost waited. The sky outside the window had turned the pale colour of milk. It was the circled day at last, and {name} could greet it, or hold still, or leave the table, and the next breath would decide."
    ]
   }
  ],
  "endings": {
   "run": "{name} stood up so fast that the chair fell back, and fled. At the end of the corridor, {name} looked back and saw a small bright figure running toward the door, arms wide. A gentle laugh echoed. At dawn the table was gone, and the calendar's circled date was a plain unmarked square.",
   "stay": "{name} sat very still, holding the warm cup, and let the knock come a third time. The hostess went to the door, and the dawn light flooded in. When the glow faded, the table was bare but for two empty cups, tea still warm, and one chair pulled out, as if someone had just stood to hug.",
   "answer": "\"Come in,\" {name} called, in the warmest voice they could manage, \"we have been waiting for you.\" The door opened on pale gold light, and a young woman's silhouette stepped through, laughing. The hostess wept happily. By dawn the table was clean, the calendar blank, and the room smelled only of cardamom."
  }
 },
 {
  "level": "mild",
  "title": "One Pinch of Something",
  "tagline": "The recipe card had a smudged line.",
  "chapters": [
   {
    "title": "A Card in a Tin",
    "entity": "Unseen watcher",
    "p": [
     "{name} was hungry at {time}, a deep midnight sort of hunger, so they crept into the kitchen at {place} to look for biscuits. In a cupboard near {spot}, behind a stack of plates, they found a dented tin with a faded picture of a teapot on the lid.",
     "Inside lay a single handwritten recipe card, softened and stained with spots of oil and sugar. The title was written in a looping hand: \"Ginger Tea Cake, for when someone needs it.\" The ink had gone brown, and the card smelled of cloves and sweet, warm spice.",
     "The ingredients were all there in careful order, flour, butter, treacle, ginger. But the last line was smudged by a long-ago tear drop, and all that survived was, \"And one pinch of...\" followed by a dark blur. {name} squinted at it, but the word was gone."
    ]
   },
   {
    "title": "The Oven Warms Itself",
    "entity": "The Kitchen Presence",
    "p": [
     "While {name} was puzzling over the card, the oven clicked on by itself and began to tick as it warmed. A light flicked on inside. The room filled slowly with the smell of baking, ginger and treacle, thick and golden, a smell like a hug in the dark.",
     "On the counter a mixing bowl appeared, chipped and cheerful, and a wooden spoon stood in it as if someone had just paused mid-stir. A little cloud of flour rose and settled. The scales on the shelf wobbled and weighed out their own butter.",
     "{name} should perhaps have been alarmed, but the kitchen felt so welcoming that fear never found a foothold. It felt like arriving at a relative's house on a rainy night, where the kettle is already on and nobody asks any questions."
    ]
   },
   {
    "title": "Hands Without a Cook",
    "entity": "The Unseen Cook",
    "p": [
     "The cooking carried on around {name}. A tin was greased by invisible fingers. Eggs cracked neatly into a bowl. Whenever {name} stood in the way, the unseen cook nudged them aside with a soft puff of warm air and the faint rustle of an apron.",
     "A low, rumbling hum filled the kitchen, a happy tuneless sound, the sort of humming a person does while their mind is full of old kindnesses. The spoon went round and round. Every so often the humming broke off with a satisfied little \"mm.\"",
     "Then the cook reached the last step and stopped, and the kitchen fell silent. The spoon hovered over the bowl. A faint, puzzled sigh drifted out, as if the cook had reached the line with the smudge and, like {name}, could not remember what came after."
    ]
   },
   {
    "title": "The Cook Who Forgot",
    "entity": "The Unseen Cook",
    "p": [
     "A shape slowly firmed in the steam above the stove, a stout, gentle person in a flowered apron, their sleeves rolled to the elbow. Their face was lined and kind and bewildered. They looked at the card in {name}'s hand and then at the bowl.",
     "\"I have made this a thousand times,\" they said, in a voice like warm bread, \"and I cannot think what goes in last. It was something I always put in. Something the children could never guess, and I never said, because it was a secret.\"",
     "The cook had worked in the kitchen at {place} for most of a lifetime, feeding anyone who came in cold or sad or too far from home. The cake was their special remedy. And now, since the end, the one secret that made it work had slipped out of reach."
    ]
   },
   {
    "title": "What the Cake Was For",
    "entity": "The Unseen Cook",
    "p": [
     "The cook explained, wringing a tea towel. The cake was never about hunger. Whenever a young person arrived homesick or heartbroken, the cook would bake it and leave a slice outside their door, with no note. The last pinch was the thing that made the sadness lift a little.",
     "{name} thought hard. They remembered the smell, the warmth, the feeling at the table. The kitchen's old shelves held jars of every spice, and on one jar, in the cook's own writing, was a label that read only, \"Nutmeg,\" and below it, a doodled smiley face.",
     "But nutmeg did not feel quite right, and the cook shook their head, fretful. \"It is not a spice. It is a feeling. I could always tell, but when I try to name it, it slides away.\" The cake in the oven hissed gently, almost ready, waiting."
    ]
   },
   {
    "title": "The Last Pinch",
    "entity": "The Unseen Cook",
    "p": [
     "The oven timer began to tick down, loud in the quiet kitchen. Dawn was smudging the window, pink and tentative. The cook stood with their fingers pinched together over the bowl, trembling, holding an invisible something that had no name.",
     "{name} looked at the smudged card, at the golden cake rising in the oven, at the cook's tired, hopeful eyes. Perhaps the missing word was a spice. Perhaps it was a kindness, a joke, a memory of someone, and perhaps {name} could guess it.",
     "The timer ticked on. The whole kitchen leaned in. {name} could slip away from the kitchen and the puzzle, hold still and let the cook find it alone, or say the answer aloud, whatever it was. The cake would not wait much longer, and neither would the dawn."
    ]
   }
  ],
  "endings": {
   "run": "{name} slipped out of the kitchen, leaving the oven ticking. At dawn, {name} crept back and found a plate on the table with a warm slice of ginger cake and a note in looping handwriting: \"The last pinch was patience. Eat up.\" It was the best thing {name} had ever tasted, and it tasted like home.",
   "stay": "{name} stayed quiet, and the cook, with a small laugh, tossed an invisible pinch into the batter and winked. The cake rose perfectly. As morning spilled into {place}, the apron hung empty on its hook, and on the counter lay a warm slice and a recipe card, its last line gently restored.",
   "answer": "\"Love,\" {name} guessed, \"a pinch of love.\" The cook beamed, and the kitchen glowed. \"Hardly a secret,\" they chuckled, \"but you are right.\" By dawn the cake was cooling, the card was clear, and the smell of ginger lingered at {place} for weeks, helping every sad person who walked in."
  }
 },
 {
  "level": "mild",
  "title": "Return to Sender, {name}",
  "tagline": "A letter arrived addressed to someone else.",
  "chapters": [
   {
    "title": "The Envelope on the Mat",
    "entity": "Unseen watcher",
    "p": [
     "At {time}, {name} heard a soft whisper of paper against floor near {spot} at {place}. It was a sound as faint as a sigh. When {name} looked, a pale envelope lay there, as if slid under a door that had no gap beneath it.",
     "It was old, the stamp faded to a smudge, the paper yellow, the edges frayed. The address was written in tidy copperplate, but the name on it was not {name}'s. It read, \"To the Person Who Answers,\" and below it, only the name of {place}.",
     "{name} turned it over. The flap was unsealed. Inside was a single sheet, folded in thirds, and as {name} drew it out, the air gave off a smell of dried flowers and old ink, and the faint rhythm of a bicycle bell, far, far away."
    ]
   },
   {
    "title": "Dear Whoever Reads This",
    "entity": "The Letter Writer",
    "p": [
     "The letter began, \"Dear whoever reads this, I hope the weather where you are is fine.\" It went on in warm, rambling lines, describing a small garden, a cat called Biscuit, a lamp that flickered, an ordinary week from an ordinary life long gone.",
     "{name} read it all, smiling and then not smiling, because there was something quietly lonely about it. It was a letter written by someone who had no one to send it to, so they had addressed it to the future, to a stranger, and sent it hopefully into the dark.",
     "At the end, the writer asked just one thing. \"If you read this, please write back. I should so like to know someone is there.\" A faint grey postmark, wet as new, had appeared in the corner while {name} read, and the date on it was tonight."
    ]
   },
   {
    "title": "The Bicycle Bell",
    "entity": "The Postman",
    "p": [
     "Out in the corridor, a bicycle bell tinkled twice. {name} looked up. Nothing was there but the shifting dark, though the sound came again, closer, along with the soft ticking of a wheel and the creak of a leather bag swinging on a shoulder.",
     "Another envelope dropped near {spot} with a whisper, then another, until a small, fluttering pile lay at {name}'s feet. Each was old, each addressed in the same copperplate, and each bore the same hopeful words: \"To the Person Who Answers.\"",
     "A tall shape in a long coat and peaked cap drifted past, whistling faintly, pushing a ghostly bicycle. The postman nodded, as polite as a person can be without a face, and left more letters at {name}'s door, as though {name} were the first reader worth finding."
    ]
   },
   {
    "title": "Forty Years of Waiting",
    "entity": "The Letter Writer",
    "p": [
     "{name} sat up all night reading them, and saw how the letters changed. At first they were chatty, cheerful, full of questions. Gradually they grew shorter, and tinged with patient sadness, the letters of someone who writes into silence and keeps writing out of habit.",
     "The writer had lived near {place}, they learned, in a small house with a creaking gate. They had no family left and few visitors. Each week they sent a letter to no one in particular, and each week the postman, who could not deliver it, took it with him.",
     "He kept every one in his bag, out of kindness. When the postman's own rounds ended, the bag stayed packed. Now, tonight, the whole of that bag had come spilling out at {place}, because at last somebody had read one, and answered it quietly, inside their own heart."
    ]
   },
   {
    "title": "A Reply Is Owed",
    "entity": "The Letter Writer",
    "p": [
     "The last envelope in the pile was thicker than the rest, and it was addressed, finally, to \"{name}.\" Inside, in the same handwriting, was a short note. \"You read my letters. I felt it. Thank you. Would you answer, just once? One line will do.\"",
     "A pen lay beside {name}, old-fashioned, with a steel nib. On the desk a sheet of cream paper had unfolded itself. The ink in the bottle gleamed. The bicycle bell rang softly, waiting, in the hallway outside, and the whole building held still.",
     "Beyond the windows the dark began to wear thin. The writer's presence hung by the desk, a faint grey shape bent over a table, almost transparent, one hand raised to the lamp as if listening for a footstep on the path. Their patience was a gentle weight."
    ]
   },
   {
    "title": "Return Address",
    "entity": "The Letter Writer",
    "p": [
     "{name} took up the pen. The nib was dry, and then, as if remembering its purpose, it filled with ink. The page glowed under the lamplight, empty and creamy, waiting for the first word. The postman waited too, bag open, hat in hand.",
     "Everything depended on one small act. A letter could be written and sent, or ignored and left to the morning, or {name} could simply sit in the hush and let the writer feel the company, which was perhaps all that mattered in the end.",
     "The bell rang once more, very softly. The writer leaned closer. All those years of waiting gathered into a single held moment, quiet as a stamp pressed to an envelope. {name} was the person who answers, and the pen was already hovering, ready."
    ]
   }
  ],
  "endings": {
   "run": "{name} left the letters on the desk and hurried out into the cool dawn. The bicycle bell rang behind them, cheerfully. By the time {name} returned, a single new envelope lay on the doormat, stamped \"Delivered,\" and inside was a short, laughing note that said only, \"Thank you for reading. That was all.\"",
   "stay": "{name} did not write a word, only sat quietly by the lamp with all the letters. The writer's shape settled beside them like a friend. When dawn came, the postman tipped his cap and wheeled away. The pile of letters was gone, and in its place sat one clean envelope, addressed to {name}.",
   "answer": "{name} wrote, \"Dear friend, I am here. The weather is fine. Please come and visit.\" The postman took the letter with a bow, and the bell rang bright as a morning. At dawn the desk was empty, but the garden outside {place} had bloomed overnight, with a cat curled in it."
  }
 },
 {
  "level": "mild",
  "title": "The Quilt With One Square Missing",
  "tagline": "Someone was still sewing in the dark.",
  "chapters": [
   {
    "title": "A Needle in the Quiet",
    "entity": "Distant stitching",
    "p": [
     "{name} had stayed behind at {place} because the last bus was long gone and morning was hours away. {name} found a corner, spread out a jacket, and settled in. The air smelled faintly of old cotton and lavender, which made no sense at all.",
     "Around {time}, {name} noticed a small sound near {spot}. It was soft and regular, like thread being pulled through cloth. Pull, pause, pull, pause. {name} held their breath, and the sound seemed to hold its breath too, then carried on, patient as rain.",
     "A scrap of faded blue fabric lay on the floor, as if it had just been dropped. {name} picked it up. It was warm, the way a blanket is warm after someone has only just left it. {name} looked all around {place} and saw nobody at all."
    ]
   },
   {
    "title": "Thread Across the Floor",
    "entity": "The moving needle",
    "p": [
     "A line of tiny stitches ran along the floor like a seam, neat and even, leading away from the place where the blue scrap had lain. {name} followed them, step by careful step, toward {spot}, with the scrap held in one hand like a ticket.",
     "Each stitch glittered faintly and vanished once {name} had passed it, as though somebody were unpicking the trail behind them. It did not feel unfriendly. It felt like being led by the hand by someone too shy to actually take it.",
     "Near {spot}, {name} found a folded square of yellow cloth, then another of green, then a red one patterned with tiny birds. Each lay neatly on the ground, waiting. {name} counted them without meaning to, and reached nine before the trail ended."
    ]
   },
   {
    "title": "The Quilt Unrolls",
    "entity": "A seamstress's presence",
    "p": [
     "The squares rose from the floor and drifted together. {name} watched, too amazed to be afraid, as they joined edge to edge in the air. A needle of pale light darted between them, and a quilt began to grow, row by row, over the quiet of {place}.",
     "It was a lovely thing, a patchwork of every colour with a border of white stars. But {name} could see a gap in the middle, exactly one square wide, where the dim light shone straight through the quilt as if through a small window.",
     "The air cooled, though not unkindly, like a breath over a cup of tea. A figure stood beside the quilt, bent over it, in an apron with pins stuck along the hem. It did not look at {name}. It only sewed, and sighed, and sewed again."
    ]
   },
   {
    "title": "The Seamstress's Promise",
    "entity": "Ghost of the seamstress",
    "p": [
     "When the figure finally lifted its face, it was a tired, kind one, with spectacles pushed up into silver hair. It looked at {name} the way a grandmother looks at a visitor who has come a long way, and said it was nice to have company for the last square.",
     "In a voice like rustling paper, she told the story. Long ago, people who sheltered at {place} through hard winters were always cold, and she had promised to stitch a blanket square for every one of them. She had finished all but the last, and then her own time had simply run out.",
     "\"Every square holds a favourite colour,\" she said. \"The middle one belongs to whoever is here when I am nearly done. I never knew who it would be.\" She held up her needle and smiled shyly at {name}. \"Do you have a colour?\""
    ]
   },
   {
    "title": "Pale Blue, Pale Gold",
    "entity": "The waiting square",
    "p": [
     "{name} thought about it. Colours came easily: the grey of a rainy morning at home, the orange of a lamp left on for them, the green of a favourite notebook. The seamstress waited with her needle raised, and nothing in her face hurried {name} at all.",
     "Then {name} remembered the blue scrap, still warm in their pocket. It matched the border stars exactly, the very first thing she had sewn, perhaps, left behind for someone to find. {name} laid the scrap against the empty gap, and it fit like a key in a lock.",
     "The seamstress pressed a hand to her mouth. All around {place}, the patches shivered with a quiet joy, like a room full of people trying not to clap. The first grey of dawn crept toward {spot}, and the needle trembled in her fingers."
    ]
   },
   {
    "title": "One Stitch Left",
    "entity": "The seamstress, nearly done",
    "p": [
     "Only a single seam remained. The quilt hung in the air, bright and finished except for that thin line around the blue square. The seamstress held out the needle, threaded with silver, and the light in it flickered, as if it too were waiting for the sun.",
     "\"I cannot close it alone,\" she whispered. \"It must be sewn by someone who is here, and who chose to be.\" Her hands were shaking now, and her edges were growing thin, like breath on a window. She looked at {name} with a question in her eyes.",
     "{name} stood in the soft glow of the almost finished quilt. The needle hovered between them. {name} could run for the door, stay perfectly still and let the night pass, or take the needle and answer the old seamstress's hope. Outside, the first bird began to sing."
    ]
   }
  ],
  "endings": {
   "run": "{name} bolted for the exit, heart thudding, and burst out into the pale morning air. Behind them there was no slam and no cry, only a long, soft sigh. When {name} dared to look back, a folded quilt lay on the doorstep of {place}, warm in the sunrise, with a note pinned to it: \"Keep warm, dear. Thank you for finding my blue.\"",
   "stay": "{name} held perfectly still, barely breathing, and the seamstress understood. She nodded, and finished the seam herself with one tired, trembling stitch. The quilt settled over {name}'s shoulders like a hug. By the time the sun rose, the figure was gone, the blanket was warm, and the middle square was blue.",
   "answer": "{name} took the needle and made the final stitch, slow and crooked but true. Light poured through the seam. The seamstress laughed, a bright young sound, and her apron turned dawn-gold before she faded. The quilt dropped into {name}'s arms, heavy and warm, with one small crooked stitch in the middle that never came undone."
  }
 },
 {
  "level": "mild",
  "title": "Chalk Arrows for {name}",
  "tagline": "Someone was marking the way out.",
  "chapters": [
   {
    "title": "A Wrong Turn After Dark",
    "entity": "A missing exit",
    "p": [
     "{name} had come to {place} for a quiet look around and lost track of time. The phone battery was dead, the last light had faded, and every passage looked exactly like the one before. {name} sat down with a sigh, trying not to feel foolish.",
     "Dust hung in the air like flour. Somewhere far off, water dripped. {name} told themselves that morning always came, and that waiting was a perfectly sensible plan, until something small clicked against stone near {spot}, once, twice, like a fingernail tapping.",
     "When {name} turned, the wall held a freshly drawn white arrow, the chalk still dusty. It pointed down the passage. There was nobody there, only a faint smell of old classrooms and the feeling of being looked at, gently and patiently."
    ]
   },
   {
    "title": "The Second Arrow",
    "entity": "A chalk hand",
    "p": [
     "{name} stood and took a few careful steps in the direction of the arrow. Fifty paces on, another waited, brighter than the first, drawn with a confident flick. Beside it, tiny letters read: this way. The handwriting was round, neat and old-fashioned.",
     "{name} called out hello. Nothing answered but the soft squeak of chalk somewhere ahead, and a draught that carried the scent of cedar pencils. Another arrow bloomed on the wall at shoulder height, as if an invisible arm had stretched to draw it.",
     "Each arrow pointed away from the darkest doorways, {name} realised, and toward the places where the floor was sound. Whatever was drawing them knew {place} extremely well, and wanted {name} to get through it without so much as a bruise."
    ]
   },
   {
    "title": "Someone Walking Ahead",
    "entity": "A guiding glow",
    "p": [
     "By {time}, {name} had followed twenty arrows. Now a faint glow moved ahead, just out of reach, a smudge of pale light in the shape of a person holding a lantern low. It stopped whenever {name} stopped, and waited, the way a patient guide waits for a tired group.",
     "At {spot} the passage split in three, and {name} hesitated. The glow drifted to the left-hand way and tapped the wall with a small ghostly knuckle. A chalk arrow flowered on the stone. It was almost funny how politely it did it.",
     "{name} laughed, a small cracked laugh that echoed oddly. The glow flickered, as if pleased. For the first time that night {name} felt less like a lost visitor in {place} and more like a student being walked home by an older friend."
    ]
   },
   {
    "title": "The Surveyor's Last Round",
    "entity": "Ghost of the guide",
    "p": [
     "At a low archway the glow finally stopped and let {name} catch up. It took shape slowly, like a photograph developing: a lanky figure in a long coat, chalk dust on both sleeves, a leather satchel at the hip. A shy half-smile appeared under a flat cap.",
     "The guide spoke in a voice like turning pages. He had walked visitors through {place} for forty years, he said, and never once lost anyone. Then, one stormy evening, he had gone back to fetch a last straggler, and his own way out had simply never been found again.",
     "\"I still do my rounds,\" he said, almost apologetic. \"Somebody always gets turned around, and I would hate for them to spend the night frightened.\" He scuffed a boot on the floor. \"It has been a long time since anyone spoke back, mind. Thank you for being brave.\""
    ]
   },
   {
    "title": "Seven Arrows From Daylight",
    "entity": "The guide's last mark",
    "p": [
     "He led {name} on, round corners and under low beams, and talked the entire way: about rainy seasons, about funny visitors, about a goat that once wandered in. {name} found they were listening harder than in any lecture, and smiling at every second sentence.",
     "Then he stopped mid-story and pointed. Far ahead, past a final bend near {spot}, a thin line of grey was creeping along the floor. It was dawn, finding its way in. The guide's chalk hand trembled, and the satchel at his hip looked suddenly rather see-through.",
     "\"Seven arrows,\" he said quietly, \"and you are out.\" He drew six, one after another, and the last piece of chalk crumbled to a sliver no bigger than a tooth. He looked at it, then at {name}, then at the long dim passage behind them both."
    ]
   },
   {
    "title": "The Seventh Arrow",
    "entity": "A guide without chalk",
    "p": [
     "The seventh arrow was missing. Only an empty stretch of wall waited, and the guide stood before it with open, dusty hands. \"Always the way,\" he said, with a laugh that wobbled. \"A guide who cannot finish the last bit. I never could mark the final one myself.\"",
     "The grey light was growing, and the way ahead looked plain: a few steps, a doorway, morning air. {name} could see it clearly. But the guide looked smaller with every breath, and in his eyes was an old polite loneliness that did not ask for anything at all.",
     "{name} stood between the bare wall and the waiting dawn. {name} could run the last few steps for the door, stay perfectly still and let the guide decide, or answer him: take the last sliver of chalk, draw the final arrow, and say something kind. The light grew."
    ]
   }
  ],
  "endings": {
   "run": "{name} sprinted for the doorway and burst into cold fresh air, lungs burning, laughing with relief. Behind them the passage lay quiet. On the threshold, in round and perfect handwriting, was one last chalk arrow pointing home, and beneath it: \"Well done. Mind the step.\" The words faded as the sun climbed over {place}.",
   "stay": "{name} stayed perfectly still, and the guide took the hint with a gentle nod. He knelt and drew the seventh arrow himself, with a hand that shook but did not stop. Then he stepped back, tipped his flat cap to {name}, and dissolved into the morning light like chalk dust in warm rain.",
   "answer": "{name} took the sliver and drew the final arrow, a wobbly thing pointing outward. \"Thank you for the walk,\" {name} said. The guide beamed, and for a moment looked entirely solid. Then he strode ahead into the sunrise, whistling, chalk dust drifting behind him, and {name} followed the arrow all the way out."
  }
 },
 {
  "level": "mild",
  "title": "Black to Move, {name}",
  "tagline": "An unfinished game wanted an opponent.",
  "chapters": [
   {
    "title": "The Board by the Window",
    "entity": "Dusty chess pieces",
    "p": [
     "{name} could not sleep at {place}, so they wandered with a cup of cold tea and a head full of thoughts. Near {spot}, a small wooden table stood in a pool of grey light, and on it sat a chessboard, a game left halfway through.",
     "Every piece wore a coat of dust, except the black knight, which gleamed as if it had been polished that very evening. {name} picked it up, turned it over, and set it back on its square. It felt strangely like being polite to someone.",
     "The room was very quiet. {name} sat on a creaky chair and studied the position, because that is what you do with a puzzle at {time} with nobody watching. White was slightly better. Black looked tired. And then the white pawn moved."
    ]
   },
   {
    "title": "A Pawn Steps Forward",
    "entity": "The moving pawn",
    "p": [
     "It moved one square with a tiny click, no louder than a knuckle on a desk. {name} stared at it. There was no wind, no tilt in the table, and no hand but their own anywhere near the board. {name} checked under the table anyway.",
     "Nothing there but dust. {name} laughed quietly at themselves and slid a black pawn forward in reply, half as a joke. The silence in {place} seemed to lean in, and from the other side of the board came a soft, satisfied breath.",
     "A white bishop slid diagonally across the wood. The move was good. It was patient and clever, the kind a person makes while hiding a smile. {name} realised that the game was not frozen at all. It had only been waiting for someone to move."
    ]
   },
   {
    "title": "Waiting Politely",
    "entity": "An unseen opponent",
    "p": [
     "The chair opposite scraped back a few inches, just enough for somebody to sit. The air across the table turned cool and faintly smelled of pipe smoke and wool. {name} did not run. It did not feel like the kind of cold that wanted anything bad.",
     "Whenever {name} thought hard about a move, the unseen player waited without a sound. Whenever {name} moved, there came a soft tapping of fingertips on wood, like someone thinking along. The rhythm was gentle, even a little nervous.",
     "Some time later, {name} noticed the second thing. The pieces that were taken did not sit beside the board. They stood in a neat row near {spot}, arranged by size, as a careful host would arrange them. This was a ghost with excellent manners."
    ]
   },
   {
    "title": "The Man Who Never Finished",
    "entity": "Ghost of the old player",
    "p": [
     "At last the chair held a shape: an old man in a cardigan with leather elbows, grey moustache, reading glasses on a string. He nodded to {name} as if they had been playing for years, and said he hoped it was all right to start without introductions.",
     "For decades, he explained, he had played one game every week at {place} with his closest friend. One evening the friend had to leave on a long journey, and they had agreed to finish the game when it was over. \"I have been holding the position ever since,\" he said.",
     "\"I move for both sides, you understand,\" he added. \"It is dreadfully dull. Playing against yourself, you always know what is coming.\" He smiled at {name} with great shyness. \"It has been so long since anyone surprised me. You surprised me with that pawn.\""
    ]
   },
   {
    "title": "The Note Under the Knight",
    "entity": "The old player's friend",
    "p": [
     "The game grew serious. {name} found themselves leaning forward, forgetting the cold, the hour, and the strangeness. The old man played boldly and gracefully, and when {name} made a good move he rapped the table twice in delight, like an examiner pleased with a student.",
     "Then {name} saw it: a clean path to checkmate in three moves. But taking it felt wrong. If the game ended, the old man would have nothing left to wait for. {name} hesitated, and let the black knight tip sideways, and something white slid out from beneath it.",
     "It was a tiny folded paper, yellow with age. The old man stared at it and went completely still. Neither of them had ever looked under the knight. {name} unfolded it carefully, and in cramped handwriting, it said only this: \"Draw, old friend? Your move whenever you are ready.\""
    ]
   },
   {
    "title": "A Move Whenever You Are Ready",
    "entity": "The old player, waiting",
    "p": [
     "The old man read the note three times. His glasses fogged, and he took them off, and for a moment he looked both older and younger than before. \"All these years,\" he whispered, \"he had already offered. And I was too stubborn to look.\"",
     "Beyond the windows of {place}, the sky was turning the colour of weak tea. The pieces began to fade at their edges, one by one, like lamps going out in a street. The old man looked at the board, then at {name}, with a small and very hopeful frown.",
     "{name} sat with the note in hand and the whole board glowing faintly between them. {name} could run for the door, stay perfectly still and let the old man choose, or answer the note's offer and say aloud what the game had been waiting for."
    ]
   }
  ],
  "endings": {
   "run": "{name} pushed back the chair and hurried away, tea forgotten, into the cool morning. At the gate of {place}, {name} glanced back. Through the window the board stood reset to its very first position, pieces gleaming, and the black knight tipped forward in a small bow, as if wishing {name} a safe journey home.",
   "stay": "{name} stayed still and watched. The old man laid the note beside the board, took a breath, and gently laid his white king on its side. A second shape, thin and laughing, settled into the chair beside his own. The two ghosts shook hands over the table, and the morning light passed through them both.",
   "answer": "\"A draw,\" {name} said softly. \"He offered, and I accept on his behalf.\" The old man laughed until he cried, and swept the board clean with his sleeve. At dawn he vanished, leaving only a faint scent of pipe smoke. In {name}'s pocket sat the black knight, warm, and still gleaming."
  }
 },
 {
  "level": "mild",
  "title": "A Cup Left Warm for {name}",
  "tagline": "Someone kept the kettle on all night.",
  "chapters": [
   {
    "title": "The Smell of Cardamom",
    "entity": "Phantom tea scent",
    "p": [
     "It was a cold night at {place}, and {name} was awake because there was nowhere else to be. {name} sat wrapped in a jacket, watching their breath curl, wishing for something hot to drink and knowing nothing would be open for hours.",
     "Around {time}, the smell arrived. Ginger and cardamom, milk and sugar and woodsmoke, drifting down the air like a rumour. {name} sat up. It was exactly the smell of a street-corner tea stall at dawn, and there was no stall for miles.",
     "{name} followed the scent with the stubbornness of the very tired. It grew stronger near {spot}. The cold seemed to thin there, as if a tiny stove were hidden in the wall, and from somewhere very close came a quiet, contented bubbling."
    ]
   },
   {
    "title": "A Cup on the Ledge",
    "entity": "A warm clay cup",
    "p": [
     "On a stone ledge near {spot} sat a small clay cup, the rough unglazed kind, filled to the brim and steaming. {name} looked left and right, expecting a trick. The cup simply sat there, patient and warm, with a faint skin on its surface.",
     "It was not poison, {name} told themselves, because ghost stories do not usually begin with such good manners. {name} picked it up. The clay warmed both hands instantly, and the heat ran right up to the elbows like a hug from the inside.",
     "{name} took one sip, and it was perfect: sweet, strong, and a touch too much ginger, just as a tired person needs. Behind {name}, something clinked softly, like a spoon against a pan, and a thin whistle began, rising and falling like a kettle clearing its throat."
    ]
   },
   {
    "title": "The Stove With No Hands",
    "entity": "The invisible kettle",
    "p": [
     "A small iron stove glowed at the foot of the wall, though {name} would have sworn it had not been there a moment ago. A dented kettle sat on top, whistling to itself. Nobody stood beside it. A dishcloth lay folded on the rim, neat as a flag.",
     "Cups appeared on the ground, one after another, in a patient row: ten, twenty, thirty, each filled and steaming. It was a lot of tea for one visitor. {name} had the oddest feeling that the cups were not meant for them alone, but for a crowd long gone.",
     "In the gaps of the silence at {place}, {name} thought they could hear faint murmurs: tired voices, a cough, a laugh, a soft chorus of thanks. The voices faded like breath on glass, and the kettle whistled on, hopeful, as if still expecting company."
    ]
   },
   {
    "title": "The Tea-Seller's Promise",
    "entity": "Ghost of the tea-seller",
    "p": [
     "A thin man stood beside the stove, as if he had been standing there all along: a towel on one shoulder, sleeves rolled to the elbow, a face crinkled by years of smiling at strangers. He nodded to {name} and poured another cup without being asked.",
     "In a voice like a kettle on low heat, he explained. For years he had served the night workers, travellers and watchers who passed through {place} before dawn. He had promised them all the same thing: that no matter how late or how cold, his kettle would never be found cold.",
     "\"A promise is a promise,\" he said, almost apologising. \"So I kept the kettle on. Even after.\" He glanced at the long row of cups. \"I am afraid nobody comes anymore. You are the first in ever so long. I hope you do not mind that I got a little carried away.\""
    ]
   },
   {
    "title": "The Cup Set Aside",
    "entity": "The unclaimed cup",
    "p": [
     "{name} did not mind in the least. They drank three cups, and the tea-seller told stories: about a driver who tipped him in jokes, a student who left a sketch of his stall, a quiet woman who always came in the rain. {name} found themselves laughing out loud.",
     "But {name} noticed that one cup was never touched. It stood by itself on the ledge, wiped clean, a folded napkin beside it. Whenever the tea-seller reached for it, his hand paused, then drifted away again, as if he did not quite dare.",
     "\"That one is for a friend,\" he said at last, very quietly. \"He said he would be back from the road before the sun. That was a very long time ago.\" The first grey light was reaching toward {spot}, and the stove's glow had begun to flicker."
    ]
   },
   {
    "title": "Before the Kettle Cools",
    "entity": "The tea-seller, fading",
    "p": [
     "The kettle's whistle was thinning, and the steam from the row of cups was going pale and transparent. The tea-seller watched it with calm, tired eyes. He picked up the lonely cup from the ledge and held it out toward {name} with both hands.",
     "\"I never could pour it out,\" he said. \"It seemed like giving up on him. But the sun is coming, and I think my kettle is ready to rest.\" His outline wavered like heat over a road. \"Would you drink it for him? Or tell me I may stop?\"",
     "The warm clay cup hung between them, and {name} felt the whole night balanced on it. {name} could run for the cold, bright door of {place}, stay perfectly still and let the moment pass, or answer the old tea-seller with the words he was waiting to hear."
    ]
   }
  ],
  "endings": {
   "run": "{name} slipped away through the gate into the grey morning, feet quick on the cold ground. At the corner, {name} looked back. The stove was gone, the cups were gone, and only one clay cup remained upside down on the ledge near {place}, with a thread of steam still rising from beneath it.",
   "stay": "{name} stayed still. The tea-seller waited a moment, then sat on an upturned crate and drank the cup himself, slowly, with a long contented sigh. The kettle's whistle sank to a hum, then to nothing. When the sun climbed over {place}, {name}'s hands were still warm, and the crate was empty.",
   "answer": "\"You kept your promise,\" {name} said, \"and he knows it. Please rest now.\" The tea-seller bowed, shut the stove door with a small clang, and dissolved in a drift of ginger-scented steam. {name} drank the last cup alone, slowly, and the warmth of it lasted all the way home, and well into the next week."
  }
 },
 {
  "level": "mild",
  "title": "Saucers Left Out at {place}",
  "tagline": "The empty saucers were full by morning.",
  "chapters": [
   {
    "title": "A Row of Empty Saucers",
    "entity": "Waiting saucers",
    "p": [
     "{name} spent the night at {place} because there was a deadline, a laptop, and no place quieter. Near {spot}, {name} found a row of chipped saucers lined against the wall, every one empty and spotless, as if licked clean a long time ago.",
     "They were set out carefully, evenly spaced, each with a small folded scrap of cloth beneath it. {name} thought it was an odd thing to find in such a place, and an oddly sweet one, like finding a welcome mat in a ruin.",
     "Soon after {time}, a faint sound drifted out of the dark: a low, rolling, comfortable rumble, like a tiny engine. {name} knew it at once from home, though it did not make sense here. It was the purring of a cat, and it was coming from every direction."
    ]
   },
   {
    "title": "Eyes in the Dark",
    "entity": "Glimmering eyes",
    "p": [
     "Pairs of small green lights opened in the shadows around {place}, one pair, then four, then a dozen, hovering at the height of a kitten's head. They did not blink. They did not come closer. They only watched {name} the way a crowd watches a stranger at the door.",
     "{name} held out a hand and said hello in the soft voice used for animals. A pair of lights drifted nearer, and something warm brushed against {name}'s ankle, light as a breath. But when {name} looked down, there was only air and a drift of old dust.",
     "The saucers by {spot} gleamed. A white film spread across the bottom of the first one, filling slowly upward until it brimmed with fresh milk. Then the next filled, and the next. There was no jug, no hand, and no one pouring at all."
    ]
   },
   {
    "title": "The Gathering",
    "entity": "A crowd of phantom cats",
    "p": [
     "They came out of the dark in ones and twos: tabbies and tortoiseshells, a one-eared black tom, a ginger with a limp. They were pale and see-through, like cats drawn in pencil, and they drank daintily from the saucers, tails curled around their feet.",
     "A tiny grey kitten climbed onto {name}'s shoe, turned three times, and settled. {name} did not dare to move. The purring had grown so deep that it seemed to hum through the floor of {place}, and {name} felt the strange urge to hum along.",
     "Beneath the purring there was another sound, thin and tuneless, from somewhere in the dark beyond {spot}. A woman's voice, singing softly to herself, the way people sing when they have been alone a long time and have grown used to it."
    ]
   },
   {
    "title": "The Woman With the Milk Jug",
    "entity": "Ghost of the cat-feeder",
    "p": [
     "She appeared slowly: a small, round old woman in a faded shawl, with a dented jug in the crook of her arm and a pocketful of crumbs. She looked at the cats first, then at {name}, and her face crinkled up into a smile the size of the room.",
     "For thirty years, she told {name}, she had fed every stray that wandered into {place}. Cold nights, rainy nights, nights when she could barely walk. She had promised each of them that nobody who came here would ever go hungry. \"They believed me,\" she said. \"So here we all are.\"",
     "\"They keep coming, even now,\" she added, stroking a ghostly head. \"I keep pouring. But my jug has gone very light these past few nights.\" She tipped it toward {name} and showed an empty gleam at the bottom. \"I fear I am running out of what I have to give.\""
    ]
   },
   {
    "title": "The Last of the Milk",
    "entity": "The thinning jug",
    "p": [
     "{name} sat with the cats for a long while. They learned each one's name, because the woman introduced them with great pride: Biscuit, Captain, Madam Fluff, a tiny scrap called Dot. Each cat bumped {name}'s knee as its name was spoken, as if checking they had heard properly.",
     "But the saucers were emptying faster than they filled. The woman poured the last drops from her jug with careful, shaking hands, and the milk ran out before the final saucer was full. The cats watched her, whiskers still, ears turned politely down.",
     "\"I never could bear to send one away hungry,\" she said, and her outline was thinning like steam. Outside {place}, the sky had begun to pale. \"It seems that I can no longer manage it by myself. I have never asked a stranger for anything before, dear, but I am asking.\""
    ]
   },
   {
    "title": "One Saucer Short",
    "entity": "The woman, fading",
    "p": [
     "The final saucer sat empty near {spot}, and in front of it a small grey kitten was waiting, tail wrapped around its paws. The old woman held the dented jug out to {name} with both hands, and it weighed nothing, nothing at all.",
     "\"A promise only needs someone to hold the other end,\" she said. \"Not forever. Just tonight, and perhaps one night more, until the last of them are ready to go.\" Her smile trembled. \"But I will not hold it against you if you would rather not.\"",
     "The jug hung there, patient and light. {name} could run for the door while the sky turned pink, stay perfectly still and let the old woman decide, or answer her at last, with a nod, a kind word, and the empty jug taken into both hands."
    ]
   }
  ],
  "endings": {
   "run": "{name} ran, and the light bloomed over {place} as the door swung shut behind them. Safe in the morning, {name} paused for breath. A grey kitten sat on the doorstep, solid and alive, blinking up in the sun. Beside it stood a single clean saucer, filled to the very brim with milk.",
   "stay": "{name} stayed still, and the kitten curled into their lap, warm and weighty and real. The woman set down her jug with a sigh of relief and sat beside {name}, humming. At sunrise she was gone, and the cats were gone, but a dent in the stone floor smelled faintly of milk and shawl wool.",
   "answer": "{name} took the empty jug and promised to fill the saucers tomorrow, and the day after. The old woman wept, then laughed, then simply faded into the sunrise, still smiling. When {name} looked down, the jug was heavy with milk, and a grey kitten was already winding around {name}'s ankles, purring."
  }
 },
 {
  "level": "mild",
  "title": "Evening Class for One",
  "tagline": "The chalk was squeaking on its own.",
  "chapters": [
   {
    "title": "The Lit Classroom",
    "entity": "A classroom light",
    "p": [
     "{name} had stayed late at {place} to finish some work, and by the time the work was done, the rest of the building had gone dark. Only one room still glowed, down a corridor that {name} did not remember being so long. A soft yellow light spilled under the door.",
     "The glow had the warm shade of an old bulb, the kind nobody makes any more. {name} walked toward it, past {spot}, and listened. A sound was coming from inside, small and dry and rhythmic, like a tiny animal scratching its way along a wall.",
     "It was chalk. Someone was writing on a blackboard, one slow letter at a time, pausing to think, then writing again. {name} pushed the door gently open. The room was empty, rows of old desks lined up in the dust, and a sentence was half finished on the board."
    ]
   },
   {
    "title": "A Sum on the Board",
    "entity": "Chalk without a hand",
    "p": [
     "A sum stood on the blackboard, written in careful, slanted handwriting. It was a long division, tidy as a row of stitches, and it stopped halfway. The chalk lay in the tray, and its dust still floated in the air as if someone had only just stepped away.",
     "{name} looked around for the writer. Nobody. Only the rows of desks, one of them pulled out slightly as if a student had just stood up. A single chair at the front was drawn back for a teacher who was, apparently, still thinking.",
     "Then the chalk lifted by itself and tapped the board twice, right beside the unfinished line. It was not a threat. It felt more like a patient gesture, the way a teacher waits for a slow student to get it, with a small encouraging cough."
    ]
   },
   {
    "title": "Please Take Your Seat",
    "entity": "An invisible teacher",
    "p": [
     "A voice spoke, light and dry as an old page. \"Please take your seat,\" it said. \"We begin without delay.\" {name} laughed nervously, then realised the voice had not been joking. A chair scraped itself back, and the nearest desk waited with its lid open.",
     "{name} sat. It seemed rude not to. The desk was carved all over with tiny initials and drawings, a whole history of boredom and friendship. A cold, chalky scent hung in the air, like winter classrooms, wet coats and the first page of a new notebook.",
     "\"Let us review,\" said the voice. A soft shape gathered at the front, a thin figure in a long coat with glasses pushed up into silver hair. It was blurred, like a photograph left in the sun, but its smile was perfectly clear. \"Good evening, {name}.\""
    ]
   },
   {
    "title": "The Last Lesson",
    "entity": "The evening-class teacher",
    "p": [
     "The teacher had run an evening class at {place}, the kind for people who worked all day and studied after dark. Cooks, drivers, tailors, everyone came tired and left proud. \"My best students,\" the figure said. \"They worked twice as hard as anyone.\"",
     "One winter night the class was nearly over, with just a single sum left to finish. Then something happened, an ending that the teacher would not describe, and the lesson was never completed. Since then, every evening, the chalk had waited for someone to finish it.",
     "\"I cannot leave a problem unsolved,\" the teacher admitted, with a small embarrassed shrug. \"It is a terrible habit. Students came and went, years passed, but nobody ever stayed long enough to see the end of the board. Nobody except you, {name}.\""
    ]
   },
   {
    "title": "Eyes on Your Own Work",
    "entity": "A patient ghost teacher",
    "p": [
     "{name} looked at the board and the numbers swam, as numbers do at that hour. The teacher floated closer, glasses glinting. \"Take your time. Show your working. There is no hurry in learning.\" The words were so kind that {name}'s hands stopped shaking.",
     "Step by step, {name} began. Bring down the next digit. Multiply. Subtract. The chalk felt warm, almost alive. Behind {name}, a faint rustle of other students seemed to settle into the empty desks, and murmurs of encouragement drifted through {spot}.",
     "The sum was one line from finishing. {name} felt the whole room leaning in, desks and walls and old coats on hooks, all of them breathing together. Outside, the window had paled to the colour of dishwater. Dawn was close, and the last digit hovered in {name}'s mind."
    ]
   },
   {
    "title": "The Final Digit",
    "entity": "The teacher, waiting",
    "p": [
     "The teacher held very still, hands clasped, the way every teacher does at the moment a student almost gets it. \"You know it,\" came a whisper. \"I can see that you know it.\" The chalk pulsed warmly between {name}'s fingers, ready to write.",
     "But writing the answer would end the lesson, and perhaps end the teacher too. {name} could feel it, the way a room knows when a bell is about to ring. The thin figure smiled bravely, as though it did not mind, as though it never would.",
     "The corridor behind {name} was free and quiet. {name} could leave the desk and run, or sit unmoving and let the chalk hang in the air as it always had. Or {name} could write the last digit and finally give the teacher what no student ever had."
    ]
   }
  ],
  "endings": {
   "run": "{name} grabbed a bag and hurried out into the cold grey morning, the sum unfinished. For a week afterwards, every notebook {name} opened had a faint chalk smudge on the final page, and a neat slanted note in the margin: \"Come back when you are ready. There is no hurry in learning.\"",
   "stay": "{name} sat without moving, and the chalk drifted slowly back to its tray. The teacher gave a long, satisfied nod, as if the waiting itself had been a kind of answer. At dawn the light came through the windows and the figure faded gently, leaving a lingering smell of chalk and an open desk lid.",
   "answer": "{name} wrote the final digit, and the chalk squeaked once, cheerfully. \"Correct,\" said the teacher, and the classroom filled with a soft rustle of applause from empty desks. The figure bowed, glowing, and lifted away like chalk dust into the sunrise. On the board, in neat slanted letters, was one word: \"Dismissed.\""
  }
 },
 {
  "level": "mild",
  "title": "The Fair That Never Packed Up",
  "tagline": "Paper garlands swayed in a windless night.",
  "chapters": [
   {
    "title": "Music from an Empty Field",
    "entity": "A distant fairground tune",
    "p": [
     "{name} was walking home late, taking a shortcut around {place}, when the sound of music floated across the dark. It was a bright, tinny, joyful tune, played on instruments that were just slightly out of tune. It sounded like a fair, and there was no fair anywhere.",
     "The path ran beside {spot}, and the music grew louder as {name} approached. Underneath the tune there was a soft hum of crowds, the clink of glass bangles, a child's laugh, a vendor shouting the price of something sweet and fried and wonderful.",
     "{name} stopped. Where the empty field should have been, there was a glow. A faint string of coloured bulbs hung between poles, swaying although no wind blew. And at the far end, slowly turning against the stars, was the shape of a very old wheel."
    ]
   },
   {
    "title": "The Gate of Paper Garlands",
    "entity": "A ghostly fairground",
    "p": [
     "The entrance was a bamboo arch hung with paper garlands, red and yellow and green, all of them faded as old photographs. No ticket booth stood nearby, but a small tin cup sat on a stool, and in it a few coins from long ago caught the light.",
     "{name} stepped through, almost without choosing to. The sounds sharpened at once. Stalls lined the lanes, each with its shutters open and its lamps lit. Behind the counters, the shapes of stallholders moved and nodded, and every one of them looked up as {name} passed.",
     "Nobody spoke, but everybody seemed glad. A bangle seller lifted a handful of colours, a tea vendor tipped a kettle that poured steam but no tea, and a ghostly puppet danced on a string. It felt like being welcomed at the door of a very large, very old family party."
    ]
   },
   {
    "title": "Sweets Made of Moonlight",
    "entity": "The stallholders",
    "p": [
     "At a sweet stall near {spot}, a round, smiling vendor pressed a leaf of something into {name}'s hand. It was a sticky golden spiral, warm and fragrant, and it tasted of sugar, cardamom and a childhood memory {name} could not quite place. It melted instantly into soft light.",
     "The wheel at the end of the lane creaked around, carrying empty seats up into the dark and down again. Folk musicians strummed in a corner. A juggler tossed glowing balls that never fell. Everyone was laughing, but the laughter had a strange, slightly echoing edge.",
     "{name} noticed that the fair had no end to it. Lane after lane stretched on, each crowded and bright, but every face looked toward the gate, as though waiting for someone. And on every stall hung a hand-painted sign with the same line: \"Last day of the fair.\""
    ]
   },
   {
    "title": "The Last Day of the Fair",
    "entity": "A fair that cannot end",
    "p": [
     "An old man with a drum under his arm drew near, his moustache white, his smile enormous. He was the fair's organiser, he explained, and this was its final evening, the grandest one yet. \"We have been celebrating,\" he said, \"for a very long time. Perhaps too long.\"",
     "Years ago, on the last night, the fair was so happy that nobody wanted to pack up. They decided to play one more song, then one more, then another. Somehow the song never finished, and the night never quite ended, and the fair simply stayed.",
     "\"But now we are tired,\" the old man confessed, with an easy laugh that did not quite hide it. \"Happy and tired. We cannot stop by ourselves. A fair needs a last visitor to close it properly, someone to say that it was lovely.\" And he looked straight at {name}."
    ]
   },
   {
    "title": "One More Ride",
    "entity": "The ghost organiser",
    "p": [
     "The wheel slowed, bringing a single swinging seat down to the ground in front of {name}. The old man gestured, grinning. \"The last ride of the last day. It is the tradition. Whoever takes it, the fair may close.\" The seat rocked gently, as if it could hardly wait.",
     "{name} climbed in. The wheel lifted slowly, and the fairground spread out below like a spilled jar of lanterns. All of the stallholders waved their hands, the juggler tossed his glowing balls higher, and the music swelled into something so tender it almost hurt.",
     "From the top, {name} could see beyond the fair, where the ordinary dark field began. Past it, at the edge of {place}, the first thin line of dawn was starting to pale. The lights below dimmed, one by one, as though the whole fair were holding its breath."
    ]
   },
   {
    "title": "The Closing Song",
    "entity": "The whole fair, waiting",
    "p": [
     "The wheel stopped at the very top. Below, the whole fair had gathered in the central lane, faces turned upward, hands clasped. The old man raised his drum. \"One last song,\" he called, and his voice carried across the field. \"And then, if our guest allows, we may go home.\"",
     "The drum began a slow, rolling beat. Every stall lamp flickered in time. {name} felt the invitation settle gently, the way a hand rests on a shoulder. There was no force in it, only a long, kind, hopeful hush, and the faintest shimmer of dawn on the horizon.",
     "{name} could climb down and hurry home before the sunrise. Or {name} could sit quietly and listen, letting the song play out in its own time. Or {name} could lean over the edge of the seat and call down the one thing the fair had waited so long to hear."
    ]
   }
  ],
  "endings": {
   "run": "{name} slipped from the seat at the bottom of the ride and hurried across the dark field toward home. Behind, the music did not stop, only grew softer and kinder, until it was nothing but a hum in the grass. By morning the field was empty, but one paper garland lay on the path, still warm, still waiting.",
   "stay": "{name} sat in the swaying seat and let the song play out. It lasted a very long time, and every note was gentle. As the sun came up, the lamps faded one by one, the stallholders waved, and the wheel slowly turned itself into a stand of old trees. {name} woke on the grass with a sticky golden taste on the tongue.",
   "answer": "\"It was lovely!\" {name} called down, and the whole fair cheered. The drum stopped, the lamps went out in a sweeping wave of gold, and the old man took off his hat and bowed. As the sun rose, the field was silent, but in {name}'s pocket sat a small tin coin, warm as a hand, with the word \"Thanks\" scratched on it."
  }
 },
 {
  "level": "mild",
  "title": "A Hum for the Sleeper",
  "tagline": "A lullaby drifted through the walls.",
  "chapters": [
   {
    "title": "A Tune Too Soft to Place",
    "entity": "A distant humming",
    "p": [
     "{name} had taken a room at {place} for the night, tired after a long journey, and had expected to fall asleep at once. But sleep would not come. Instead, a very faint sound threaded through the walls, so low that {name} wondered whether it was only a pipe settling in the cold.",
     "It was a tune. Slow, wordless, repeating, the kind of melody that rocks itself. It rose and fell like breath, and it seemed to come from everywhere at once, from the ceiling, from {spot}, from the very wall beside {name}'s pillow.",
     "{name} lay still, listening. The hum was so gentle that it was hard to feel afraid. It reminded {name} of something half forgotten, a warm room and a soft voice a very long time ago. Then, slowly, the hum stopped, as if the singer had noticed that someone was listening."
    ]
   },
   {
    "title": "The Rocking Chair",
    "entity": "An unseen singer",
    "p": [
     "The silence did not last. A creak followed, slow and regular, like a wooden rocker moving on old boards. {name} sat up and listened. The creak came from the corridor outside, right past the door, then settled and began rocking in one place.",
     "The humming started again, even softer, and this time it was clear that it was aimed at something. It was gentle and coaxing, the way anyone hums to a very small, very sleepy listener. The tune wound up and down, never hurrying, never ending.",
     "{name} crept to the door and eased it open. The corridor was dim. Near {spot}, an old chair rocked by itself, in the faint shape of someone sitting. The chair leaned forward, back, forward, back, and the song flowed out of the empty air above it."
    ]
   },
   {
    "title": "The Empty Cradle",
    "entity": "The humming nurse",
    "p": [
     "At the end of the corridor a door stood ajar, and through it {name} could see a small room. In the middle, beneath a ribbon of pale moonlight, stood an old wooden cradle, its blanket folded neatly, its tiny pillow dented as if someone had slept there once, long ago.",
     "The rocking chair turned slightly to face {name}. The shape in it grew a little clearer. A woman in a plain shawl, her hair coming loose, her eyes closed, her arms curved around a bundle of nothing at all. She did not look up. She kept humming.",
     "{name} stood quietly, afraid to break the spell. There was nothing frightening here, only a tenderness so strong it felt like pressure in the air. The song was a gift meant for one listener, and that listener was not in the cradle. Not any more."
    ]
   },
   {
    "title": "A Child Grown Long Ago",
    "entity": "The old nurse",
    "p": [
     "At last the humming ended, and the woman opened her eyes. They were soft and tired and kind. \"Forgive me,\" she said. \"I did not mean to wake a guest.\" She had worked at {place} as a nurse, long ago, and had looked after a small child through many sleepless nights.",
     "The child had grown up long since. Every family had left. But the nurse had never learned that the work was finished, and so each night she took her seat, wrapped the empty blanket, and hummed the same tune. \"They always slept better when I sang,\" she said, smiling faintly.",
     "\"I do not know how to stop,\" she admitted, and the words came out small. \"If I stop singing, who will watch over them? What if they wake in the dark?\" And she looked at {name} with a worry so old and loving that {name} felt it settle in the heart."
    ]
   },
   {
    "title": "The Song Needs an Ending",
    "entity": "A lullaby without an ending",
    "p": [
     "{name} sat down on the floor beside the rocking chair, because it seemed the polite thing to do. The nurse hummed a few bars, and {name} found the tune curling in the mind like old smoke, as familiar as a scent from a grandparent's kitchen.",
     "\"There is a last verse,\" the nurse said slowly, frowning. \"The one that tells the sleeper that all is safe and the night is nearly over. But I have forgotten it. Every night I begin, and every night I reach the same place, and then the tune simply runs out.\"",
     "She hummed to the very point where it stopped, and {name} listened, heart thudding. The silence at the end of that phrase had a shape, like a missing stair. Outside the window, the dark sky was thinning toward grey, and the cradle seemed to wait with the rest of the room."
    ]
   },
   {
    "title": "Find the Last Line",
    "entity": "The humming nurse, waiting",
    "p": [
     "The nurse began the tune again, and this time her voice trembled, as if she knew that something was different. The rocking chair creaked slower. The moon slid out of the window and a first, thin ribbon of sunrise slid in. The tune climbed, reached its high note, and hung.",
     "{name} could feel the missing ending sitting just beyond the next breath, a melody that had been waiting years to be found. It was not clear where it came from. It rose, soft and certain, somewhere between memory and invention, a phrase that fit like a key.",
     "{name} could hurry from the room and leave the old song as it was. {name} could sit quietly and let the nurse hum on through the dawn. Or {name} could take a breath and sing the last line aloud, the one that tells every sleeper they may rest."
    ]
   }
  ],
  "endings": {
   "run": "{name} backed out of the doorway and hurried along the corridor, down the stairs, into the grey street. The humming followed gently, never chasing, only keeping company. By the time {name} reached the corner, it had faded to a whisper. Still, that evening and many evenings afterwards, a soft, unfinished tune drifted into {name}'s dreams.",
   "stay": "{name} stayed on the floor, still and quiet, while the nurse hummed softly through the dawn. The light grew. The rocking slowed. When the sun reached the cradle, the chair stopped, the blanket stirred once as if tucked in by an invisible hand, and the room was only a room, warm and calm, smelling faintly of lavender.",
   "answer": "{name} sang the last line, low and shaky, and the nurse's eyes filled with light. \"That is it,\" she whispered, \"that is how it ends.\" She rose from the chair, tucked the blanket once more, and smiled as she faded into the sunrise. The cradle rocked once, then stood still. The whole house breathed out, and slept."
  }
 },
 {
  "level": "mild",
  "title": "Open Till the Last Customer",
  "tagline": "A shop sign flipped to open by itself.",
  "chapters": [
   {
    "title": "A Light Where No Shop Stood",
    "entity": "A shop that should not exist",
    "p": [
     "{name} had missed the last connection and was wandering the empty lanes around {place}, hunting for somewhere to sit until morning. Everything was shuttered. Even the streetlamps were dim. Then {name} noticed a faint golden glow, spilling onto the cobbles from a doorway that was surely not there earlier.",
     "A narrow little shop sat between two dark buildings, near {spot}. Jars lined the windows. A brass bell hung above the door. A hand-painted sign swung gently, though the air was still, and the paint on it read, in curling letters, \"Open Till the Last Customer.\"",
     "As {name} watched, a small card in the window flipped itself from Closed to Open, with a cheerful little clack. The door swung inward a few inches, and a smell drifted out, warm and sweet, of tea leaves and paper and polished wood. It felt like an invitation."
    ]
   },
   {
    "title": "The Bell Above the Door",
    "entity": "A ringing shop bell",
    "p": [
     "{name} stepped inside, and the bell above the door jingled, bright as a spoon on a glass. The shop was crowded with shelves, each one packed to the ceiling with tins, bottles, spools of ribbon, bundles of pencils and boxes of buttons in every possible colour.",
     "Nobody stood behind the counter, yet the lamps were lit and the scales swayed gently. A ledger lay open beside an old brass till. Dust covered every shelf, but the air was somehow fresh, as though someone had only just finished sweeping.",
     "\"Good evening!\" said a warm voice from nowhere in particular. A feather duster hopped through the air, polishing a jar. \"Do come in, {name}. We are open. We are always open. May I help you find something? Or just keep you company while you decide?\""
    ]
   },
   {
    "title": "Everything You Never Knew You Needed",
    "entity": "The ghost shopkeeper",
    "p": [
     "A shape gathered behind the counter, plump and neat, with round spectacles and a tape measure draped like a scarf. The shopkeeper beamed. \"I sell small necessities,\" the figure said. \"The sort of thing a person suddenly needs after dark. A safety pin. A birthday candle. A stamp.\"",
     "{name} laughed, and realised that, oddly, {name} did need something. A hairpin for a loose strap. A button for a coat. Each time {name} thought of it, the shopkeeper's hand reached unerringly to the right drawer, and slid the thing across the counter with a flourish.",
     "\"No charge tonight,\" said the shopkeeper, waving off the coins. \"Not for the last customer.\" The words were light, but {name} noticed the shopkeeper glance at the window with a hope so bright it was almost painful. Every shelf seemed to lean toward the door."
    ]
   },
   {
    "title": "Waiting for the Last Customer",
    "entity": "A shopkeeper who cannot close",
    "p": [
     "Over tea in tiny cups, the shopkeeper told the tale. Years ago the shop had been the most loved in the lane, a place where every neighbour stopped. On the last night before it was meant to close for good, the shopkeeper had promised to stay open until the final customer came.",
     "\"I thought it would be an hour,\" the shopkeeper said, polishing a spoon. \"But there was always one more person who might need something. One more lamp to light. One more neighbour to serve. I could not put up the shutters while there was still someone who might knock.\"",
     "And so the shop had stayed open, through winters and monsoons and quiet decades, long after the lane had emptied. \"I have served a great many customers since,\" the shopkeeper added, with a proud little smile. \"But none have been the last. Until, I hope, tonight.\""
    ]
   },
   {
    "title": "The Closing Ledger",
    "entity": "The ghost shopkeeper's ledger",
    "p": [
     "The shopkeeper opened the great ledger and showed {name} the final page. Down the margin ran a column of names, hundreds of them, each ticked off in neat blue ink. At the very bottom was a blank line, with a space beside it, and a pen resting patiently in the fold.",
     "\"One more entry,\" the shopkeeper said, \"and I may close.\" The voice trembled, only slightly. \"It is not that I want to leave. I have loved every day. But a shop, like a story, deserves an ending, and I think I have been very tired for a very long time.\"",
     "Outside, the black windows were turning dark blue, then a soft grey. The shelves began to dim, jar by jar. The brass bell trembled above the door, as if it could hear the morning coming. {name} stood beside the ledger, the pen cool and light in the fold."
    ]
   },
   {
    "title": "Sign Here, Please",
    "entity": "A shopkeeper at the end of the day",
    "p": [
     "The shopkeeper straightened the ledger, folded both hands, and waited with the exquisite politeness of someone who has waited a very long time. \"Of course, you are free to leave,\" the voice said. \"You came in only for shelter. You owe this shop nothing at all.\"",
     "But the whole room was holding its breath. Every tin, every ribbon, every button in its box seemed to lean toward {name}. The brass till clicked softly. A thin finger of dawn crept under the door and touched the first shelf, and the nearest jar began, very gently, to fade.",
     "{name} could step out through the bell and let the shop stay open as it always had. {name} could stand quietly and let the shopkeeper decide. Or {name} could pick up the pen, write a name in the last line, and be, at last, the final customer."
    ]
   }
  ],
  "endings": {
   "run": "{name} slipped out through the door, and the bell chimed softly behind. In the pale morning, the lane was empty and the shop was gone, but a small paper bag sat on the cobbles. Inside, a button, a pencil and a single wrapped sweet. The bag was still warm, and on it, in curling letters, was written: \"Come again.\"",
   "stay": "{name} stayed very still, and the shopkeeper smiled and began, slowly, to put up the shutters, one at a time, as dawn crept in. When the last jar had dimmed, a gentle, grateful sigh filled the room, and the sign in the window flipped to Closed. {name} woke on a bench in the lane, a warm sweet in hand.",
   "answer": "{name} took the pen and signed the last line. The ledger glowed, the till rang out one bright note, and the shopkeeper wiped away a tear. \"Thank you for shopping,\" the figure said, turned the sign to Closed, and dissolved into sunrise. When {name} looked back, the lane was bare, but a small brass bell sat in {name}'s pocket."
  }
 },
 {
  "level": "mild",
  "title": "The Clerk of Lost Things",
  "tagline": "Everything lost finds its way back.",
  "chapters": [
   {
    "title": "Pockets Full of Nothing",
    "entity": "Unseen watcher",
    "p": [
     "{name} was the last one awake at {place}, and the quiet had a weight to it. It was {time}, and the lights hummed low. {name} patted every pocket twice, then a third time. The small brass keyring they always carried was gone, and the loss itched like a missing tooth.",
     "They retraced the evening in their head. Bag, desk, corridor, and back again. Nothing. Frustrated, {name} sat down near {spot} and decided to look properly in the morning, though sleep was clearly not coming. The air smelled faintly of old paper and polished wood.",
     "Then, from somewhere close, came a soft sound: a tiny jingle, like a handful of keys being set down one by one. {name} looked up. Nobody was there. But a small paper tag now lay on the floor, tied with string, and it had not been there before."
    ]
   },
   {
    "title": "The Paper Tag",
    "entity": "Tag-tying presence",
    "p": [
     "{name} picked the tag up. In looping, careful handwriting it read: Found, one brass keyring. Claim at the counter. The ink was still damp enough to smudge. {name} turned it over twice, sure that someone was playing a joke, and looked around {place} for a face.",
     "There was nobody. Yet as {name} stood, a second jingle chimed from {spot}. They walked toward it slowly and found a neat row of small things laid on the floor: a hair clip, a single glove, a chewed pencil, a faded ticket stub. Each wore its own tag.",
     "None of them were {name}'s. All of them looked as though they had waited a very long time. {name} felt oddly guilty, as if walking past forgotten things were rude. At {time}, the jingling drew nearer and then, politely, stopped right beside them."
    ]
   },
   {
    "title": "A Counter Out of Nowhere",
    "entity": "The Clerk",
    "p": [
     "A shape drew itself in the air near {spot}: a wooden counter with a brass bell, a heavy ledger, and a lamp with a green shade. It had not been there, and then it simply was. Behind it stood a tall figure in a faded apron.",
     "The Clerk had no face worth describing, only a gentle, tired outline and half-moon spectacles floating where eyes should be. They tapped the bell once. Ding. Then they slid the ledger across the counter and nodded at {name}, as clearly as a person says: sign here, please.",
     "{name} did not sign. Not yet. But their fear had drained away, replaced by curiosity. Nothing about this felt cruel. It felt patient, like a shopkeeper at closing time who would happily stay open one more hour for a customer who looked lost."
    ]
   },
   {
    "title": "The Unclaimed Shelf",
    "entity": "The Clerk",
    "p": [
     "The Clerk lifted a hand toward a shelf that had not existed a minute ago. It was long and crowded with tagged objects, each one lost by someone who never came back for it. Some were decades old. The Clerk knew every one by heart.",
     "In a whispery voice, like pages turning, the Clerk explained. Long ago they had worked here, collecting whatever people left behind, and they had promised to return every single thing. But owners moved on, and the Clerk, stubborn and dutiful, never stopped keeping the shelf.",
     "That was why they lingered. Not from sorrow, only from work undone. One item remained that the Clerk could not place, and they held it up: a small brass key, worn smooth. Perhaps, the Clerk murmured, {name} might know whose it was."
    ]
   },
   {
    "title": "The Ledger's Last Line",
    "entity": "The Clerk",
    "p": [
     "The Clerk returned {name}'s own keyring with a small bow. It had slipped under the floorboards near {spot}, they said, and they had been so pleased to find it. {name} thanked them, amazed. The metal was warm, as if freshly held.",
     "Then {name} noticed the ledger lying open. Every line was a lost object, a date, a note: Returned. Returned. Returned. The final entry, though, was in a trembling hand. It read: Found, one clerk, wandering. Owner unknown. {name} felt a lump rise in their throat.",
     "The Clerk saw {name} reading and went very still. The green lamp flickered. In all their years, they admitted quietly, they had returned a thousand things and never once thought of themselves as lost. Near {spot}, a door as thin as breath began to open."
    ]
   },
   {
    "title": "Do You Claim This?",
    "entity": "The Lost Clerk",
    "p": [
     "The door showed only a pale light, the colour of early morning, and far beyond it something that might have been a kitchen, a table, a lamp left burning. The Clerk looked at it, then at the key, then at {name}. At {time}, they pushed a pen across the counter.",
     "Do you claim this? the Clerk asked, in a very small voice. A claim needs a witness, they explained, someone who will say aloud that a thing is not forgotten. Those were the rules. {name} understood that the Clerk could not walk through that door unclaimed.",
     "The pen lay on the ledger, trembling gently. The soft rustle of a hundred tiny tags rose and fell around {place}, like a crowd holding its breath. {name} could back away, keep perfectly still and hope it passed, or speak up. The Clerk waited, hands folded, hopeful and afraid."
    ]
   }
  ],
  "endings": {
   "run": "{name} ran, and the rustling chased them gently down every stair, never closer than a whisper. At dawn they crept back to {place} in gold light. The counter was gone, but on the floor lay one new tag in looping ink: Still open, whenever someone is ready. {name} left it exactly where it was, and smiled all the way home.",
   "stay": "{name} stayed absolutely still, barely breathing, and the Clerk understood. They bowed, picked up the pen themselves, and wrote their own name on the last line, then stamped it: Claimed. The door opened wide onto morning. By dawn the counter had faded, leaving only a warm smell of paper and lamp oil at {spot}.",
   "answer": "{name} picked up the pen and signed: Claimed, by a friend. The Clerk made a small sound of joy, stamped the page, bowed low, and walked through the door into a bright kitchen. At sunrise, {name} found a final tag tied to their keyring in looping ink: Returned. Do visit again, if you ever get lost."
  }
 },
 {
  "level": "mild",
  "title": "The Gardener Who Watered the Dark",
  "tagline": "Something is growing where nothing should.",
  "chapters": [
   {
    "title": "Wet Earth, Dry Floor",
    "entity": "Unseen watcher",
    "p": [
     "{name} could not sleep at {place}. Too many thoughts, too many tomorrows. At {time} they gave up, sat up, and noticed something strange: the room smelled of wet earth, the rich, cool smell of a garden just after rain. The windows were closed. The floor was dry.",
     "{name} sniffed again. Crushed green stems, damp soil, a trace of something sweet like jasmine. It was lovely, and that was what made it odd. Nothing nearby could possibly smell like this. {name} pulled a blanket around their shoulders and listened.",
     "Somewhere beyond {spot}, there was a gentle sound, like a light shower pattering on leaves. It stopped, moved a few steps, and began again, as if someone were walking slowly along a row of plants and giving each a drink."
    ]
   },
   {
    "title": "Footprints of Soil",
    "entity": "Unseen watcher",
    "p": [
     "{name} followed the sound. Beside {spot}, a line of small dark footprints crossed the floor, each one crumbly with fresh soil. They were broad and worn, the footprints of someone in sturdy old boots. They did not lead away from anywhere. They simply began, and carried on.",
     "{name} crouched to touch one. The soil was cool and damp and perfectly real. A tiny green shoot was already poking out of the heel print, unfurling two pale leaves as {name} watched. The shower sound drifted on, patient and unhurried.",
     "At {time}, the footprints turned a corner in {place} and {name} followed, half afraid and half enchanted. Each step left a few more shoots behind, and the smell of rain-soaked earth grew so strong that {name} could almost taste it."
    ]
   },
   {
    "title": "The Garden That Was Not There",
    "entity": "The Gardener",
    "p": [
     "The floor ahead was no longer floor. It was a long bed of dark soil, edged with stones, and in it grew hundreds of pale sprouts, each glowing faintly, like candles seen through frosted glass. {place} had folded itself around a garden that should not exist.",
     "A stooped figure moved between the rows, wearing a wide hat and carrying a battered watering can. Water fell from the spout as silver threads. The Gardener did not turn around, only hummed quietly and tipped a drink to each shoot in turn.",
     "{name} stood at the edge of the bed, afraid to step on anything. The Gardener paused, tilted the hat in their direction, and gave a slow nod, the kind a host gives a guest who has finally found the back door. Welcome, said the nod. Mind the seedlings."
    ]
   },
   {
    "title": "What the Seedlings Are",
    "entity": "The Gardener",
    "p": [
     "Each sprout, the Gardener explained without words, was a person. Every glowing shoot stood for someone who had passed through {place} and been kind to a stranger, however small. A held door, a shared meal, a hello in a lonely hour. The Gardener planted each one and watered it through the night.",
     "Long ago, the Gardener had been the caretaker here. They had learned that kindness is a kind of seed: it does nothing unless someone stays up with it. So they stayed, season after season, long after the building forgot their name, tending a garden no living eye could see.",
     "{name} walked the rows slowly. Some sprouts were tall and heavy with buds. Some were new. Near {spot}, one patch of earth was bare, with a little wooden marker standing in it, and the Gardener kept glancing at that marker as though it was the sore point of the whole garden."
    ]
   },
   {
    "title": "A Seed in the Pocket",
    "entity": "The Gardener",
    "p": [
     "The Gardener beckoned. {name} crept closer and read the marker, and their breath caught. It bore their own name, in neat looping letters, painted long before {name} ever came to {place}. The bare plot had been kept empty for them, patiently, for years.",
     "Something rustled in {name}'s pocket. They reached in and found a paper twist of seeds, something a friend had pressed into their hand when they left, saying only: plant these somewhere you feel at home. They had forgotten them entirely.",
     "The Gardener's can stopped pouring. Their shoulders shook with a silent, delighted laugh. At {time}, the whole glowing garden seemed to lean toward {name}, every shoot straining gently, as if the whole night had been waiting for this one small gift."
    ]
   },
   {
    "title": "The Last Empty Plot",
    "entity": "The Gardener",
    "p": [
     "The Gardener held out a small silver trowel, handle first. Their hand was made of fog and sunlight, but the offer was perfectly clear. The bare plot waited, dark and soft and ready, and the glow of the other sprouts brightened as if holding their breath.",
     "The east window of {place} had begun to turn the colour of weak tea. Dawn was coming. The Gardener glanced at it, and at the can, and at {name}. They had watered in the dark for so long, and they had never once been thanked.",
     "{name} held the seeds, the earth-smell wrapping around them like a warm coat. They could back out of the garden and hurry for the door. They could stand quite still and let the Gardener choose for them. Or they could take the trowel and answer."
    ]
   }
  ],
  "endings": {
   "run": "{name} fled between the rows, and the garden let them pass without a sound. In the morning light, {place} was only a floor again. But in a crack by the door, a single green shoot had pushed through the dust, and tied to it was a small wooden marker, with {name}'s name painted on it.",
   "stay": "{name} stayed motionless, and the Gardener understood. They planted the seed themselves, patted the soil, and poured the last drop from the can. As the sun rose, the garden dissolved into light. Only a faint smell of rain remained, and a pale flower, turned toward {name}, bloomed near {spot}.",
   "answer": "{name} knelt, dug the little hole, and pressed the seeds into the dark earth. The whole garden sighed. The Gardener tipped their hat, set down the can, and faded into the glow like mist on a window. By morning every shoot had bloomed, and {place} smelled of rain for a week."
  }
 },
 {
  "level": "mild",
  "title": "The Bell Before Dawn",
  "tagline": "A promise rung every morning, still unfinished.",
  "chapters": [
   {
    "title": "The Hush Before Something",
    "entity": "Unseen watcher",
    "p": [
     "At {time}, {name} lay awake at {place} listening to the silence. It was not an empty silence. It had a shape, like a held breath, as though something that should have happened every morning was overdue. The air smelled faintly of beeswax and cold metal.",
     "{name} told themselves it was only nerves. New places make strange hours. They got up, walked a slow circle around the room, and stopped near {spot}, where the quiet seemed thickest. Their ears began to ache, as if waiting for a sound they had never heard.",
     "Then something brushed {name}'s fingers. A rope, thick and rough and warm, hung in the air where no rope had been. It swayed gently, as if someone had just let it go. {name} snatched their hand back and stared."
    ]
   },
   {
    "title": "A Rope Without a Bell",
    "entity": "Swaying rope",
    "p": [
     "The rope rose out of the dark above {spot} and ended nowhere, its upper end lost in shadow. Wound around it, at hand height, was a strip of worn red cloth, rubbed smooth by years of grip. Someone had pulled this rope countless times.",
     "{name} did not touch it again. They stood very still and watched it swing: forward, back, forward, back, slow as a pendulum. Each time it swung, the air hummed, a faint trembling in the floor that {name} felt in their teeth.",
     "At {time}, the humming deepened into a single note. It was low and round and bronze, a bell tone, from a bell that was not there. It rolled through {place} like warm water. {name} found, to their surprise, that it did not frighten them at all."
    ]
   },
   {
    "title": "One Note",
    "entity": "The Bell Ringer",
    "p": [
     "A figure stood beside the rope, thin as a candle flame, with raw red hands and a patched cap pulled low. They gripped the rope but did not pull. They looked at {name} with the sad, patient eyes of someone who has been waiting for an answer for a very long time.",
     "The Ringer pointed at the dark window, then at the rope, then made a small, helpless gesture: nothing. No bell. Not for years. {name} understood the sorrow in it. A bell with no one to hear it, and a ringer with nothing left to ring.",
     "{name} sat down on the floor, because it seemed polite. The Ringer sat too, cross-legged beside the swaying rope, and the beeswax smell grew warm and strong. For a little while, they simply kept each other company in {place}, and neither of them was lonely."
    ]
   },
   {
    "title": "Whom the Bell Was For",
    "entity": "The Bell Ringer",
    "p": [
     "The story came to {name} in pictures, drifting out of the dark like breath on glass. Long ago the Ringer had rung the dawn bell here every single morning, for one reason: a friend who walked home through thick fog after a night shift, and who needed a sound to follow.",
     "One grey morning the Ringer fell ill and the bell stayed silent. Ever since, a worry had gnawed at them: had the friend found the way? Had they got home safely? The Ringer never learned. So they kept to the rope, still ringing, in a world that could no longer hear.",
     "That was the whole sorrow, and it was so small and so human that {name} felt their eyes sting. The Ringer did not need rescuing. They only needed to know. Around {place}, the first faint birds had begun to stir beyond the glass."
    ]
   },
   {
    "title": "The Note in the Wall",
    "entity": "The Bell Ringer",
    "p": [
     "The Ringer touched the wall near {spot}, and {name} saw a loose brick, edges worn, with a gap behind it. Inside lay a small folded paper, yellow with age, its corners soft as cloth. The Ringer had never been able to lift the brick. Not once, in all those years.",
     "{name} drew the paper out carefully. In spidery handwriting it read: Heard your bell every single morning. It led me home every time. Thank you, my friend. It had been tucked there by someone who had never found the Ringer to say it aloud.",
     "{name} read the words twice, then looked up. The Ringer was trembling like a flame in a draught. The red cloth on the rope shone, and the humming note rose until the whole room seemed to ring. It was {time}, and the window had started to turn pearl-grey."
    ]
   },
   {
    "title": "Pull Once",
    "entity": "The Bell Ringer",
    "p": [
     "The Ringer held the rope out to {name}. Their hands were wide open, and shaking. They could not pull it themselves, not any more, not without someone living to share the weight. They needed a single tug, one clear note, to finish what they had begun.",
     "{name} held the folded note in one hand. The rope hung inches from the other, rough and warm. Beyond the glass the sky was paling fast. A single bell note and a few kind words were all it would take. But {name} could feel how huge it was.",
     "They could run before the room finished ringing. They could stay perfectly still and let the moment pass. Or they could take the rope, read the note aloud, and answer the long, long wait. The Ringer watched {name}, and the silence of {place} held its breath."
    ]
   }
  ],
  "endings": {
   "run": "{name} ran for the door as the first light came. Behind them, one deep note rolled through {place}, whether pulled by a living hand or not, {name} never knew. Outside, the morning was silvery and clean. On the step lay the red cloth, folded neatly, with a note: Thank you for listening.",
   "stay": "{name} stayed frozen, the note in hand. The rope swayed a little, and the Ringer reached out and read the paper themselves, over {name}'s shoulder. Slowly, they smiled. The rope stilled. The beeswax smell thinned into sunrise, and a single bell note sounded far away, somewhere kind, just once.",
   "answer": "{name} took the rope in both hands, read the note aloud, and pulled. The bell rang, deep and golden, shaking dust from every corner of {place}. The Ringer wept with joy, lifted their cap, and turned to light. Out in the new morning, someone far away, long ago, finally got home."
  }
 },
 {
  "level": "mild",
  "title": "The Traveller With One Suitcase",
  "tagline": "Someone is still on their way here.",
  "chapters": [
   {
    "title": "A Knock at the Wrong Hour",
    "entity": "Unseen visitor",
    "p": [
     "{name} was awake at {place} with a mug of cold tea and no particular reason. It was {time}. Outside, thin rain tapped the windows. The whole world felt paused, like a railway platform after the last train has gone.",
     "Then came a knock. Soft, polite, three taps. {name} froze. Nobody should be at the door at this hour. The knock came again, patient, with the apologetic air of someone who knew perfectly well how late it was and had no other choice.",
     "{name} opened the door a crack. Nobody stood there. But a smell drifted in, coal smoke, wet wool and the sweet crust of a station sandwich, and the floor outside was damp with fresh drops, as though someone had just shaken out an umbrella."
    ]
   },
   {
    "title": "Wheels in the Corridor",
    "entity": "Rolling suitcase",
    "p": [
     "Behind {name}, a sound began: a soft, uneven rumble, one wheel squeaking at every turn. It rolled slowly along the floor of {place}, stopped near {spot}, hesitated, then went on, like a traveller unsure which door was theirs.",
     "{name} followed at a distance. The squeak circled back, then went another way, as if the owner kept checking something and finding it wrong. It was almost funny. It was also, in a way {name} could not explain, heartbreakingly familiar: the feeling of being lost somewhere you were meant to arrive.",
     "At {time}, a damp shape appeared at the end of the passage: a battered brown suitcase, standing upright, its handle gripped by a pair of pale hands. The rest of the traveller faded in slowly, like breath on a cold window."
    ]
   },
   {
    "title": "Is This the Right Place?",
    "entity": "The Traveller",
    "p": [
     "The Traveller wore a long coat dark with rain and a hat that dripped without ever running dry. They looked tired in a way that went deeper than sleep. When they saw {name}, their whole body sagged with relief, as though they had been wandering for years and had finally spotted a lit window.",
     "They did not speak, but held up a small card, edges soft with handling. It read, in careful old writing, the name of {place}. Below it was an address that no longer existed, and, underlined twice, the words: Is this the right place?",
     "{name} said, gently, that yes, this was {place}. The Traveller's shoulders dropped as if a heavy bag had been lifted. But they glanced about at the walls, the doors, the changes, and frowned, then pointed at {spot}. Where is everyone? the gesture said."
    ]
   },
   {
    "title": "The Long Way Round",
    "entity": "The Traveller",
    "p": [
     "Piece by piece, {name} understood. Long ago the Traveller had set out to visit a dear friend who lived at {place}. A long journey, many trains, one suitcase packed with gifts. But the roads had changed, the signs had moved, and every time the Traveller arrived, the friend had already gone.",
     "So they had kept arriving. Every night, for longer than anyone could count, the Traveller walked up to this door and knocked, and found it silent. They were not frightened. Only confused and courteous, and carrying the same small hope: perhaps tonight someone would let them in.",
     "{name} felt something crumple gently in their chest. They stepped back from the doorway and held it open. It was a simple thing, a human thing. The Traveller froze, as though afraid to trust it, and the rain outside {place} seemed to hold its breath."
    ]
   },
   {
    "title": "The Suitcase Opens",
    "entity": "The Traveller",
    "p": [
     "The Traveller crossed the threshold with great care, like someone entering a church. They set the suitcase down near {spot}, knelt, and opened the clasps. Inside lay a few neatly folded shirts, a tin of sweets, and a tiny parcel in brown paper tied with string.",
     "They held the parcel out to {name}. On the tag, in the same careful writing, was one word: Welcome. It was a gift for whoever opened the door. After all the years of arrivals and empty hallways, the Traveller had brought a present for a stranger they might never meet.",
     "{name} took it, hands unsteady. It was heavy for its size, and warm. Through the window, the rain had thinned. It was {time} and the sky was shifting from black to a deep blue. The Traveller looked up, and their face was bright with an almost unbearable hope."
    ]
   },
   {
    "title": "Please Say It",
    "entity": "The Arrived Traveller",
    "p": [
     "The Traveller made one last gesture, tentative and shy. They pointed at themselves, then at the floor of {place}, then raised one eyebrow. Have I arrived? Is this it? The question was so plain and so tender that it hurt to look at.",
     "{name} understood the rule underneath. Some journeys end only when someone says so aloud. The Traveller had arrived long ago. They simply needed to hear it from another person. All the knocking, all the wandering, all waiting on a single sentence.",
     "Dawn was moments away. The rain smell was fading. {name} could slip back to bed and let the knocking start over tomorrow, or sit very still and see what the Traveller did next, or find the right words for a lost friend at the end of a long road."
    ]
   }
  ],
  "endings": {
   "run": "{name} bolted down the hall and dived under their blanket until the grey light came. When they finally looked, the corridor was empty, but a damp suitcase-shaped mark remained near {spot}, and the little parcel lay on {name}'s pillow. Inside was a sweet, still wrapped, and a note: Thank you for opening the door.",
   "stay": "{name} sat completely still, and the Traveller bowed anyway, as if {name} had answered. They picked up the suitcase and turned to the window, where the sunrise had begun. Without a sound, they stepped into it and went through, leaving only the smell of rain, and the parcel, warm in {name}'s hands.",
   "answer": "\"You made it,\" {name} said softly. \"Welcome to {place}. You're here.\" The Traveller laughed without sound, tears bright on their cheeks, and sank, lighter and lighter, into the sunrise. The suitcase dissolved too. Only the little parcel stayed, and inside was a handful of sweets, enough for the whole morning."
  }
 },
 {
  "level": "mild",
  "title": "The Monsoon Inside {place}",
  "tagline": "It rained indoors, and the sky was clear.",
  "chapters": [
   {
    "title": "A Dry, Clear Night",
    "entity": "Unseen dampness",
    "p": [
     "The festival break had emptied {place}, and {name} had chosen to stay behind with a kettle, a blanket and a thick book. The night outside was cloudless and bone dry, the kind that makes the air crackle. {name} settled near {spot} and expected nothing but silence until morning.",
     "At {time} a single drop landed on the open page. {name} looked up at a ceiling that was pale, flat and perfectly dry. Another drop fell, warm as breath, and with it came the smell of wet earth after a long summer. {name} wiped the paper with a sleeve and frowned.",
     "Through the window the stars sat sharp in a clear sky. Inside, the patter began to spread, soft as fingertips on a drum. {name} held out a palm and watched it fill slowly with clear water, while the scent of monsoon crept into every corner of {place}."
    ]
   },
   {
    "title": "Puddles Without a Source",
    "entity": "Phantom rain",
    "p": [
     "By {time} small puddles had gathered on the floor, each one perfectly round, each one catching light that came from no lamp. {name} rescued the book and mopped with a towel. The water soaked away, but the rain kept falling, patient and gentle, as if it had all night.",
     "It fell only in places. A curtain of drizzle hung over {spot}, while the chair beside it stayed completely dry. {name} stepped through the edge of it and felt cool drops on both cheeks, like being kissed by weather. It was oddly comforting, and that unsettled {name} most.",
     "Then came a sound beneath the patter: slow, uneven footsteps, squelching as if through a ploughed field. They crossed the room and stopped at the window. A handprint of mud appeared on the glass, fingers spread wide, as though someone were checking whether the sky was really empty."
    ]
   },
   {
    "title": "The Farmer at the Window",
    "entity": "A figure of falling water",
    "p": [
     "{name} whispered hello into the dripping dark. The footsteps paused. The rain thickened, as if the room itself were leaning in to listen. A shape began to form near {spot}: a tall, stooped outline stitched from falling water, wearing a turban of mist and holding a hoe.",
     "The figure tipped its face to the ceiling and stood with open palms. It did not look at {name} at all. It only drank in the rain, shoulders loosening a little more with every drop, like someone setting down a very heavy sack after a very long walk.",
     "Whenever {name} moved, the rain moved too, gently herding {name} toward the window. It was not a threat, {name} realised. It was an invitation. The old farmer wanted company at the glass, the way you want someone beside you when a long-awaited visitor finally arrives."
    ]
   },
   {
    "title": "The Year the Sky Stayed Shut",
    "entity": "The Rain-Waiter",
    "p": [
     "The story arrived the way rain does, drop by drop. First a scent of dust and dry grass. Then a picture in {name}'s mind of a field where {place} now stood, cracked and pale under a merciless sun, with one stubborn figure walking its rows.",
     "The farmer had worked that land for forty seasons. In the last and hardest year, clouds came every evening and never broke. Each dusk the farmer stood at the field's edge with open palms, saying, \"Tomorrow, then.\" Tomorrow never came, and the farmer's heart gave out one dusty afternoon.",
     "Ever since, the ghost had returned each night to wait, and {name} finally understood why the rain fell indoors. It was not a haunting. It was a memory trying so hard to come true that it had borrowed the whole room to do it."
    ]
   },
   {
    "title": "Tomorrow, Then",
    "entity": "The Rain-Waiter",
    "p": [
     "The downpour grew heavier. Water rippled around {name}'s ankles and poured from nowhere over {spot}. The ghost kept its palms open, but its lips moved, repeating the same two words, too faint to hear until {name} leaned close. \"Tomorrow, then. Tomorrow, then.\"",
     "A clue clicked into place. The drops on the book had been warm, not cold. Real rain would have been cold. This was a remembered rain, the kind recalled by someone who wanted it so badly that every drop felt like a blessing instead of a chill.",
     "In the window glass, a faint picture of the old field flickered, flat and endless. Far above it, a thin cloud was gathering, only a rumour of one. The ghost trembled with hope and fear in equal parts, afraid to trust a sky that had broken so many promises."
    ]
   },
   {
    "title": "Say It Out Loud",
    "entity": "The Rain-Waiter",
    "p": [
     "The rain stopped. Every drop hung in the air, glittering, as the ghost slowly turned and looked at {name} for the first time. Its eyes were two puddles reflecting a sky that did not exist. It lifted one muddy hand and pointed at the window, then at {name}'s mouth.",
     "{name} understood without a single word. The farmer had waited years for someone to look out and say plainly that the rain had come. But the figure was enormous, the room was dripping, and the door was only a few steps away.",
     "The hanging droplets trembled, ready to fall or to vanish. The ghost waited, open-palmed, afraid of the answer. {name} could slip out through the door, stay perfectly still and let the moment pass, or turn to the window and say what an old farmer had waited a lifetime to hear."
    ]
   }
  ],
  "endings": {
   "run": "{name} bolted for the door, and the rain behind them fell all at once with a sigh, like a held breath let go. By dawn the floor near {spot} was dry. Only one muddy handprint remained on the window glass, fingers spread, and {name} stood looking at it for a long time, wishing they had stayed to speak.",
   "stay": "{name} froze, eyes shut, hands pressed to knees. The rain softened to a mist, then to nothing, while the ghost waited patiently, unanswered. At dawn a real shower swept across the sky outside. {name} opened the window and breathed in earth. By the doorway, two muddy footprints led out toward the fields, each slowly filling with clear water.",
   "answer": "{name} crossed to the window, looked out at the clear dark and said softly, \"It's raining. Tomorrow came.\" The ghost laughed and wept at once, then dissolved into one last glittering downpour. By dawn every surface in {place} was dry, yet thick clouds had gathered outside, and real rain began to fall on the waiting ground."
  }
 },
 {
  "level": "mild",
  "title": "What the Pond Counted for {name}",
  "tagline": "Something in the water kept whispering numbers.",
  "chapters": [
   {
    "title": "Tea by the Reeds",
    "entity": "Whispering water",
    "p": [
     "Sleep would not come, so {name} carried a cup of tea out to {spot} for the quiet. Beyond it lay a small black pond near {place}, ringed with reeds and wrapped in the soft hum of insects. The sky was clear, and the water held a copy of every star.",
     "At {time} the hum of insects stopped all at once. {name} lowered the cup. The reeds stood still, the surface of the pond perfectly flat, and in the silence came a sound so faint it might have been the tea cooling. A whisper, thin and rhythmic, rising from the water.",
     "It was not words at first, only a patient pulse of breath. {name} leaned forward and held still. Slowly the whisper sharpened into something almost clear, a single syllable repeated and then followed by another, like a child's lessons being recited under the floorboards of the world."
    ]
   },
   {
    "title": "Counting Starlight",
    "entity": "A voice in the water",
    "p": [
     "\"Forty-one,\" breathed the pond. A ripple spread over the surface, and one reflected star trembled. \"Forty-two.\" Another ripple, another star. {name} stared. Each number came with a tiny wave touching a reflection, as if a careful finger were tapping every light in turn.",
     "{name} stood and walked to the water's edge, grass cold and damp around their ankles. The whisper did not stop. It was dry and kind, an old voice, a little breathless, the kind you hear from someone who has counted the same things every night for a very long time.",
     "\"Forty-three. Forty-four.\" The ripples drifted past {name}'s reflection without touching it. Somewhere at the back of {name}'s mind, a quiet fact settled: the voice was careful never to disturb the person standing there. It was being polite, even from the other side of the water."
    ]
   },
   {
    "title": "Lotus Buds in the Dark",
    "entity": "The Lotus-Keeper",
    "p": [
     "The numbers climbed. At sixty, pale shapes began to rise through the black water: lotus buds, tight and closed, lifting like small lanterns. {name} had walked past this pond a hundred times and never seen one. Tonight there were dozens, all waiting with their heads bowed.",
     "A figure took shape beside the buds, rowing slowly in a boat that was little more than a shadow. An old keeper in rolled sleeves, with a basket in lap, touched each bud in passing with two fingers and murmured its number. The keeper never once looked up.",
     "{name} could see why. The old keeper's eyes were fixed on the buds with the tender attention of someone checking on sleeping children. The count was not a chore. It was a bedtime ritual, and {name} was standing in the garden of someone who loved this work."
    ]
   },
   {
    "title": "One Hundred Blossoms",
    "entity": "The Lotus-Keeper",
    "p": [
     "{name} learned the rest from the pond itself, in pieces, the way water tells stories. The keeper had planted the lotuses to bloom together at one hundred, a gift for the whole neighbourhood. Every evening the keeper counted them, and every evening the final number came out wrong.",
     "\"Ninety-nine,\" the boat whispered, and then stopped, as it always stopped, with an uneasy frown. The count was one short each night. The keeper searched the water with a shaking lantern, certain a bud had been missed, certain it was hiding somewhere under the leaves.",
     "{name} looked over the whole pond and counted as well. There were ninety-nine buds, no more. Yet the keeper kept searching, and in that search was such a long, patient sadness that {name} felt it settle on their shoulders like fine rain, though the sky was clear."
    ]
   },
   {
    "title": "The Missing Bud",
    "entity": "The Lotus-Keeper",
    "p": [
     "The boat drifted closer. The keeper reached the ninety-ninth bud, hesitated, and began again from one. Reeds bowed. Somewhere far off an owl gave a single low note and went quiet. {name} counted along, matching each whisper, until both of them fell silent at the same number.",
     "A thought arrived, soft and certain. The keeper had spent a lifetime counting every bloom, and had counted everyone but one. Boats are small. A person rowing at night in a boat, counting buds, does not count the boat or the person rowing it.",
     "The ghost lifted a hand and pointed, not at the water, but at the keeper's own reflection, floating dark and calm beside the last lotus. Then the keeper looked straight at {name}, and for the first time the old, tired eyes were full of question, hope and trembling shyness."
    ]
   },
   {
    "title": "Who Is the Hundredth?",
    "entity": "The Lotus-Keeper",
    "p": [
     "The pond held its breath. Every bud leaned a little toward the shore. {name} understood that the whole garden was waiting for a single answer. It was a small thing, one number, but it had hung over the water for longer than anyone alive could remember.",
     "The keeper did not ask aloud. The boat simply stopped, one hand extended toward {name}, palm up, as one offers a seat on a bench. It looked like an invitation to stay and count, or a request to finally say the number that would let the keeper rest.",
     "The reeds trembled. A thin line of grey was waiting at the edge of the sky. {name} could turn and run for the warm light behind, stand rooted at the water's edge in silence, or step forward and answer the oldest question the pond had ever asked."
    ]
   }
  ],
  "endings": {
   "run": "{name} ran, tea forgotten, grass whipping at their ankles. Behind them the whisper faltered at ninety-nine, then began again, as patient as ever. At dawn {name} looked back from {spot} and saw only a calm pond, mist lifting off it. Ninety-nine pale buds lay closed on the water, still waiting for someone to finish the count.",
   "stay": "{name} stood motionless at the water's edge while the boat drifted close, and for a long while the keeper simply studied {name} with gentle, hopeful eyes. Then the keeper nodded as if something had been confirmed, and rowed quietly away. At sunrise the pond lay empty and still. One lotus had opened, white and wide, right where {name} stood.",
   "answer": "\"One hundred,\" {name} said clearly, and pointed at the keeper's own reflection. The old rower laughed, a sound like water over stones, and the whole pond burst into bloom. Every lotus opened at once, white and gold. By sunrise the boat was gone. Only a hundred blossoms remained, and the reeds whispered {name}'s name in thanks."
  }
 },
 {
  "level": "mild",
  "title": "Seven Crows for {name}",
  "tagline": "They brought small gifts to the window.",
  "chapters": [
   {
    "title": "The First Gift",
    "entity": "Unseen watchers",
    "p": [
     "{name} was the only one still awake at {place}, working on a late assignment beside the window at {spot}. The night was cold and silent. Down in the dark yard, a tree creaked, and something small landed on the sill with a soft, deliberate tap.",
     "It was a crow, glossy and watchful, with an eye like a drop of black water. In its beak it held a bright button. It set the button down on the sill, looked at {name}, and gave one low croak, like someone saying, \"Here. This is for you.\"",
     "Then it hopped away and vanished into the dark. {name} picked up the button. It was old, brass and warm, as though just taken from a pocket. {name} laughed softly at the odd moment, closed the window and went back to work, a little puzzled and a little touched."
    ]
   },
   {
    "title": "Three More at the Glass",
    "entity": "A murder of crows",
    "p": [
     "At {time} there was another tap. Then another. Three crows now crowded the sill, shouldering each other like students at a notice board. One carried a bent spoon, one a scrap of blue thread, and one a tiny bell, which it set down very carefully.",
     "{name} lined the gifts up on the desk: button, spoon, thread, bell. They were old and polished, and none of them looked stolen. Each seemed chosen, as if it had been kept safe for years in a pocket, a drawer or a nest, waiting for the right night.",
     "The crows watched through the glass, heads tilted, utterly silent. {name} had read that crows remember faces and repay kindness. But {name} had never fed them, never even noticed them. So who, exactly, were they repaying, and on whose behalf were they knocking?"
    ]
   },
   {
    "title": "Seven at the Sill",
    "entity": "Seven crows",
    "p": [
     "By the deep of the night there were seven crows lined up along the sill, wing to wing, a tidy black row. The desk was crowded with trinkets: a key, a pressed leaf, a pebble with a hole worn through it. All of them were small, humble and loved.",
     "Their eyes never left {name}. It was not hostile. It was the look of a delegation, of messengers who have walked a long way and want to be sure the message arrives. One crow pressed its beak against the glass and tapped three times, then pointed with its head toward {spot}.",
     "{name} followed the gaze. Nothing was there but shadow, and a faint sweet smell of crushed grain and old wool. The air near {spot} seemed warmer than the room, as though someone had just stood up from a chair there and left the heat behind."
    ]
   },
   {
    "title": "The Woman Who Fed Them",
    "entity": "The Crow-Feeder",
    "p": [
     "A shape sat down in the warm air, and {name} could see it at last: an old woman in a woollen shawl, hands full of crumbs, humming to herself. She did not notice {name}. She looked past the glass at the crows, smiling the way you smile at old friends.",
     "The crows knew her. Every dusk for decades, she had fed them from this place, scattering scraps and talking about her day. They had paid her in the way crows do, with bright odds and ends. When she passed, the crows kept the habit going, with no one left to pay.",
     "{name} felt a lump rise. The gifts on the desk were not meant for {name}. They were payments in an old, loving trade, still being delivered every night by seven loyal creatures to someone who could no longer take them from the sill, until tonight."
    ]
   },
   {
    "title": "The Key",
    "entity": "The Crow-Feeder",
    "p": [
     "The old woman noticed {name} at last. She tilted her head just like the crows and gestured at the desk. Her lips moved. {name} could not hear a word, but understood perfectly: the key. She wanted {name} to pick it up, and she wanted it used.",
     "It was small, brass and worn smooth, with a ribbon knotted through the loop. {name} turned it over. Scratched into the metal were two tiny letters, and a picture of a bird. It looked made for a box, a drawer or a very small, very private door.",
     "The warm patch of air near {spot} flickered. The old woman stood and walked slowly toward it, then glanced back, hopeful. Behind {name} a drawer in the old desk gave a gentle click, as if it had been unlocked by nothing but the wish to be opened."
    ]
   },
   {
    "title": "What the Drawer Held",
    "entity": "The Crow-Feeder",
    "p": [
     "The drawer slid open on its own. Inside lay a bundle of letters tied with blue thread, a packet of dried seeds and a small card in careful handwriting. {name} read the first line aloud and stopped, because the card said, \"For whoever answers the crows.\"",
     "The seven crows had gone completely still. The old woman stood at the edge of the lamplight with her hands folded, no longer humming. She looked at {name} the way a person looks at a stranger they have decided, against all caution, to trust with something precious.",
     "{name} held the key and the card. The bundle seemed to ask for care, for time, for someone to promise to read and scatter and remember. {name} could shut the drawer and flee, sit unmoving and let the night pass, or take up the letters and answer the crows."
    ]
   }
  ],
  "endings": {
   "run": "{name} slammed the drawer and fled to the far side of {place}. At dawn the crows were gone from the sill, but a neat row of tiny gifts waited on the desk, with the brass key at the end. {name} could not bring themselves to throw any of it away, and carried the key in a pocket for years.",
   "stay": "{name} sat completely still while the old woman crossed the room, bent over the open drawer, and gently touched the bundle of letters. The crows watched, unblinking. At dawn the warm patch of air faded, the seven black wings lifted as one, and {name} found the drawer closed, and a single crumb of bread resting on the sill.",
   "answer": "{name} read the letters aloud, one by one, until the first grey light showed. The old woman listened, nodding, and at the last line she dissolved into warm air that smelled of crushed grain. At dawn {name} scattered the seeds in the yard. Seven crows landed, bowed their heads, and for once left nothing behind but thanks."
  }
 },
 {
  "level": "mild",
  "title": "The Chime That Rang Without Wind",
  "tagline": "Eleven notes, and one still missing.",
  "chapters": [
   {
    "title": "A Still Night",
    "entity": "Unseen listener",
    "p": [
     "There was no wind at all that night. The curtains hung straight, the trees stood like paintings, and even the dust on the ledge near {spot} lay undisturbed. {name} had stayed late at {place} to finish a project, and the world outside seemed to be holding its breath.",
     "At {time} a clear, silver note drifted in from somewhere. {name} lifted their head. It was a single tone, high and thin, like a spoon touched against a glass of water, and it faded slowly into the quiet. Then it came again, a little lower, a little sad.",
     "{name} followed the sound to a small window. A string of glass chimes hung outside, shaped like leaves and shells, tied there by someone long ago. They were swaying very gently, one after another, as though invisible fingers were running along them in the windless dark."
    ]
   },
   {
    "title": "The Tune Without a Breeze",
    "entity": "Phantom chimes",
    "p": [
     "{name} stepped outside and held a hand in the air. Nothing. Not a breath of movement, not a flutter, yet the chimes rang again, and now there was a pattern. Eleven notes, rising and falling, shaping the first half of a tune {name} almost knew.",
     "Every time the eleventh note died away, the chimes paused, waiting. It was a very human pause, the pause of a person who has sung up to a hard line and expects someone to carry on. When nobody did, the chimes started again from the beginning, with gentle patience.",
     "{name} sat down on the step. The tune was simple and worn, like something sung while washing dishes or walking home. It had been repeated so many times that the air near {spot} seemed to have learned its shape, and to lean toward the unfinished ending."
    ]
   },
   {
    "title": "Touched by Silence",
    "entity": "The Chime-Maker",
    "p": [
     "Between notes, {name} noticed what was missing. No echo. No ring in the air after each tone. The sound seemed to land in the glass and stay there, as if it had never been meant for ears at all. It was a tune made to be felt, not heard.",
     "A faint shape gathered at the chimes, a thin figure in a work apron, fingers calloused, hands still turning each glass leaf to the light. The chime-maker's face was tilted toward the strings, listening with the whole body, the way someone listens who hears with their skin.",
     "{name} watched the figure press a palm against the glass after each note, to catch the tremble. That was how the chime-maker had always listened. Not with ears, but with careful touch, learning every vibration like a language only the hands could speak."
    ]
   },
   {
    "title": "A Tune for a Sister",
    "entity": "The Chime-Maker",
    "p": [
     "{name} learned the story from the glass itself, the way the hands of a craftsperson tell it. The chime-maker had a younger sister who could not hear, and who loved to sit on the step at dusk. So the chimes were built, one note at a time, as a tune she could feel.",
     "Each note matched a vibration she could sense through the wood of the porch. Eleven were finished, a lullaby of glass. The twelfth, the one that was supposed to carry the sister's own name, the chime-maker never found. Life ran out before the tune did.",
     "The ghost kept coming back to finish it, night after night, striking the eleven and waiting for a twelfth that never rang. {name} felt a deep ache, because the pause between notes was not silence. It was an empty seat, kept ready for someone who never arrived."
    ]
   },
   {
    "title": "The Twelfth Note",
    "entity": "The Chime-Maker",
    "p": [
     "The chime-maker turned and noticed {name} at last, and the whole string of glass shivered, though not a breath of air stirred. The figure tapped the empty place at the end of the chimes, where a hook hung bare, as if asking whether {name} might understand.",
     "{name} looked at the hook. A glass leaf, a shell, a spoon: none of the offerings in reach could be right. The twelfth note was missing, but it could not be made of glass. It had to be something warm, something that carried a person's own name inside it.",
     "{name} hummed the eleven notes under their breath and found their voice drifting naturally to a twelfth, a small, gentle rise. The chimes went completely still. The chime-maker's hand flew to the glass, pressing hard, feeling for the tremble that might finally match."
    ]
   },
   {
    "title": "Hum It, or Go",
    "entity": "The Chime-Maker",
    "p": [
     "Every glass leaf trembled with hope. The figure waited, palm flat against the chimes, quivering like someone standing on a platform as a train they have long expected finally rolls in. The air smelled of rain that had never fallen, and of fresh-cut glass.",
     "{name} was suddenly aware how small a thing it was, and how enormous: a single note, hummed in a dark yard to a ghost who could feel but not hear. It would cost nothing but a breath. It might also change something that had been fixed for decades.",
     "The first grey of dawn touched the sky. {name} could turn and hurry indoors where the warm lights were, sit still and let the tune stay unfinished, or lift a voice and sing the note the chime-maker had waited a whole lifetime to feel."
    ]
   }
  ],
  "endings": {
   "run": "{name} hurried inside and shut the door. The chimes rang the eleven notes once more, very softly, and paused. At dawn {name} looked out and found the string hanging perfectly still. Every glass leaf was dusted with dew except the last hook, which held one drop of water, trembling and bright as a tear.",
   "stay": "{name} stayed on the step and said nothing, hands folded. The chime-maker kept a palm to the glass until the first light, listening to a silence that had no twelfth note in it. At sunrise the figure bowed, almost apologetic, and faded. The chimes stayed quiet after that, a small, graceful reminder of something unfinished.",
   "answer": "{name} sang the twelfth note, low and warm. Every chime shivered at once, and the figure's face opened with astonishment and joy. A thin, clear sound filled the air, and then the whole tune rang through, complete. By dawn the chimes hung silent and perfect, and for a moment, {name} felt a gentle hand squeeze their shoulder."
  }
 },
 {
  "level": "mild",
  "title": "The Fog Knew the Way Home",
  "tagline": "A lantern moved slowly through the white.",
  "chapters": [
   {
    "title": "White at the Windows",
    "entity": "Rolling fog",
    "p": [
     "The fog came in around {time}, thick and silent, pressing against every window of {place} like a curious animal. {name} had been feeling homesick all evening, a tight ache behind the ribs, and the whiteness outside made the world feel miles wide and entirely empty.",
     "{name} sat near {spot} with a phone showing no new messages and a cup of tea gone cold. Beyond the glass, the streetlights dissolved into pale smudges. Sounds fell away. Even the clock seemed to tick more softly, as if the fog had wrapped it in cotton wool.",
     "Then, far out in the white, a small yellow glow appeared. It bobbed slowly, left and right, the way a lantern swings in a walking hand. {name} watched it for a long moment, certain it was a trick of the haze, and it drifted nearer, one careful step at a time."
    ]
   },
   {
    "title": "The Lantern in the Mist",
    "entity": "A drifting lantern",
    "p": [
     "It stopped at the edge of the lawn. Nobody was visible, only the glow and a soft, regular tap, like a stick touching the ground. {name} pressed closer to the window. The light swung, paused, and swung again, searching, patient, as if looking for a particular door.",
     "The tapping moved along the outside wall, pausing at each window, each doorway, each gap in the hedge. At every pause came a faint, warm voice, murmuring something. {name} cracked the window open and caught the words. \"Anybody lost? Anybody lost in here? I'll show you the way.\"",
     "{name} felt a strange pull in the chest. The voice was not frightening. It sounded like a neighbour calling over a fence on a cold evening. Yet nobody had walked outside in such fog for hours, and there was no road, no path, no reason for any traveller to be out there."
    ]
   },
   {
    "title": "Fog in the Corridors",
    "entity": "The Lamp-Bearer",
    "p": [
     "The fog was now inside. It slid under doors and curled along the floor near {spot}, cool and damp and smelling faintly of woodsmoke. The lantern glow drifted through the wall as though the wall were only mist, and {name} was suddenly not alone in the room.",
     "A woman stood in the haze, small and broad-shouldered, in a long coat with a scarf tied over grey hair. She held the lantern at waist height and peered about with patient, kindly eyes. She did not look at {name}. She looked past, at the dark, as though counting.",
     "\"Anybody lost?\" she asked the empty air, and waited. The silence stretched. She nodded to herself, said \"Next one, then,\" and began to turn away. {name} noticed her coat was dry, and that the fog bent politely around her, the way a crowd makes room for a friend."
    ]
   },
   {
    "title": "The Woman Who Walked People Home",
    "entity": "The Lamp-Bearer",
    "p": [
     "The facts came in as light, passed from the lantern to {name}'s thoughts. Long ago, this land was a lonely crossing where fog swallowed travellers every autumn. The woman had lived at its edge, and every foggy night she lit a lantern and walked strangers to safety.",
     "She had guided hundreds. Farmers with carts, tired students, a goat once, a wedding party. She never asked for thanks, only for the traveller to say aloud that they were lost, because, she believed, nobody can be found until they admit where they are.",
     "She had grown old, and the fog had grown cruel, and one evening she walked out with her lantern and did not come back. But the fog remembered her. Every thick night since, the lantern returned, and the voice called, and nobody ever answered, because nobody ever came out into the mist."
    ]
   },
   {
    "title": "Nobody Ever Says It",
    "entity": "The Lamp-Bearer",
    "p": [
     "{name} understood why the ghost looked past them. Everyone passing through, even tonight, was too proud, too busy or too sure of the way to say they were lost. The woman kept her lantern ready for a confession nobody made, and no one got walked home.",
     "She turned the light toward {name}'s hand, toward the phone, then toward the cold tea. Gently, without words, she was reading {name} the way a doctor reads a pulse. The ache behind {name}'s ribs seemed to glow in the lantern's yellow light, small and plain and visible.",
     "A clue fell into place. The homesickness. The glow at the window. The voice that spoke exactly when {name} felt most unmoored. The fog had not simply rolled in by chance. It had arrived like a hand on the shoulder, because someone out there was always listening for the lost."
    ]
   },
   {
    "title": "Are You Lost?",
    "entity": "The Lamp-Bearer",
    "p": [
     "The woman turned at last. The lantern lifted until its glow lit {name}'s face, warm as a hearth. \"Anybody lost?\" she asked, softer than before, and this time her eyes were fixed on {name}, kind, steady and entirely unafraid. Even the fog seemed to hold its breath.",
     "{name} felt the words rise in the throat: yes, a little. Not lost on any map, but lost in the larger way, far from home, tired, quietly unsure whether this new place would ever feel like anything. It was a hard thing to admit aloud to a ghost.",
     "Beyond the window the fog began to thin, just slightly, hinting at a dawn path. {name} could hurry away from the lantern, stand still and say nothing while the light moved on, or finally answer the question the woman had asked every foggy night for a hundred years."
    ]
   }
  ],
  "endings": {
   "run": "{name} turned and hurried deeper into {place}, away from the glow. Behind them the lantern waited a long moment, then dimmed and drifted off along the wall, murmuring its question. By dawn the fog had lifted. {name} found a damp trail of small boot-prints leading to the door and, strangely, nobody on the other side.",
   "stay": "{name} stood very still, silent, and the lantern lingered, tilting like a questioning head. At last the woman gave a small, understanding nod and let the light drop. She did not leave. She sat beside {name} until the fog thinned, and at sunrise the empty chair near {spot} held a single warm patch, as if someone had just stood up.",
   "answer": "\"I'm lost,\" {name} said, voice cracking. \"I miss home.\" The woman smiled and held out the lantern. It was surprisingly warm. Together they walked through the thinning fog, room to room, and at every doorway {place} seemed to grow a little more familiar. At dawn {name} was alone, but the glow still hung in the window."
  }
 },
 {
  "level": "mild",
  "title": "Lanterns in the Dark Grass",
  "tagline": "Tiny lights drew a path across the floor.",
  "chapters": [
   {
    "title": "A Night Too Dark",
    "entity": "Faint green sparks",
    "p": [
     "The power went out at {place} just as {name} sat down to study, and the dark that followed was the deep, soft sort that swallows corners. {name} felt for a candle, found none, and settled in near {spot}, listening to the house tick and settle around them.",
     "Then a pale green spark blinked into being by the door. It pulsed once, twice, and went out. Another appeared beside it. And another, drifting lazily upward, tiny and warm and perfectly silent, like thoughts rising out of a sleeper.",
     "{name} sat up, astonished. Fireflies, in the middle of the night, inside {place}, in a season when they should not have been out at all. They floated in a loose, glowing line across the room, each one pulsing gently, as if gathering their courage before something important."
    ]
   },
   {
    "title": "A Trail of Green Light",
    "entity": "Wandering fireflies",
    "p": [
     "By {time} there were dozens. They hovered near the ceiling, then dipped low and spread along the floor in a winding trail. It looked exactly like a path through tall grass, drawn in light, curving past furniture, around corners and out through the door.",
     "{name} stood up. The lights near the door brightened, holding steady, patient as a guide. When {name} took one step the line shifted, lighting the next step too. It was an invitation, unmistakably, and as gentle as someone holding a lantern low for a guest.",
     "{name} followed. The trail led past {spot}, through a corridor that smelled faintly of cut grass and warm summer dust. Everywhere the fireflies went, the dark seemed less lonely. They made the same quiet hum that evening makes when children are called indoors."
    ]
   },
   {
    "title": "The Keeper of the Path",
    "entity": "The Lamplighter of Grass",
    "p": [
     "At the end of the trail, a figure sat on a low stool, hands cupped in the air, humming softly. An old man or woman, hard to tell, with a straw hat and a face lined like a dried riverbed. Fireflies gathered at their fingertips, brightening and settling like sparks from a fire.",
     "The keeper did not look up. They lifted one hand, and a firefly rose, floated to the floor, and joined the path. The old person did this slowly, carefully, as if placing stepping stones across a stream, and every light they placed seemed to glow a little warmer.",
     "{name} sat down on the floor. It felt rude to stand over such quiet work. The keeper noticed and gave a small nod of welcome, the sort you give a latecomer slipping into a back row, and the fireflies swirled in a pleased, glittering spiral."
    ]
   },
   {
    "title": "Everyone They Walked Home",
    "entity": "The Lamplighter of Grass",
    "p": [
     "The story came in glimmers. Long ago, before roads and lamps, this had been a field, and the old keeper had lived beside it. Whenever someone was out late, a student, a farmhand, a child after a festival, the keeper held up a jar of fireflies and walked them to their door.",
     "Hundreds of people, hundreds of nights. The keeper never remembered every name, but never forgot a single walk. Some of them grew up and left. Some stayed in touch for years. And some, in time, went on ahead to places where no field-path was needed.",
     "{name} looked at the swirling lights with new eyes. Each one pulsed in its own slow rhythm, a little different from its neighbour. Each was a signature. These were not insects at all. They were the people the keeper had guided home, each returned to light the way in turn."
    ]
   },
   {
    "title": "The Debt of Light",
    "entity": "The Lamplighter of Grass",
    "p": [
     "{name} understood the whole circle. The keeper had given light to others so many times that the light had come back. On nights when darkness was deepest, the keeper's old friends glowed in the grass, and made a path for the keeper, who had no one left to walk home.",
     "But the keeper had forgotten how to follow. Habit was stronger than kindness. The old person kept placing lights for others, never stepping onto the path themselves, and the fireflies drifted anxiously at their shoulders, trying to herd them toward the door.",
     "One firefly settled on {name}'s sleeve. It pulsed twice, slowly, and flew back to the keeper's hat. Then another. It was a quiet request, shy and sweet: please help us. {name} could feel the tiny weight of every light asking for the same thing at once."
    ]
   },
   {
    "title": "Light the Way for the Keeper",
    "entity": "The Lamplighter of Grass",
    "p": [
     "The keeper finally lifted their head. The face under the straw hat was tired and kind, and in the eyes were reflected a hundred soft green stars. The old hand reached out, shaking slightly, and offered {name} a stool as one offers a place at a fire.",
     "Past the keeper, the trail of lights curved into the dark and ended at a wide, dim doorway where dawn was beginning to pale the glass. It was clear what was needed: somebody to walk the keeper along it, and be a companion for the last stretch.",
     "The fireflies waited, trembling with hope. {name} could slip away from the strange glow and hurry to a safe, ordinary corner of {place}, sit still and let the keeper decide alone, or take the old hand, rise, and offer to walk the path together."
    ]
   }
  ],
  "endings": {
   "run": "{name} backed away and hurried into the dark, and the lights drifted after them, gently, then fell back. At dawn the power came on with a hum. The floor was bare, the corridor empty. But on {name}'s sleeve a single green spark pulsed once, softly, as if to say it understood, and went out.",
   "stay": "{name} stayed on the floor and watched in silence while the keeper rose slowly and walked the glowing path alone, a firefly resting on each shoulder. At the doorway the old figure paused and looked back with a nod. By dawn the grass-smell had faded, and the room held only a quiet, lingering warmth.",
   "answer": "{name} took the old hand, light as dry leaves, and stood. They walked together down the glowing trail while the fireflies closed in on every side like a river of stars. At the doorway the keeper smiled and dissolved into gold. Dawn arrived, and {name} stood alone in {place}, hands full of tiny, fading light."
  }
 },
 {
  "level": "mild",
  "title": "The Tree That Remembered {name}",
  "tagline": "Out-of-season leaves kept falling indoors.",
  "chapters": [
   {
    "title": "Leaves Out of Season",
    "entity": "Falling leaves",
    "p": [
     "It was nowhere near autumn, yet at {time} a dry brown leaf drifted down and touched {name}'s knee. {name} looked up from the desk near {spot}. The ceiling was bare and clean. Another leaf spiralled down, then another, whispering across the floor like a slow, soft rain.",
     "The leaves smelled of woodsmoke, old books and warm bark. {name} picked one up. It was broad and veined and unmistakably real, edged gold at the rim. On its surface a faint pattern shimmered like handwriting, tiny lines too small to read, fading even as {name} watched.",
     "From beyond the window came a deep, slow creak, the sound of a large and ancient thing stretching its limbs. A massive old tree stood against the sky near {place}. {name} had walked past it a hundred times without a second look. It looked, tonight, as if it were listening."
    ]
   },
   {
    "title": "The Branches Lean In",
    "entity": "A listening tree",
    "p": [
     "{name} went to the window. The old tree's boughs had bent toward the glass, bare fingers spread, though there was no wind. Pale leaves still fell from empty branches in a steady, hush-quiet stream, landing on the sill, the floor, the open pages of {name}'s notes.",
     "Each leaf that touched {name} gave a small, warm tingle, like someone tapping a shoulder. And with each one came a snippet of image: a child on a swing, a couple arguing quietly over lunch, a student sleeping on the roots, a rainy day when nobody came and the tree stood alone.",
     "{name} caught one and held it to the light. It was a memory, plainly and simply. The tree was not shedding leaves. It was shedding remembrances, one after another, as if clearing a lifetime's drawer for someone who could finally look inside it."
    ]
   },
   {
    "title": "The Voice in the Rings",
    "entity": "The Memory-Keeper",
    "p": [
     "A sound rose through the floorboards, a soft, groaning hum, like a cello played underground. {name} placed a hand on the wooden window frame and felt it vibrate. The words came slowly, rounding like growth rings: \"You. Sat. Here. Beneath me.\"",
     "{name} blinked. The tree was speaking in the way old things do, in fragments and pauses. It said that it remembered everyone who had ever stopped in its shade, every sigh, every secret, every promise carved into its bark with a pocketknife and a nervous heart.",
     "{name} sat very still. The tree's voice was slow and enormous and unexpectedly gentle. It was not a threat. It was an old, old friend, talking at last. It had remembered {name} too, not as a name, but as someone who had once looked up at its branches and smiled."
    ]
   },
   {
    "title": "Morning Is Coming",
    "entity": "The Memory-Keeper",
    "p": [
     "More leaves fell. The tree explained, in pieces, that tomorrow was its last day. People with ropes and tools were scheduled to arrive at sunrise. They were not cruel. The tree had grown old and hollow, and its branches, they said, might fall on someone.",
     "The tree was not angry. It was only afraid of one thing: that all it carried would go with it. Thousands of mornings, thousands of rainy afternoons, thousands of whispered lives, folded into rings that no one would ever count, no matter how carefully the stump was measured.",
     "{name} listened in the cool dark, a hand on the trembling frame. Outside, the branches swayed in a breeze that was not there. It seemed impossible to be asked to hold such weight. And yet the tree was asking, not demanding. It had never learned how to demand."
    ]
   },
   {
    "title": "The Small Brown Seed",
    "entity": "The Memory-Keeper",
    "p": [
     "Something rolled across the floor and stopped against {name}'s shoe. It was a seed, plump and brown, in a papery coat, warm as a coin held in a palm. It had fallen from nowhere. It pulsed faintly, once, as if it carried a tiny heartbeat of its own.",
     "A final gust of leaves swirled around {name}, and in each one was a flash: a hundred faces, a hundred seasons, all of them different and all of them held. The tree was handing over everything it had been, in small, readable pieces, hoping to be remembered by someone.",
     "The creak at the window softened to a hum. The tree was waiting, as trees do, patiently. It asked for very little. A seed carried. A seed planted. A story told, now and then, to someone who might otherwise walk past and never know the ancient friend standing beside the path."
    ]
   },
   {
    "title": "A Promise or a Goodbye",
    "entity": "The Memory-Keeper",
    "p": [
     "{name} held the seed in a closed hand. It was very light, and yet it felt like the heaviest thing in the world: a whole forest, folded small. The last leaves fell, and the branches stood still, bare and dark against a sky beginning to pale.",
     "Time was short. The first workers would arrive within hours. {name} had a choice, quiet and personal: to leave the seed and the ancient voice behind and hurry back to the lights, to sit motionless and let the tree finish its farewell unanswered, or to speak.",
     "The tree held its breath. A single last leaf hovered in the air above {name}'s palm, waiting to land. {name} could feel the whole slow, patient history of the place pressing gently against the window glass, asking one small, simple, enormous question."
    ]
   }
  ],
  "endings": {
   "run": "{name} dropped the seed and ran, and the tree let out a soft sigh as the leaves stilled. At dawn the workers came, and the old tree fell quietly. {name} watched from {spot}. Afterward, on the bare floor by the window, a single brown seed lay waiting, and {name} stood a very long time before finally picking it up.",
   "stay": "{name} closed a hand around the seed and said nothing, eyes on the dark branches. The tree seemed to understand. By morning the leaves had vanished, and when the workers arrived the old trunk stood bare but peaceful. A small brown seed still sat warm in {name}'s pocket, and {name} had no memory of putting it there.",
   "answer": "\"I'll plant it,\" {name} promised. \"And I'll remember you.\" The last leaf landed on their palm, warm as a handshake. The tree sighed, and all its branches seemed to lighten. At dawn the workers worked gently. By spring, in a quiet corner near {place}, a small green shoot unfurled, and {name} was the only one who knew its name."
  }
 },
 {
  "level": "mild",
  "title": "The Weight at the Foot of the Blanket",
  "tagline": "Something warm kept checking every door.",
  "chapters": [
   {
    "title": "Just Cold Feet",
    "entity": "A warm weight",
    "p": [
     "{name} was alone at {place} that night, tucked under a blanket near {spot} with a lamp on low. Sometime after {time}, something warm and heavy settled at the foot of the blanket. It pressed down gently, the way a sleepy animal curls up for the evening.",
     "{name} did not move. There was no animal. The room was shut and silent. Yet the weight rose and fell in a slow rhythm, and a deep, rattling hum, soft as a kettle just off the boil, drifted through the quilt and into {name}'s bones.",
     "A purr. Unmistakable. {name} lay stiff for a long minute, then, very carefully, lifted the edge of the blanket. Nothing. Only the dent of a small body in the fabric, warm to the touch, slowly cooling as the purring stopped, as if it had heard {name} stir."
    ]
   },
   {
    "title": "Pawprints in the Dust",
    "entity": "A phantom cat",
    "p": [
     "The weight lifted, and a soft thump sounded on the floor. {name} sat up. Tiny, neat pawprints crossed the dust near {spot}, appearing one at a time, the invisible walker pausing to sniff the corners and stretch each paw before stepping forward with great dignity.",
     "They led to the door. A faint scratch came from the wood, then a long, impatient meow, thin as a thread. {name} opened the door a crack, and a cool draught slid through, ruffling nothing, and the pawprints vanished into the corridor beyond.",
     "{name} hesitated, then followed. Some stubborn, curious part of the mind had already decided this was not a threat. It was a cat on a mission, and cats on missions cannot be argued with. The soft padding ahead paused whenever {name} fell behind, waiting."
    ]
   },
   {
    "title": "Checking the Doors",
    "entity": "The Night Warden's cat",
    "p": [
     "The unseen cat led {name} along the corridors of {place}, stopping at every door. At each it rose on its hind legs, pressing a paw against the wood. A small rustle, a soft headbutt against the frame, and then a satisfied tail-flick, and on to the next.",
     "It was a ritual. Door, paw, nod. Window, sniff, nod. At the stairs it sat, scanned the dark with invisible eyes, and gave a single approving chirp. {name} found themselves nodding too, as if joining a night patrol that had been going on for decades.",
     "At the end of the round, near {spot}, a faint outline appeared, ginger-grey, sleek and tired, sitting on a worn mat beside an empty chair. The cat looked at {name} with huge amber eyes, and then at the chair, waiting for someone to sit there."
    ]
   },
   {
    "title": "The Warden's Chair",
    "entity": "The Night Warden's cat",
    "p": [
     "{name} understood. Long ago, an old night warden had walked these halls each evening with a lamp and a stick, checking latches, murmuring good-nights. The cat had trotted at their heel every night. Together they had made sure every door was locked and every sleeper safe.",
     "When the warden grew too old for the rounds, the cat kept them going alone for a while. Then the cat, too, grew old and slept for good at the foot of the empty chair. But duty is a stubborn thing, and the cat's love of it outlasted both of them.",
     "Now each night the cat checked every door, hoping the old warden would be waiting by the chair when the round was done, lamp lit, ready to say the one line that ended the shift. The chair stayed empty, and the cat stayed anxious, and the round began again."
    ]
   },
   {
    "title": "All Is Well",
    "entity": "The Night Warden's cat",
    "p": [
     "{name} noticed the small things now. The cat's ears twitched at every distant creak, and its whiskers were stiff with tiredness. It had been walking these halls for a very long time, afraid to rest, certain someone must be responsible for the sleeping people in {place}.",
     "A clue came with the cat's glance at the lamp near {name}'s hand. It wanted the light. It wanted the stick, the shuffle, the low murmur of an old voice saying, \"All's well, my friend. All doors are fastened. Time to rest.\" Without those words, the shift could never end.",
     "{name} saw the cat's tail begin to droop. Dawn was an hour away. The old chair waited, silent. The cat looked up with a hopeful, anxious, tired, trusting face, and {name} realised it had chosen them, a stranger, to be the new keeper of the night."
    ]
   },
   {
    "title": "The Round Is Done",
    "entity": "The Night Warden's cat",
    "p": [
     "The cat leapt up onto the chair, turned in a circle, and sat very straight, watching {name} with those great amber eyes. It was clear what the animal wanted. Someone had to say that the doors were checked, and the round was finished, and the cat could stop.",
     "It felt silly and enormously serious at the same time. {name} had never spoken to a ghost cat before. There was no manual for it. But the cat's tiredness was so honest, and so loyal, that the right words seemed to sit just behind the teeth.",
     "{name} could back away down the corridor and leave the cat to its endless rounds, stay perfectly still and wait for the moment to pass, or sit in the empty warden's chair, lamp in hand, and give the little guardian the answer it had waited so long to hear."
    ]
   }
  ],
  "endings": {
   "run": "{name} hurried back to the blanket and pulled it over their head. The soft padding followed, paused outside the door, and began its slow rounds again. At dawn the corridors were empty. But on {name}'s blanket lay one single, soft, ginger hair, and a small dent, still warm, where a very tired guardian had briefly lain down.",
   "stay": "{name} stayed motionless on the step while the cat watched, ears low, unsure. Eventually the animal gave a small sigh, circled the chair three times, and curled up. It did not fade, but its eyes closed. At sunrise {name} found a neat set of pawprints leading to the chair, and a deep, contented purr still humming in the quiet air.",
   "answer": "{name} sat in the warden's chair, lifted the lamp and said gently, \"All doors checked. All is well. You can rest now.\" The cat climbed into {name}'s lap, purred once, loud and deep, and melted into warmth. At dawn {name} woke to pale sunlight. The lamp was still glowing, and the whole of {place} felt softly, wholly safe."
  }
 },
 {
  "level": "scary",
  "title": "One Step Too Many at {place}",
  "tagline": "Count the stairs. Then count again.",
  "chapters": [
   {
    "title": "Twelve Steps Down",
    "entity": "Unseen counter",
    "p": [
     "Everyone else at {place} had gone home for the break, which was why {name} had the whole building to themselves, a flask of tea and a deadline. By {time} the work was done and the tea was cold. {name} switched off the desk lamp and headed for the stairs near {spot}.",
     "The stairwell was narrow and lit by one weak bulb. {name} had used it a hundred times and knew it by heart: twelve steps down to the landing, a turn, twelve more. The rubber on every tread was worn silver in the middle, polished by years of other feet.",
     "Halfway down, {name} counted without meaning to, the way people do. Eleven. Twelve. Then a thirteenth step, and {name} stopped with one foot in the air. There was no thirteenth step. There never had been. The bulb gave a small sick flicker, and the air smelled of chalk."
    ]
   },
   {
    "title": "Chalk on the Wall",
    "entity": "Scratching in the dark",
    "p": [
     "{name} went back up and came down again, slower this time, one hand on the cold rail. Twelve steps, then the landing, right where it belonged. {name} laughed once, a thin sound the stairwell swallowed, and decided that tiredness was the only thing wrong here.",
     "Then came the scratching. It was soft and steady, like chalk dragged across plaster, and it seemed to come from beneath the stairs. {name} crouched and peered through the gap between the treads. Dust drifted down. A stub of white chalk lay on the floor, still rocking.",
     "On the wall behind it were tally marks, scratched in neat bundles of five, hundreds upon hundreds, the chalk still bright. The last bundle had only four strokes. As {name} watched, the fifth was drawn in by nothing at all, and a whisper below said, \"Twelve.\""
    ]
   },
   {
    "title": "The Landing That Moved",
    "entity": "The Stair-Counter",
    "p": [
     "{name} took the stairs at a run and counted aloud to keep steady. Ten, eleven, twelve. The landing was not there. Under {name}'s foot a thirteenth step waited, polished and pale, and the whole stairwell tilted as if it had been built to catch someone mid-stride.",
     "{name} caught the rail and hauled back, heart slamming. The thirteenth step vanished. Above, the bulb flickered once, and each stair gave a long tired creak, as though something heavy had just stepped off the top of the flight and begun to descend behind {name}.",
     "The whisper was closer now, counting upward with a patient, dry voice. One. Two. Three. Each number came with a cold breath on {name}'s neck. It never reached thirteen. It stopped at twelve every time, then began again, hungry for the number that was wrong."
    ]
   },
   {
    "title": "The Man Who Built It",
    "entity": "The Stair-Builder",
    "p": [
     "A faded brass plate was screwed to the wall of {place}, and {name} had never once read it. Under the dust it said: these stairs were built to twelve, as the plans required. The builder had signed it with a flourish, and then someone had scratched through the signature.",
     "{name} understood slowly. A long time ago an owner had ordered one extra step squeezed in, to save money on the landing, and the builder had protested and been ignored. On the first night of use, the builder came to measure in the dark and trod on the step that should not exist.",
     "That was the whisper: a mind that would not stop counting, sworn to twelve. Every chalk bundle was a person who had misstepped on the thirteenth, because a builder's ghost cannot bear a wrong count. {name} looked at the unfinished bundle and felt the stairs lean closer."
    ]
   },
   {
    "title": "Tally Marks",
    "entity": "The Thirteenth Step",
    "p": [
     "The bulb went out. In the dark, {name} could hear the chalk working fast, drawing line after line along the wall, closing in from above and below at once. The corridor near {spot} suddenly seemed very far away, and there was no light there to follow.",
     "A pale shape grew on the steps beneath {name}'s feet. It was the thirteenth step, glowing faintly like old bone, wide enough for exactly one person. The chalk marks glittered around it. {name} saw that the final bundle now had a fifth stroke, still unfinished.",
     "The dry voice spoke from just behind {name}'s shoulder, so close the chalk dust settled on their sleeve. \"Count it with me,\" it said. \"Count the stairs. I must have the number right.\" The thirteenth step hummed beneath {name}'s trembling shoe, waiting to be trusted."
    ]
   },
   {
    "title": "The Last Number",
    "entity": "The Counter at the Landing",
    "p": [
     "{name} stood on the twelfth step with the pale thirteenth below and the chalky breath above. The dark was total. Every nerve said that the building had been waiting for exactly this: a person alone at {place}, in the dead hours, forced to choose how to finish the flight.",
     "Below, the bundle of marks scratched itself shut with a small dry click. The counter was waiting for a number. {name} could feel the shape of the answer in the stairwell, as solid as a hand held out for payment, and every second it grew heavier.",
     "{name} could run down onto the glowing step and trust the landing to be there. {name} could freeze on the twelfth stair and let the counting finish without them. Or {name} could speak into the dark, and say the number out loud, and see what answered."
    ]
   }
  ],
  "endings": {
   "run": "{name} leapt for the thirteenth step. It held, and kept on holding, a long soft drop that never reached a floor. At dawn the caretaker found the stairs perfectly ordinary and twelve steps long. Only the chalk on the wall had changed: a new bundle of five, and beneath it, quietly, a name that matched {name}'s.",
   "stay": "{name} stood frozen while the counting rose and fell around them, number after number, never finishing. At first grey light the whisper stopped. The thirteenth step was gone. But on the wall beside {name}, a fresh tally bundle was drawn, and the chalk was still warm at {name}'s own shoulder.",
   "answer": "\"Twelve,\" {name} said, clearly. The stairwell sighed like a held breath released. Chalk crumbled from the walls, the thirteenth step sank away, and dawn came through the window in dusty bars. At the bottom, {name} turned and counted the stairs one last time. There were fourteen."
  }
 },
 {
  "level": "scary",
  "title": "Knocking from the Bricked Door",
  "tagline": "Two slow knocks. One quick. Then silence.",
  "chapters": [
   {
    "title": "The Wall That Used to Be a Door",
    "entity": "Unknown knocker",
    "p": [
     "{name} had come back to {place} late, locked out of every easy route and forced to cut through the old wing. There, at the dead end of the corridor near {spot}, was the arch that everyone ignored: a doorway filled with bricks, flush and grey, plastered over long ago.",
     "It was cold in the old wing, colder than the night outside. {name} paused to get their bearings and noticed a smell that did not belong: wet lime, the sharp mineral smell of fresh mortar, as if somebody had been building here only minutes before.",
     "{name} put a palm against the bricked arch without quite knowing why. It was damp. The mortar between two bricks was soft and glistening, the colour of cold porridge. Behind it, very faintly, something shifted, and the plaster trembled under {name}'s hand."
    ]
   },
   {
    "title": "Two Slow, One Quick",
    "entity": "The Knocker",
    "p": [
     "The knock came from the other side. Two slow raps and one quick, dull, as if from knuckles wrapped in cloth. {name} jerked away and stood very still, listening to the old wing hold its breath. The knock came again, same rhythm, patient and exact.",
     "{name} told themself it was pipes, or a settling beam, and began to walk away. Behind {name} the knocking followed down the corridor, but not from the arch. It was in the wall at {name}'s elbow now, rapping along each brick in turn, keeping pace.",
     "At the corner, {name} stopped and put an ear to the plaster. Under the knocks, so faint it might have been imagination, a voice was whispering one word, over and over, the way people speak when they have said it for years. \"Stay, stay, stay.\""
    ]
   },
   {
    "title": "The Mortar Is Wet",
    "entity": "The Mason in the Wall",
    "p": [
     "{name} hurried back to the arch to look closer. The knocks hammered faster now. A line of fresh mortar had pushed out between the bricks, as if the wall were sweating, and a single brick had slid a finger's width out of line.",
     "It was not coming out. It was going in. Something on the other side was pressing that brick back, rebuilding it, one patient hand at a time. {name} saw a fingerprint pressed into the wet lime, long and pale, and watched it slowly smooth itself away.",
     "The lights in the old wing dimmed to a dirty orange. All along the plastered corridor the knocking began, hundreds of raps in the same rhythm, brick after brick, as though the whole building were a door and someone inside it was asking to be let out, or kept in."
    ]
   },
   {
    "title": "What the Mason Was Holding",
    "entity": "The Sealed Watchman",
    "p": [
     "A name was scratched deep into the plaster beside the arch, and {name} recognised the old word for a night watchman. The story was in the grooves: a watchman had once found a door at {place} that would not stay shut, and a draught from it that no one could explain.",
     "The watchman had bricked it up alone, night after night, from the inside, to keep whatever came through from reaching the rooms where people slept. Nobody had known. The mortar was never meant to hold a wall. It was meant to hold a person against it.",
     "{name} understood the knocking. Two slow, one quick: the signal a watchman gives at the end of a round. All is well, all is held. The watchman was still on duty, still pressing the bricks into place, afraid that no one had come to relieve the post."
    ]
   },
   {
    "title": "Something on This Side",
    "entity": "The Thing Behind {name}",
    "p": [
     "The knocking changed. It became frantic, uneven, a drumroll of warning, and the voice inside the wall rose to a hiss. \"Not me,\" it said. \"Not me. Behind. Behind you.\" {name} felt the old corridor go very quiet, and the hair on their arms lifted all at once.",
     "Down the passage, near {spot}, the darkness had a different texture. It was thicker, as though something stood where the light could not reach, and it had been standing there for a long time, quietly, listening to {name} listen to the wall.",
     "A single brick fell from the arch and shattered on the floor. Behind it, in the black gap, a hand pressed flat against the dust, fingers spread, mortar-grey. It was not reaching out. It was pushing back, hard, as though the arch were about to give."
    ]
   },
   {
    "title": "Relief of the Watch",
    "entity": "The Watchman and the Door",
    "p": [
     "{name} stood between the arch and the dark, in the place where a guard would stand. The knock came again from the wall, slow, slow, quick, but now it sounded like a question. It was waiting for a reply. It had waited a very long time.",
     "From the corridor behind {name} came the faintest scrape of a foot. Whatever had been drawn by the loosened bricks was coming nearer, step by patient step, and the lights of {place} dimmed and brightened with every one, like a slow heartbeat.",
     "{name} could run for the stairs and leave the old wing to its wall. {name} could stay perfectly still and let the watch continue in the dark. Or {name} could raise a hand, knock back two slow and one quick, and answer a stranger who had been alone for years."
    ]
   }
  ],
  "endings": {
   "run": "{name} fled down the corridor and did not look back. Behind, bricks clattered into place one by one, building a new wall across the passage and sealing the old wing. At dawn, {name} found their own way out blocked by neat, damp masonry, and from the other side a soft voice said: stay.",
   "stay": "{name} stood so still the dust settled on their shoulders. The thing from the dark came right to {name}'s ear, listened for a heartbeat, then passed. At dawn, the arch was whole and dry. Between two bricks, a fingerprint was pressed into the mortar, and it matched the size of {name}'s.",
   "answer": "{name} knocked two slow, one quick. The wall went silent. Then the bricks sighed apart and a tired, dusty figure stepped out, touched {name}'s shoulder in thanks, and dissolved into the morning. When {name} turned, the arch behind was freshly bricked, and the mortar was still wet, and something in the wall was knocking back."
  }
 },
 {
  "level": "scary",
  "title": "Every Time the Lights Blink at {place}",
  "tagline": "It gets one step closer each flicker.",
  "chapters": [
   {
    "title": "A Long Corridor, a Weak Bulb",
    "entity": "Flicker",
    "p": [
     "The storm had knocked out half the power at {place}, and the rest of the lights were struggling. {name} sat on the floor of the long corridor near {spot}, phone at two percent, waiting for someone to answer a message that might not arrive until morning.",
     "The corridor ran about forty paces from end to end, doors on both sides, all closed. At the far end hung a single tube light, buzzing like a trapped insect. At {time}, it blinked off and on again, so quickly {name} almost missed it.",
     "{name} did not mean to look at the far end, but the light kept pulling the eye there. Each blink made the corridor go black for half a second, and in that half second the floor smelled suddenly of old machine oil, thick and warm and wrong."
    ]
   },
   {
    "title": "The Shape at the End",
    "entity": "Figure in the flicker",
    "p": [
     "The light blinked again, and something stood at the far end of the corridor. It was tall and narrow, a darker piece of dark, perhaps a coat hanging on a hook. Then the light steadied, and the shape was gone, and {name} laughed unsteadily at nothing.",
     "{name} stared at the spot where it had been. The tube buzzed. The doors stayed closed. When the next blink came, the figure was there again, and this time it stood a little closer, at the edge of the light, with something square held against its chest.",
     "It did not move when the light steadied. It simply was not there. {name} counted the doors between them and the place where it had stood and understood that the thing was not walking in any way that could be seen. It was only arriving, one blink at a time."
    ]
   },
   {
    "title": "Four Doors Away",
    "entity": "The Inspector",
    "p": [
     "{name} stopped looking at the lights and looked at the floor instead, but the buzzing grew louder, and the smell of machine oil rose with it. A sound began, soft and regular: a heavy rubber stamp being pressed against paper. Thunk. Pause. Thunk. It came from the corridor.",
     "When the lights blinked, {name} saw it clearly for half a second, four doors away. A long grey coat, a peaked cap, a face shaded into nothing. In one hand, a clipboard. In the other, a stamp. It paused at each door and pressed the stamp to the wood.",
     "Each door it passed took a small black mark that glistened as if wet. Three doors left. The lights flickered. Two doors. {name} did not breathe. The thing was working steadily along the row, and every door it stamped was closing a little more tightly shut."
    ]
   },
   {
    "title": "The Round Sheet",
    "entity": "The Night Inspector",
    "p": [
     "{name} remembered the old story that no one at {place} liked to tell. Years ago an inspector had walked this corridor every night, checking each door and signing his sheet, and one stormy night had stopped mid-round when the lights failed. The sheet had never been signed.",
     "The inspector was still on that round. He could not finish until every door was accounted for, every room checked, every person marked present. The stamp was not a threat. It was a form of arithmetic. Anything unmarked simply did not count, and would be removed.",
     "{name} looked down at their own hands and saw, to their horror, a faint black smudge on the left palm, as though the stamp had already touched them. The light blinked, and the Inspector stood two doors away. The clipboard turned slowly toward {name}."
    ]
   },
   {
    "title": "One Door Unchecked",
    "entity": "The Inspector's Stamp",
    "p": [
     "The lights blinked, and the Inspector was one door away. {name} could see the sheet clearly now, a column of names in faded ink, every line struck through except the last, which was blank. At the end of the blank line, a single word: unaccounted.",
     "The tube light buzzed like a swarm. The oil smell filled {name}'s mouth. Each flicker brought a wave of cold off the Inspector's coat, and {name} noticed that the shadow thrown on the wall did not match the shape of the figure that cast it.",
     "In the next blackout, {name} felt the clipboard pressed against their knee, and a stamp hover over their skin. When the light came back, the Inspector stood directly above, patient and tireless, pen raised, waiting for {name} to do something at last."
    ]
   },
   {
    "title": "Present or Absent",
    "entity": "The Night Inspector",
    "p": [
     "The long corridor of {place} fell silent. The buzzing paused, as though the building itself were listening. The Inspector bent forward until the blank cap-shadow touched {name}'s face, and the pen tapped the clipboard twice, slow and polite, over the empty line.",
     "{name} knew that the next blink would be the last. After it, the stamp would fall, and the line would be filled in one way or another. The corridor behind was too long to outrun, and the Inspector's patience seemed to have no end at all.",
     "{name} could run for the exit door and trust the dark. {name} could sit completely still and hope the round would pass them by. Or {name} could speak up, clearly, and answer the one question this thing had been silently asking for decades."
    ]
   }
  ],
  "endings": {
   "run": "{name} bolted for the exit and the lights blinked with every stride. The stamp fell just behind, always a step away. Outside, rain had stopped, and dawn was grey. On {name}'s left palm, a black mark had dried: the word absent, stamped neatly, and a small door-number beneath it that nobody in {place} had ever used.",
   "stay": "{name} did not move. The pen scratched once, almost gently, and the Inspector straightened and drifted on, stamping door after door, until the lights steadied and the morning crept in. The corridor was ordinary. But the last door was freshly stamped, and the number on it was {name}'s own.",
   "answer": "\"Present,\" {name} said. The Inspector tipped its cap, signed the sheet, and let it fall to the floor like a dead leaf. The lights held steady and the buzzing stopped. At dawn, {name} found a clipboard in their own bag, a stamp inside it, and the first line of tomorrow's round already waiting."
  }
 },
 {
  "level": "scary",
  "title": "The Room Between the Rooms at {place}",
  "tagline": "A door that was not there at dusk.",
  "chapters": [
   {
    "title": "Counting the Doors",
    "entity": "Unlisted door",
    "p": [
     "{name} had walked the upper corridor of {place} so often that the doors had become furniture. There were ten of them. At {time}, coming back from the washroom in a half-sleep, {name} counted them again without thinking, and stopped dead at the sixth. There were eleven.",
     "The extra door sat between two rooms that had always shared a wall. It was a plain brown door, slightly warped, with a brass number plate whose digits had been scratched off. A thin line of light showed beneath it, and beside it hung a faint smell of lavender talc.",
     "{name} stood in the corridor near {spot} and told themself this was the sort of thing people imagined at that hour. But the extra door was not imagined. It had dust on its hinges. It had a worn patch on the handle. It had clearly always been there, waiting."
    ]
   },
   {
    "title": "Static Between Stations",
    "entity": "Voice on a radio",
    "p": [
     "Somewhere behind the door, a radio was playing. It was not music but the hiss of a dial turned between stations, a soft electric sea, and inside the hiss a voice kept surfacing and sinking, saying something over and over that {name} could almost, but not quite, hear.",
     "{name} put an ear against the wood. The hiss rose and fell like breathing. Then the voice came through clearly, flat and weary, reading out a list of names, the way a clerk calls a register. Each name was followed by the same word: found, found, found.",
     "The list stopped. The static paused. And the voice said, very distinctly, \"{name}.\" The handle was warm under {name}'s trembling hand, as if someone on the other side had just let go of it, and the lavender smell grew so thick it made {name}'s eyes water."
    ]
   },
   {
    "title": "The Tidy Little Room",
    "entity": "A room that shouldn't exist",
    "p": [
     "The door opened without a sound. Inside was a small, tidy room with an iron-framed bed, a wooden desk, a lamp with a cloth shade, and a radio glowing amber. The window looked out on blackness that was not the night outside. Everything was carefully, lovingly placed.",
     "The bed had been slept in recently. The blanket still held a hollow, and on the pillow lay a pair of reading glasses folded neatly. On the desk, a calendar was open to a month that no longer existed, and every date had been crossed off but one.",
     "{name} stepped inside, just a single step, to see the calendar properly. Behind them the door swung shut. The latch clicked, and the corridor of {place} was suddenly not on the other side of it at all. Only the radio hissed, and the lamp flickered once."
    ]
   },
   {
    "title": "The Name Scratched Out",
    "entity": "The Forgotten Tenant",
    "p": [
     "On the back of the door, someone had pinned a card with a name written in careful ink, and the name had been scratched out so hard the paper had torn. Beneath the scratches, only the first letter survived. {name} stared at it and felt the loneliness of the room.",
     "{name} understood. This room belonged to someone the world had misplaced. A name dropped from a register, a bed given away, a face forgotten by everyone who had ever known it, until the room itself had drifted loose from the building and hidden between two walls.",
     "The radio crackled, and the voice spoke again, softly, to {name}. It was not a threat. It was a plea so worn thin that it was almost casual. \"Nobody says it anymore,\" it said. \"If nobody says it, I can't go. And you'll be so easy to keep.\""
    ]
   },
   {
    "title": "The Hollow in the Bed",
    "entity": "The Tenant in the Walls",
    "p": [
     "The blanket shifted. A slow shape pressed into the mattress, as though someone invisible was sitting down on it, and the iron frame creaked under a weight that was not there. {name} smelled lavender, warm skin, old wool. A shape the size of a person turned toward {name}.",
     "The air near the bed thickened and grew cold, and {name} saw their own breath hang in front of them. The radio hissed louder. In the gloom between the desk and the bed, an outline took form, shy and stooped, a figure with its face turned away.",
     "It was not angry. That was the dreadful part. It was grateful, desperately, for company, and it would keep that company for as long as it could. The window beyond the lamp showed no stars, no streets, nothing of {place}, only a dark that was slowly becoming a wall."
    ]
   },
   {
    "title": "Say It",
    "entity": "The Forgotten Tenant",
    "p": [
     "The figure rose from the bed, and the lamp dimmed. The door at {name}'s back had no handle on this side. The torn card trembled, and {name} could read, in the last surviving curl of ink, enough to guess a name, though not enough to be sure.",
     "The radio fell silent. The room seemed to lean in, every shadow tilting toward {name} like a listener bending to catch a word. The figure's hand lifted slowly, palm open, not grasping, only asking. The lavender smell caught in {name}'s throat.",
     "{name} could hammer on the door and try to run. {name} could stand dead still, afraid even to breathe, and hope that the forgotten one grew tired of waiting. Or {name} could take the torn card, say the half-remembered name aloud, and give it back."
    ]
   }
  ],
  "endings": {
   "run": "{name} hurled themself at the door, and it opened onto the corridor of {place} as if it had never been shut. Looking back, {name} saw ten doors, no eleventh. But in the morning, the register on the notice board had a line scratched out hard, and the name under the scratches was {name}'s own.",
   "stay": "{name} stood motionless as the figure settled on the bed and the radio began to hum a lullaby. Dawn came through a window that had not been there. {name} woke on the iron bed, the door gone, hearing voices pass in the corridor outside, calling for someone, and not once calling {name}.",
   "answer": "{name} said the name, and the room exhaled. Lavender faded, the radio clicked off, and the walls became plain plaster. Daylight showed ten doors. But that morning, friends at {place} paused before greeting {name}, frowning, trying to recall, and had to be reminded who they were speaking to."
  }
 },
 {
  "level": "scary",
  "title": "The Keeper of Every Lock at {place}",
  "tagline": "Every door tonight locks itself behind you.",
  "chapters": [
   {
    "title": "A Click in the Dark",
    "entity": "Unseen locksmith",
    "p": [
     "It was late when {name} noticed the first lock. They were working alone in a back room of {place}, reading by one lamp, when a small, neat click came from the door behind them. {name} turned and found the key turned, though no one had been near.",
     "{name} unlocked it, annoyed, and went back to the desk. A moment later it clicked again. Another click followed from the corridor, then another further away, a trail of sounds like a small animal running through the building and shutting every door on the way.",
     "The air smelled of oiled brass, the clean metal smell of a locksmith's bench. {name} stood at the doorway near {spot}, listening. At {time}, somewhere in the dark, the last distant door shut with a quiet, final clack that seemed meant to be heard."
    ]
   },
   {
    "title": "Tumblers",
    "entity": "The Lock-Turner",
    "p": [
     "{name} tried every door in the passage and found each one bolted. Not stuck, but properly locked, with a firm and expert turn of the key. The sound of tumblers fell into place behind every handle {name} touched, as if the locks were agreeing with each other.",
     "At the next door, the key rose out of {name}'s grip. It rose out of the lock, hung in the air for a heartbeat, and turned itself the other way, so the mechanism closed in {name}'s face. The key dropped to the floor, warm and slightly wet.",
     "{name} lifted it, and the teeth were worn smooth by countless turns. Down the corridor of {place}, a soft dragging jingle began, a ring of keys scraped along the floorboards, steady and unhurried, drawing nearer from the dark with a patient, practised rhythm."
    ]
   },
   {
    "title": "The Ring of Keys",
    "entity": "The Keeper",
    "p": [
     "By the third corridor, {name} could see it. The Keeper was tall and bent, wearing a long apron stiff with age, a great iron ring of keys hanging from its belt. It never hurried. It paused at each door, turned a key, listened, and moved on without once looking back.",
     "{name} backed away, and the Keeper reached the door they had just passed and locked it. Then it locked the next. Then the next. Everywhere the Keeper walked, rooms closed over and the building shrank, until the only open space was whatever lay around {name}.",
     "At the end of the hall {name} saw the great outer door, the last way out of {place}, and the Keeper was heading for it. Its key ring trembled with every step. Each lock it turned was one more place {name} could no longer go."
    ]
   },
   {
    "title": "Who Is Being Kept Out",
    "entity": "The Keeper",
    "p": [
     "{name} found the Keeper's ledger on a table in the porter's room, a dusty book of entries. Each line recorded a door and a date and a single word: secured. The final pages were crowded, the handwriting frantic, as though the Keeper had been locking doors faster than it could write.",
     "The last entry was circled in red. Something walked outside the windows at night, it said, and tried the handles. Every lock was a promise, and the Keeper had sworn to keep the house shut tight and every sleeper inside safe from the thing that walked.",
     "{name} read the final line twice. It said that the Keeper had been locked in by mistake on the worst night and had been turning keys ever since, never allowed to leave and never allowed to stop. Nobody had told it the night was over. No one had come to unlock it."
    ]
   },
   {
    "title": "The Last Door",
    "entity": "The Thing at the Windows",
    "p": [
     "Something tapped at a window. It was a soft, bony tapping, a fingernail on glass, moving along the outside of {place} from pane to pane in no hurry. {name} had been so afraid of the Keeper that the other sound had barely registered. Now it was everywhere.",
     "The Keeper stopped in the hall and turned. For the first time, it looked at {name}. Its face was a hollow under a cap, but the gaze was kind, even pleading, and a key was held out in one thin hand, as if offering shelter rather than a trap.",
     "The tapping at the windows grew louder, and the Keeper's key ring rang like alarm bells. Every door was shut now except the great outer one, and the Keeper stood in front of it with a final key raised, waiting to know which side {name} wanted to be on."
    ]
   },
   {
    "title": "Which Side of the Door",
    "entity": "The Keeper and the Outside",
    "p": [
     "The great door of {place} shuddered. Something pressed against it from the outside, patient, enormous, and the old bolts groaned. The tapping was no longer at the windows. It was at the threshold, near {spot}, and it was wearing down the very air of the hall.",
     "The Keeper's hands shook on the key. In the thick dark, {name} understood that the final lock could be turned either way. One turn kept the thing out and {name} in with the Keeper forever. The other turn opened the world, and everything standing in it.",
     "{name} could run for the door and drag it open, whatever waited beyond. {name} could stay still in the shut dark and let the Keeper finish its work. Or {name} could ask the question the Keeper had never been asked, and answer what the old hands were begging for."
    ]
   }
  ],
  "endings": {
   "run": "{name} dragged the great door open and ran. Grey dawn was waiting, empty, wet, ordinary. Behind, a hundred locks clicked shut at once. {name} stood on the steps clutching the brass key, and it was warm, and it would not open any door in {place}, no matter how many times {name} tried.",
   "stay": "{name} sat in the shut dark and let the Keeper work. The tapping faded. At dawn every door in {place} swung open on its own, all together. The Keeper was gone. But on the inside of {name}'s own bedroom door, a fresh brass lock gleamed, and the key was already turned.",
   "answer": "\"The night is over,\" {name} said. The Keeper stared, then laid its key ring down and bowed. The great door opened onto sunrise, and the thing outside was only wind. The Keeper walked into the light and dissolved. At {name}'s hip, the key ring now hung, heavy and warm."
  }
 },
 {
  "level": "scary",
  "title": "Something Is Hiding at {place}",
  "tagline": "It is not hiding from you.",
  "chapters": [
   {
    "title": "A Held Breath",
    "entity": "Unseen breather",
    "p": [
     "{name} was the last person awake at {place}, sitting on the floor of the common room near {spot} with a blanket around the shoulders, waiting for the generator to settle. The room was quiet, but not empty. It had the odd fullness of a space where someone is trying not to be heard.",
     "At {time}, {name} heard it: a slow, careful breath drawn in and held. It came from the large wardrobe against the wall. It held for a very long time, far longer than any person could, and then released in a thin shuddering whisper of air.",
     "{name} did not go to the wardrobe. {name} looked at it, its dark double doors and the narrow gap between them, and smelled damp wool, the smell of a coat that has been out in the rain and then pushed into a cupboard to dry in the dark."
    ]
   },
   {
    "title": "The Crack in the Door",
    "entity": "Something in the cupboard",
    "p": [
     "The gap in the wardrobe doors was a finger wide. {name} stared at it from across the room and felt, with total certainty, that somebody on the other side was staring back. The air had changed. It was the weight of an eye pressed to a crack.",
     "Then the breathing began again, faster, shallow, afraid. It was not the breathing of something that wanted to scare. It was the breath of something that was terrified of being found, and the sound made {name}'s own heart quicken in sympathy.",
     "{name} backed against the opposite wall, and the wardrobe doors trembled in their frame. A fine trickle of water ran from the crack and spread across the floorboards of {place}, pooling slowly around {name}'s shoes, cold as a river on a winter night."
    ]
   },
   {
    "title": "Under the Bed, Behind the Curtain",
    "entity": "The Hider",
    "p": [
     "The breathing moved. {name} heard it go from the wardrobe to the space under the sofa, a quick wet scuffle, then to the curtains, which swelled and fell as though someone pressed against them. It was darting from hiding place to hiding place, always one step ahead of the eye.",
     "Each time, the sound of breath was louder and more desperate. A smear of damp grey wool brushed {name}'s ankle from beneath the table and was gone. In the corner by {spot}, a coat sleeve slid back into shadow, empty, dripping, and quietly gathered in.",
     "{name} realised that the room was being searched, though not by {name}. The Hider kept glancing toward the door. It was waiting for someone to come through it, and every time a floorboard creaked in the corridor, the breathing stopped dead in all the hiding places at once."
    ]
   },
   {
    "title": "The Hidden Man",
    "entity": "The Hider",
    "p": [
     "A shape stepped out from the curtain, and for the first time {name} saw the Hider: a thin man in a heavy wet coat, hunched, face grey with fear. His eyes did not settle on {name}. They flickered at the door, at the windows, at every dark place in {place}.",
     "{name} caught the sense of what had happened, as clear as a memory handed over. Long ago, during a night of searches and frightened rooms, the Hider had run into this building and tucked himself into the wardrobe. He had waited, silent, for the footsteps to pass. They never had.",
     "He was still waiting. Decades on, he had never come out, because he had never heard the all-clear. Every night he hid again, from a seeker who had given up and gone home, and the cupboard had kept him as the sea keeps a sunk lantern, holding the light and the fear."
    ]
   },
   {
    "title": "The Seeker's Step",
    "entity": "The Seeker",
    "p": [
     "A footstep sounded in the corridor outside, slow and deliberate. The Hider froze in the middle of the room, sodden and shaking, and put a finger to his lips. The footstep came again, heavy, and with it the metallic scrape of something dragged along a wall.",
     "{name} had assumed the Hider was the ghost. Now, with a chill that went to the bone, {name} understood that the Hider was only the one who had been found out of order. The thing in the corridor was the other half of the game, still looking, still counting, still hungry.",
     "The door of the common room opened a hand's breadth, without a sound. A pale slow shape moved in the gap, and a low voice began to count under its breath. The Hider dissolved into the wall with a sob. {name} was suddenly the only warm thing left in the room."
    ]
   },
   {
    "title": "Found You",
    "entity": "The Seeker",
    "p": [
     "The counting stopped. The Seeker stood in the doorway of {place}'s common room, tall and slow, its head tilted at the angle of something listening with great care. The wardrobe doors creaked open on their own, revealing an empty cupboard and a pool of black water.",
     "{name} had no cupboard, no curtain, nowhere left. The Seeker's attention swept across the room and snagged, as a sleeve snags on a nail, on the one thing that was out in the open. The cold, curious face turned toward {name} and began to smile.",
     "{name} could bolt for the corridor and take the chase through the dark. {name} could press into the shadows beside the wardrobe and hold their breath like the Hider. Or {name} could speak up, steady and clear, and answer the Seeker's unfinished game."
    ]
   }
  ],
  "endings": {
   "run": "{name} burst out through the door and ran through {place} with the counting thumping behind in the dark, closer with each corridor. At dawn {name} reached the gate, gasping, and turned. In every upstairs window a pale face watched, and every one of them was counting down.",
   "stay": "{name} pressed into the dark and held a breath. Time stretched. The Seeker stood close enough to touch, then moved on, step by step, to the wardrobe. At dawn {name} sat in the empty common room, damp wool scent clinging to the blanket, and the cupboard doors were gently, patiently shut.",
   "answer": "\"Found you,\" {name} said to the empty wardrobe, and the Seeker stopped. A long sigh ran through the room. The Seeker faded, and the Hider's coat slumped to the floor, dry at last. Then, from beyond the corridor, a new voice began to count softly: ninety-eight, ninety-nine. And {name} was It."
  }
 },
 {
  "level": "scary",
  "title": "Footsteps a Half-Step Behind {name}",
  "tagline": "Someone is walking exactly where you walked.",
  "chapters": [
   {
    "title": "The Echo That Was Late",
    "entity": "Late footsteps",
    "p": [
     "{name} crossed the empty ground floor of {place} at {time}, carrying a mug of tea, steps soft on the old tile. The hall was long and bare. It had an echo, and {name} had long ago stopped noticing it. Tonight, though, the echo was not quite right.",
     "Each step {name} took was answered a heartbeat later by another, slightly out of rhythm, a half-step behind. {name} stopped. The echo took one more step and stopped too, a little later than it should have, as if it had been watching and had to catch up.",
     "A smell came with the echo: burnt sugar, the sweet blackened smell of caramel left too long on a stove. It drifted from behind {name}, from the long dark stretch near {spot}, and it made the back of {name}'s neck prickle with the sense of being closely followed."
    ]
   },
   {
    "title": "Matching Strides",
    "entity": "The Follower",
    "p": [
     "{name} walked faster. The echo did too, always a half-step late. {name} slowed, and the footsteps slowed to match. Whoever or whatever followed was learning the rhythm of {name}'s walk, copying the length of the stride, the very scuff of the left shoe.",
     "At the end of the hall {name} spun round. The corridor was empty, lit in dull yellow patches, and silent. But the tea in the mug trembled in ripples, as if someone had just stamped on the tile in perfect time, right at {name}'s heels, and stopped.",
     "{name} said hello, quietly and foolishly. Somewhere behind, a voice said it back. It was not an echo. It was {name}'s own voice, a little hoarse, a little tired, saying hello in exactly the same shaky tone, from a point in the dark that was far too near."
    ]
   },
   {
    "title": "The Other Set of Steps",
    "entity": "The Walker Behind",
    "p": [
     "{name} ran for the stairs of {place}, and the other steps ran too. At the foot of the stairs {name} stopped, and the footfalls stopped a breath after, close enough that {name} could hear shoes squeak, the same pattern of squeak that {name}'s own shoes made.",
     "On the stairs, {name} climbed one at a time. Behind, the other walker climbed one at a time, the footsteps landing on each tread a half-beat later, so that the stairwell seemed to hold two {name}s, one in front of the other, one real and one practised.",
     "At the landing, {name} caught a reflection in a dark window. A figure stood two steps down, shoulders slumped, holding a mug. Its face was turned aside, but the clothes were {name}'s own, the same jacket, the same drooping hood, and the posture was achingly familiar."
    ]
   },
   {
    "title": "The One Who Came Back",
    "entity": "{name}, Later Tonight",
    "p": [
     "The figure lifted its head. It was {name}. Not a reflection but another {name}, pale and sunk-eyed and exhausted, with the look of someone who had walked these halls for much, much too long. The mug in its hands was empty, and the burnt sugar smell came off its sleeves.",
     "{name} understood in a rush of cold. This was the {name} of the end of the night, the one who had failed to leave. Over and over it had walked back along the path, a half-step behind, trying to arrive early enough to warn the {name} who was still free.",
     "The figure's lips moved, and the echo finally caught up with the words. \"Don't go to the end of the hall,\" it said, in {name}'s own voice. \"Don't finish the walk. It waits there. It takes the next step for you, and you never get to take another.\""
    ]
   },
   {
    "title": "The End of the Hall",
    "entity": "The Hall's Hunger",
    "p": [
     "The lights of {place} dimmed together, and the figure of {name}'s own ghost began to fade like breath on glass. It pointed with a trembling finger down the stairs, toward the long dark hall, and {name} heard, from far away, a single heavy footstep that was not either of theirs.",
     "A third set of footsteps joined the pattern. They were slow, lumbering, and loud, and they walked in the gaps between {name}'s own, filling the missing half-step like a hand filling a glove. {name} felt the weight of something pressing into the space just behind the ankles.",
     "It was learning to be {name}. It had borrowed the walk, borrowed the voice, borrowed the shape of the shadow, and the burnt sugar smell was thick as syrup. Only the face was missing. Only one small thing remained that it needed, and it was coming up the stairs to take it."
    ]
   },
   {
    "title": "Whose Turn to Walk",
    "entity": "The Borrowed Walker",
    "p": [
     "{name} stood alone at the top of the stairs. The ghost of the night's end had gone, and the stairwell held only the sweet burnt smell and a steady upward tread, in rhythm with the heart, in rhythm with the breath, and in rhythm with {name} no longer.",
     "The thing came up out of the dark at the foot of the flight. It was {name}'s height and {name}'s posture, but the face was smooth and blank as a polished stone. It paused one stair below, so close the toes of its shoes touched {name}'s, and tilted its head.",
     "{name} could run and let the steps echo for as long as they lasted. {name} could stand still and refuse to give the walker a rhythm to copy. Or {name} could say aloud, \"I am here,\" and hear whose voice answered in the empty stairwell of {place}."
    ]
   }
  ],
  "endings": {
   "run": "{name} ran, and the steps followed, always a half-beat behind, never gaining, never falling away. Dawn found {name} on the road outside {place}, still running, still hearing the echo. Years later, when {name} walked in silence, the second set of footsteps was still there, and was beginning, very slowly, to get ahead.",
   "stay": "{name} stood stone-still, giving the walker nothing to copy. The blank face hovered, puzzled, then dissolved into burnt sugar and smoke. At dawn the stairs of {place} were silent. Only when {name} finally stepped down did a single footfall come back, one half-second early, and not from {name}.",
   "answer": "\"I'm here,\" {name} said, and the blank face took the words and the voice and wore them. The walker and the walked stepped into each other, and for a heartbeat there was one set of footsteps again. At dawn, {name} walked out of {place}, and every step landed exactly on time. Perfectly. Too perfectly."
  }
 },
 {
  "level": "scary",
  "title": "The Shadow Show at {place}",
  "tagline": "Your shadow has joined the performance.",
  "chapters": [
   {
    "title": "Candle Wax and a Cold Draught",
    "entity": "Wavering shadow",
    "p": [
     "The power at {place} had failed, and {name} was reading by a single candle stuck to a saucer. The flame leaned and righted itself in a draught from nowhere, and its light flung big soft shadows up the far wall, shapes that swayed slowly like weed under water.",
     "{name} noticed the smell first: candle wax, heavy and honeyed, as though a hundred candles burned somewhere out of sight. Then {name} noticed something else. The shadow cast by the chair stood out too sharply, with edges, as if cut from black paper.",
     "At {time}, {name} watched it twitch. The chair's shadow tilted away from the chair and slid, quite slowly, toward the corner near {spot}, leaving a clean strip of bare, lit wall behind it. Somewhere in the dark, paper rustled, a dry light sound like turning pages."
    ]
   },
   {
    "title": "Paper Rustle",
    "entity": "Shadows with a mind",
    "p": [
     "More shadows began to move. The candlestick's shadow bowed. The coat on the door sprouted arms and waved them. {name} stood with the saucer trembling in one hand and watched the far wall fill with small black figures, each one jointed, flat, and jerking on invisible strings.",
     "There were tiny trees and little black houses and a narrow stage frame of shadow drawn round the whole scene. In it a tall thin figure with a pointed hat stepped forward and bowed to the room. It was turned toward {name}, and it seemed to be waiting for applause.",
     "Nothing else in {place} made a sound. The rustle of paper came from behind the wall, as though a performer worked just out of sight, and the candle flame bent toward the stage, drawn in like a moth. {name} felt, absurdly, that it would be rude to leave."
    ]
   },
   {
    "title": "The Puppet Shaped Like You",
    "entity": "The Shadow Showman",
    "p": [
     "The show went on. A black cut-out dog chased a black cut-out cat, and a tiny coffin-shaped carriage rolled along the plaster. Each scene ended with a bow, and each bow made the candle gutter, and the dark pressed in a little closer around {name}.",
     "Then a new figure walked on stage. It was the right height, with the same slump, the same hood, the same tired tilt of the head. The puppet turned and waved at {name} with a hand that had been trimmed from black card, and {name} felt a cold tug in their own arm.",
     "{name} looked down at the floor. The candle threw a shadow there, long and sharp, and the shadow was missing. Where it should have lain from {name}'s shoes, the boards were bare, glowing faintly in the candlelight. The shadow was on the wall. It was taking its bow."
    ]
   },
   {
    "title": "The Last Performer",
    "entity": "The Showman",
    "p": [
     "{name} found the story in the shadows themselves, a play that repeated in jerky silhouette. A travelling shadow-player had once given shows at {place}, putting up paper puppets on cold nights. When the audience stopped coming, the showman began to borrow shadows to fill the stage.",
     "Each shadow taken came with a small moment of life, a gesture, a laugh, a way of walking, and the showman stitched them into new puppets until the stage was full of stolen performers. The audience had been replaced by whoever stayed late enough to be taken.",
     "At the corner of the wall stood the Showman, a long thin shape with a hat and a bent back, holding the strings in both hands. There was no body in the room to cast it. It was only shadow, and the shadow was looking, with great attention, at {name}."
    ]
   },
   {
    "title": "Strings",
    "entity": "The Shadow Showman",
    "p": [
     "{name} lifted an arm, and the puppet on the wall lifted its arm a fraction late, then a fraction early, then not at all. The strings were drawing taut. {name}'s own shoulder began to ache as if someone far away were pulling it in a direction it did not want to go.",
     "The paper rustle rose to a patter. Every black figure on the wall turned toward {name} at once, small heads cocked, and began to clap their flat hands in silence. The room of {place} filled with a hush so thick it felt like a held and watching crowd.",
     "The Showman raised both hands, and the puppet of {name} stepped toward the edge of the stage, closer to the candle, closer to the light. Its shadowy legs bent, preparing to leap down into the room, and {name} understood that the show needed a finale."
    ]
   },
   {
    "title": "Bow or Break",
    "entity": "The Showman and the Audience",
    "p": [
     "The candle burned down to a stub, and the wall of {place} swelled with shadow. The stage lit up. The puppet {name} stood at the centre, one flat hand raised, and the real {name} could feel a loose, floating chill running along their spine, where the strings were being tightened.",
     "The Showman bowed low, offering one string toward {name}, a thin line of black that glimmered like a spider's thread. It was an invitation and a demand. The audience of shadows waited, silent, as eager as a held breath, for whatever {name} would do next.",
     "{name} could run for the door and leave a shadow behind. {name} could stand dead still and let the performance wind down on its own. Or {name} could lift both hands and bow, and answer the oldest silent request in the world: applause."
    ]
   }
  ],
  "endings": {
   "run": "{name} ran, the candle snuffing behind. Out in the pale dawn, the pavement of {place} stretched empty at {name}'s feet. There was no shadow. Not at noon, not beneath streetlamps, not ever again. But sometimes, on a distant wall, a small black figure walked on stage, waved once, and bowed.",
   "stay": "{name} stood frozen while the puppet danced its finale and the audience clapped without sound. When dawn rose over {place} the wall was blank and clean. {name}'s shadow lay on the boards again, flat and obedient. But it moved, ever so slightly, a heartbeat before {name} did.",
   "answer": "{name} bowed deeply and clapped, loud in the shadowy hush. The Showman straightened with something like joy, and the strings fell slack. The stolen shadows slid home across the walls to their owners. At dawn, {place} was empty and quiet, and the last thing on the wall was one small figure, still clapping."
  }
 },
 {
  "level": "scary",
  "title": "Hold Still at {place}",
  "tagline": "Don't move. The picture isn't finished.",
  "chapters": [
   {
    "title": "The Smell of Vinegar",
    "entity": "Sharp chemical smell",
    "p": [
     "{name} stayed late at {place} to finish a project in the big upstairs room, long and high-ceilinged, empty except for a few dust-sheeted tables. The room had an odd smell that evening, sour and sharp, like vinegar mixed with something metallic and cold.",
     "At {time}, the lights flickered and settled to a weak yellow. {name} looked up from the work and felt a prickle of attention. A heavy shape stood at the far end of the room, near {spot}, draped in a dark cloth, on three thin wooden legs.",
     "It looked like an old camera on a tripod, a bellows-box of brass and dark wood, its glass eye aimed straight across the room. {name} had not noticed it come in. It had not been there before. {name} was fairly sure that it had not been there a moment ago."
    ]
   },
   {
    "title": "It Only Moves When You Blink",
    "entity": "The Watcher in the lens",
    "p": [
     "{name} did not look away. The camera sat quiet and patient on its tripod, lens glinting. After a long minute, {name} blinked, and when the eyes opened the camera was nearer, a good four paces closer, with the dark cloth now draped over it like a hood.",
     "{name} stood slowly. The camera stood too, though it had no legs to stand on. Every time {name} blinked, the distance closed, and each time it stopped dead in a position that was subtly, precisely framed, as if composing a shot of {name} from the best angle.",
     "From inside the box came a creak, the soft stretch of old leather bellows being drawn out. A faint hiss of chemicals followed. The room of {place} grew very still, and the air near the lens held a faint shimmer, like heat coming off a road."
    ]
   },
   {
    "title": "A Voice Under the Cloth",
    "entity": "The Photographer",
    "p": [
     "A voice spoke from under the black cloth, thin and polite, with a gentle, practised patter. \"Quite still, now,\" it said. \"Quite still. A moment only. Do not breathe, if you can help it. The light is poor, and the exposure is long.\"",
     "{name}'s body locked rigid. It was not fear alone. Every muscle held itself in place, as though the voice had the force of a command that had been obeyed by thousands of customers who sat motionless for the sake of a portrait, long ago, in rooms like this.",
     "The cloth lifted, and {name} saw a pair of pale hands working the lens cap. There was no head. There was only the brass eye of the camera, swinging smoothly to the level of {name}'s face, and a clinging smell of vinegar that filled the whole room of {place}."
    ]
   },
   {
    "title": "The Plates on the Wall",
    "entity": "The Portraitist",
    "p": [
     "Along the wall behind the camera hung a row of framed glass plates, each one a portrait. {name} saw them in the gleam of the lens, grey and shining. A woman in a high collar. A boy with a dog. A man holding a hat. All sat perfectly rigid, all with wide-open eyes.",
     "None of the people on the plates blinked, but their eyes tracked, ever so slightly, to follow {name}. In every picture the same pale blur hung at the edge of the frame, a long streak where something had moved during the exposure and spoiled the likeness.",
     "{name} realised the horror of it. The plates were not pictures of people who had once sat still. They were the people. The Photographer's exposure had never ended, and the last empty frame at the end of the row was the right size for someone about {name}'s height."
    ]
   },
   {
    "title": "The Plate With Your Name",
    "entity": "The Long Exposure",
    "p": [
     "In the final frame, the glass was not blank. A faint shape was developing in it, slowly, like breath on a mirror. {name} saw a long room, a dust-sheeted table, a tired figure frozen in place near {spot} with wide eyes, standing exactly as {name} stood now.",
     "The exposure was already running. It had begun the moment {name} entered the room, and every second {name} held still, the image grew sharper. Each breath blurred it a little. Each blink made the shape on the plate tremble, and the camera hissed with annoyance.",
     "{name} felt the odd, heavy calm of a person about to be fixed forever. The lens was fogged with cold. The Photographer's patient voice murmured on, counting, and the shutter, a small brass disc at the heart of the lens, began to turn."
    ]
   },
   {
    "title": "The Shutter",
    "entity": "The Photographer",
    "p": [
     "The shutter began to open. A pale, silent light seeped from the lens and fell across the floor of {place}, and where it touched the boards the grain turned grey and flat, like an old photograph of itself. The edges of the room blurred, and the air became thick and syrupy.",
     "\"Another moment,\" said the voice, so softly. \"Another moment, and then you may rest. All of them rest. It is such a very still sleep.\" The hands lifted from the lens cap and hovered, one on each side of the camera, ready to close the exposure.",
     "{name} could run and wreck the image in a smear of motion, whatever followed. {name} could hold still and let the exposure finish quietly on its own. Or {name} could speak, break the spell of silence, and ask the Photographer to say the one word it was waiting for."
    ]
   }
  ],
  "endings": {
   "run": "{name} bolted, and the shutter slammed in a blaze of white. The camera screamed, a long chemical hiss. Outside, dawn washed the road clean. In the upstairs room of {place}, a new glass plate hung on the wall: a blur of motion, one wild streaked figure, every hand and foot caught mid-run, and the face was smiling.",
   "stay": "{name} held perfectly still until the long hours ran out. At first light the camera folded away into the dark and the plates went dull. {name} walked out of {place} at dawn, but all day felt oddly flat, as if painted on glass, and in every mirror {name} appeared a moment late.",
   "answer": "\"Ready,\" {name} said. The Photographer paused, then crouched behind the lens with a pleased chuckle. The shutter closed gently. Light flooded the room and the plates cracked, one by one, freeing their sitters in whispers of dust. At dawn, in the last frame, a portrait of {name} smiled, eyes closed, waiting for the next visitor."
  }
 },
 {
  "level": "scary",
  "title": "A Telegram for {name} at {place}",
  "tagline": "The corridor keeps growing. The message waits.",
  "chapters": [
   {
    "title": "The Cold Cup of Tea",
    "entity": "Shuffling steps",
    "p": [
     "{name} had been left to lock up {place} after a late meeting, and finished with the keys at {time}. The corridor to the exit was usually thirty paces. Tonight, with the lights dim and a cup of tea going cold in one hand, it seemed to be longer.",
     "The smell came first: cold tea, stewed and bitter, drifting from nowhere. Then the sound of slippers, flat and weary, shuffling over the boards behind. {name} turned. The corridor was empty, but far down it, near {spot}, a door had swung quietly open.",
     "{name} walked on. After a while the exit seemed no nearer. {name} counted doors. Eleven, twelve, thirteen, and a window on the left that had not been there before, showing a night sky the wrong colour. The slippers kept shuffling, never closer, never quite going away."
    ]
   },
   {
    "title": "The Corridor Stretches",
    "entity": "A corridor that grows",
    "p": [
     "{name} broke into a jog, and the corridor lengthened to match. The doors slid by, identical, brass numbers climbing. Fifty-one. Fifty-two. {place} had never held so many rooms. The lights ahead went out one by one as {name} approached, and flicked on again behind.",
     "Behind, the shuffling quickened. It was still a long way off, but it was walking faster, a tired person forcing their legs to hurry. The cold tea smell thickened until it tasted of tin, and the far end of the corridor shimmered like a road in summer heat.",
     "{name} stopped and the corridor stopped too. The shuffling kept coming. Between {name} and the exit, the floor stretched out like a held note, mile after mile of dull boards. There was nowhere to go but forward, and no sign that forward would ever reach anything."
    ]
   },
   {
    "title": "Slippers on the Boards",
    "entity": "The Night Messenger",
    "p": [
     "The thing behind {name} came into the light at last. It was a thin figure in a dressing gown and worn slippers, an envelope clutched against its chest like a shield. Its face was blurred with fatigue. It looked as though it had been walking all night, every night, for years.",
     "It did not threaten. It lifted the envelope with both hands and held it out, trembling, the paper yellowed and soft. On the front, in neat faded script, was a name and an address, and the name was {name}'s own, and the address was {place}.",
     "{name} did not touch it. The Messenger waited, swaying slightly, and a soft pleading hiss came from its throat. The corridor around them seemed to bend and lean, as though the whole building leaned with it, begging {name} to take the envelope and release them."
    ]
   },
   {
    "title": "The Undelivered Message",
    "entity": "The Night Messenger",
    "p": [
     "The envelope was stamped with a date from long before {name} was born, and the word urgent, and a red mark that said: undeliverable. {name} read the margin note, written in the Messenger's own hand. Recipient not found. Try again tomorrow. Try again tomorrow. Try again tomorrow.",
     "{name} grasped it at once. A messenger had once carried this telegram to {place} on a stormy night, found the doors locked and the recipient gone, and never been able to finish the round. Each night since, the corridor had stretched, and the delivery had failed.",
     "The Messenger could not rest while a single message sat undelivered, and it could not give up the errand. It had wandered the halls, trying every door, until the passage itself grew long with the weight of its duty. The recipient had to be here. Somebody had to sign."
    ]
   },
   {
    "title": "What the Paper Says",
    "entity": "The Telegram",
    "p": [
     "The Messenger pressed the envelope into {name}'s hand, and the paper was freezing. A stiff blue form slid out. It had only a few lines, printed in capital letters, and as {name} read, the shuffling stopped. The corridor of {place} fell completely, ringingly silent.",
     "\"COME HOME STOP THE LIGHT IS ON STOP WE ARE WAITING STOP.\" Under it was a signature that had been scratched out, and a postscript in a different hand. \"DO NOT KEEP US WAITING.\" The final word was smudged, as if by a tear, or a thumb.",
     "{name} saw that the ink was wet. The message was not old at all. It was being written even now, by someone at the far end of the passage, in a lit room beyond the final door near {spot}, who had never stopped waiting and had never stopped hoping {name} would arrive."
    ]
   },
   {
    "title": "Sign Here",
    "entity": "The Night Messenger and the Waiting Light",
    "p": [
     "At the end of the corridor, a door stood ajar, and a yellow light shone through the gap. A shadow moved across it, slow and expectant. The Messenger held out a stub of pencil and a receipt book, its fingers shaking, and pointed to the blank line marked: signed for.",
     "The corridor of {place} had shrunk back to a normal length. Ahead lay the light and whatever waited in it. Behind lay the exit, the cold street and the dull ordinary world. The Messenger swayed, so tired, and stood between them with the pencil outstretched.",
     "{name} could run for the exit and leave the telegram behind. {name} could stand still and refuse to accept it, whatever the Messenger did. Or {name} could take the pencil, sign for the message, and answer the call at the end of the corridor."
    ]
   }
  ],
  "endings": {
   "run": "{name} sprinted the other way, and the corridor lengthened again, mile after mile, as the slippers shuffled in pursuit. At dawn {name} burst out at last into a street that was not the one outside {place}. The telegram was in {name}'s pocket. It had been there all along, and it was addressed to tomorrow.",
   "stay": "{name} did not move or sign. The Messenger waited, bent and tired, and slowly sank to the floor as the grey light rose. At dawn the corridor was thirty paces long again. The envelope lay on the boards unopened, and every night after, {name} found it a little closer to the bedroom door.",
   "answer": "{name} signed. The Messenger exhaled, bowed, and dissolved like steam off tea. The light at the end of the corridor flared and went out, and the door swung shut. At dawn {name} found the exit easily. But a window of {place} that had always been dark now glowed, and someone at it was waving."
  }
 },
 {
  "level": "scary",
  "title": "Let It In at {place}",
  "tagline": "The handle turns. Slowly. Every few minutes.",
  "chapters": [
   {
    "title": "Rain on the Glass",
    "entity": "Dripping presence",
    "p": [
     "Rain had been falling on {place} for hours when {name} settled in for the night, alone in the old gatehouse room near {spot}. The wind hummed in the chimney, the lamp made a small yellow island, and the one door to the outside was locked with a heavy bolt.",
     "At {time}, {name} heard a sound beyond the glass: a slow drip, drip, drip from the porch roof onto the step. The steady beat was soothing at first, but it did not fade with the rain. It continued, even, regular, patient, as though something stood out there and dripped.",
     "The smell of wet earth seeped under the door, the rich cold smell of a field after rain. {name} looked at the door and saw the brass handle shift a quarter turn, very slowly, and ease back. Somebody was trying it, politely, to see whether anyone was in."
    ]
   },
   {
    "title": "A Polite Hand on the Handle",
    "entity": "The one outside",
    "p": [
     "The handle turned again, a little further this time, and settled. {name} did not answer. The bolt held. After a pause, three soft knocks fell on the wood, spaced and gentle, the way a guest knocks when sure of a welcome, and sure of waiting as long as it takes.",
     "{name} stood and went to the window. The rain was heavy and the porch lamp dead. Through the streaming glass, {name} could make out only the step, and on the step a dark patch of water that spread and spread, though the rain could not account for it.",
     "No face looked in at the window. That was somehow worse. Something stood just out of sight on the other side of the wall, and every minute the handle turned, and every minute the dripping grew a little louder. It was getting wetter out there, and more patient."
    ]
   },
   {
    "title": "Wet Footprints",
    "entity": "The Caller",
    "p": [
     "{name} checked the lock for the fifth time, and the handle turned, and {name} heard the voice. It was low and cultured, apologetic, a traveller's murmur through the keyhole, hoarse with cold. \"Forgive me,\" it said. \"I seem to have been left out. Might I come in?\"",
     "{name} said nothing. The voice sighed. Then, one by one, wet footprints appeared on the inside of the floorboards, starting at the base of the door and moving toward the fire, dark and shining, as though someone had walked in through the wood and stopped to warm themselves.",
     "There was no one there. The prints led to the chair beside the cold hearth, and the cushion sank very slightly under an invisible weight. Rainwater beaded on the arms of the chair, and a damp wool coat smell filled {place}. The knock came again from outside: three, polite."
    ]
   },
   {
    "title": "Locked Out",
    "entity": "The Caller in the Wet Coat",
    "p": [
     "{name} found the gatehouse register in a drawer, and the final entry on its last page was in a trembling hand. It described a stormy night and a traveller who had begged shelter at {place} and been told, through the door, to try somewhere else. The traveller had not.",
     "They had stayed on the step all night, the entry said, in the rain, knocking more softly each hour. By morning the knocking had stopped. The porter had opened the door and found nothing there but a puddle, and a coat that was still wet, years later, whenever it rained.",
     "{name} grasped the rule of it. The Caller could not come in unless invited. For years it had been turned away, one night after another, drawn back by the sound of anyone still awake within, hoping each time that somebody might finally open the door and say yes."
    ]
   },
   {
    "title": "More Than One Knock",
    "entity": "The Crowd on the Step",
    "p": [
     "The knocking changed. Where there had been three soft raps, there were suddenly a dozen, uneven, overlapping, soft knuckles and heavy fists and fingernails. They came from all along the walls of {place}, from the windows and the roof and the floor. The Caller was not alone.",
     "{name} listened to the chorus of tapping and heard that it was not hostile. It was weary and desperate. The dripping rose to a roar. Out on the step, through the streaming glass, long shapes moved in the rain, hunched and sagging, queued up behind a single door.",
     "The voice at the keyhole spoke again, and it was fainter. \"They are all very cold,\" it said. \"I only asked for one, and then I will ask for them. I will not insist. But it is a long night, and you are the only one who answered.\" The handle shook."
    ]
   },
   {
    "title": "Open or Bolted",
    "entity": "The Caller and Those Behind",
    "p": [
     "The bolt shivered in its socket. The old gatehouse of {place} seemed to lean against the storm, and all the lamps went dim at once. The wet footprints on the floor glittered. The armchair by the hearth creaked, and the shape in it turned its head toward {name}.",
     "The handle stopped turning. The knocking stopped. Everything in the room was waiting. The rain softened, and the roar of the crowd fell to a low insistent murmur, like the sea heard through a shell. A single drop of water landed on {name}'s hand, from the empty air.",
     "{name} could run for the back window and flee into the storm. {name} could stay silent and hope the polite hand would tire. Or {name} could answer the quiet question that had been asked all night, and say aloud the two words that every threshold wants."
    ]
   }
  ],
  "endings": {
   "run": "{name} threw open the back window and ran out into the rain, toward the road, toward the lights. The knocking followed, soft and patient, from every wall at once. By dawn, {name} stood on the far side of town, completely dry, and the hem of the coat was dripping on the ground.",
   "stay": "{name} sat in silence while the rain thinned and the handle turned a last quarter-turn and rested. At dawn the sky cleared. The porch was dry and bare. But inside, by the cold hearth, the armchair was soaked through, and there was a wet handprint on the arm, pressed deep.",
   "answer": "\"Come in,\" {name} said. The bolt slid back by itself. A great cold breath of rain-scented air passed through the room, and one by one the damp coats shuffled past into {place}, nodding in thanks. At dawn, {name} woke alone and dry in the chair. But the door was open, and the room was full."
  }
 },
 {
  "level": "scary",
  "title": "The Number Is Your Own",
  "tagline": "The caller knows exactly what you'll say.",
  "chapters": [
   {
    "title": "Four Percent",
    "entity": "Unknown caller",
    "p": [
     "{name} was the last one awake at {place}, and had meant to be asleep hours ago. A deadline, a cold cup of tea and a phone at four percent battery had kept them sitting up near {spot}. Everyone else had gone quiet long ago, and the silence felt thick, like a held breath.",
     "At {time}, the phone lit up and buzzed against the desk. {name} reached for it, ready to reject some spam call. Then they read the screen. The caller had no saved name, only a number, and {name} knew every digit of it. It was their own.",
     "The call stopped after eleven rings. {name} laughed, short and dry, and blamed a glitch. But the missed call sat in the log with a duration of zero seconds, and beneath it a tiny line of grey text: incoming, from this phone, to this phone. The room felt a little colder."
    ]
   },
   {
    "title": "Eleven Rings",
    "entity": "The Echo Line",
    "p": [
     "It rang again before {name} could put the phone down. This time {name} answered, mostly out of stubbornness. They pressed it to their ear and heard breathing. Wet, slow and close, as if someone stood just behind their own shoulder and exhaled into the receiver.",
     "\"Don't say anything,\" whispered a voice. {name} froze. It was a voice they knew from recordings and voicemails, the flat, tinny one everybody hates hearing. It was their own voice, but frightened, rushed, and speaking from somewhere very far down a long pipe.",
     "The line went dead. The screen showed the call had lasted nineteen seconds, yet {name} had only heard six. Out near {spot}, something answered with a soft electronic chirp, the sound of a message arriving. Every phone nearby seemed to be waking up."
    ]
   },
   {
    "title": "Voicemail From Later",
    "entity": "A future voice",
    "p": [
     "A voicemail icon appeared. {name} had never set one up. The timestamp read a few minutes after the current time, and the length was exactly sixty seconds. {name}'s thumb hovered over it for a long time, and the building around {place} seemed to lean in and listen.",
     "They pressed play. The first thing was a scream, cut off. Then their own voice, ragged: \"Do not answer the fourth call. It copies what you say. It uses my voice to make them open the door. Please, please do not say yes.\" Then static, and a slow tapping.",
     "The tapping was real. It came from {spot}, soft and even, like a fingernail on glass. {name} noticed the phone was warm, almost hot, and that the clock on its screen had started to run slightly slower than the clock on the wall. Time was leaking."
    ]
   },
   {
    "title": "The Operator Who Stayed",
    "entity": "The Night Operator",
    "p": [
     "A third call came, and it was not {name}'s number. The screen showed only a dead exchange code, one {name} later found in an old directory: a switchboard that had shut decades ago. The ringtone sounded different, a bell, thin and brassy.",
     "{name} answered. A calm old voice said, \"Night exchange. Whom shall I connect?\" It was an operator who had worked the lines near {place} until the last cable was cut. Her shift had never ended. She kept connecting calls because stopping felt like dying twice.",
     "\"Lonely people call themselves,\" the operator said gently. \"Someone always does, on a night like this. I thread them through to who they will become. I only want the line kept open.\" Behind her, {name} heard a hundred small voices, all whispering the same sentence."
    ]
   },
   {
    "title": "A Hundred Copies",
    "entity": "The Echo Line",
    "p": [
     "The hundred whispers were all {name}, each one a different pitch, each pleading. They were the echoes the operator had collected, every version of {name} who had ever answered the fourth call. They were stuck in the wires, repeating warnings nobody could hear until it was too late.",
     "\"They are patient,\" said the operator, and now her voice slipped, a little, into {name}'s. \"One more voice makes the line stronger. Say yes, and I will connect you home. Say nothing, and the caller reaches you anyway.\" The phone grew heavy, as if full of water.",
     "Around {spot}, the lights flickered once in a slow rhythm, matching the ringing. The ringing was getting closer. It no longer came from the phone in {name}'s hand. It came from the walls, the floor, from the air itself, and from somewhere just behind {name}'s own ear."
    ]
   },
   {
    "title": "Fourth Ring",
    "entity": "The Caller",
    "p": [
     "The phone rang a fourth time. The screen glowed with {name}'s own name, followed by a photograph that was almost, but not quite, {name}. The smile was too wide and the eyes were a fraction too still. The ringtone filled the room and would not stop.",
     "In the doorway near {spot}, a shape was forming from static: tall, thin, trailing wire like long hair, with a mouth shaped like a speaker grille. It lifted one hand to its ear, as if holding an invisible phone. And on {name}'s phone, the answer button pulsed green.",
     "Dawn was still hours away. {name} could run and leave the phone behind, or hold perfectly still and let it ring itself out, or press the green button and speak to whatever wore their face. The voices in the wires held their breath. Every one of them waited to hear what {name} would do."
    ]
   }
  ],
  "endings": {
   "run": "{name} threw the phone against the wall and fled into the grey morning outside {place}. It rang in the dark behind them until sunrise, then went silent. Hours later {name} found a new voicemail on a fresh phone, from their own number, sixty seconds long. It was only breathing, and one happy whisper: \"Thanks for the door.\"",
   "stay": "{name} stayed motionless while the phone rang itself hoarse. The shape studied them, patient as a dial tone, then dissolved when the first birds sang. The phone died, the screen black. But every call {name} made afterward began with a faint click, and a tiny voice on the line breathing along.",
   "answer": "{name} pressed the green button and said nothing. The caller said everything, in {name}'s own voice, a calm sentence that ended the call. At dawn, {name} walked out of {place} smiling and perfectly polite. Their friends say the voice is exactly the same. Only the pauses between words are a little too long."
  }
 },
 {
  "level": "scary",
  "title": "Between Stations at {place}",
  "tagline": "A pirate broadcaster is reading your name.",
  "chapters": [
   {
    "title": "Dust on the Dial",
    "entity": "Radio static",
    "p": [
     "Sleep would not come at {place}, so {name} went hunting through a cupboard near {spot} and found an old valve radio under a dust sheet. It had no brand badge left, only a cracked dial and a cloth speaker. {name} plugged it in just to hear another human voice.",
     "It warmed slowly, with a smell of hot dust and old varnish. The dial glowed amber. {name} turned the knob across ghostly stations, pop songs half-heard and foreign announcers, until all of them thinned into a long, hissing rush of static between channels.",
     "{name} meant to switch it off. Then, inside the hiss, something moved like a fish under ice. A rhythm. A cough. A man cleared his throat on a station that did not exist, in a studio that sounded far too near. {name}'s hand stopped on the knob."
    ]
   },
   {
    "title": "The Late Programme",
    "entity": "A voice in static",
    "p": [
     "\"Good evening, listeners,\" said the voice, warm and unhurried, in the polished tone of old broadcasters. \"This is the late programme, coming to you from nowhere in particular. It is {time} and the air is very still. Dedications now, for those still awake.\"",
     "{name} laughed uneasily and almost unplugged it. But the voice continued, reading names off a list, one by one. Names of people who sounded long gone. Between each, a tiny pause, and a sound like a page being turned very close to the microphone.",
     "The radio had no power switch that worked. {name} pulled the plug from the wall, and the dial stayed glowing. The voice carried on, soft as breath. \"And a very special welcome,\" it said, \"to the new listener at {place}. Do tell me you are comfortable.\""
    ]
   },
   {
    "title": "The Listener at {place}",
    "entity": "The Broadcaster",
    "p": [
     "The voice knew things. It said {name}'s tea had gone cold. It said {name} was sitting near {spot}, shoulders tight, knees drawn up. A radio cannot see anything, yet it described the exact colour of {name}'s sleeve, and then the small tremor in their hand.",
     "{name} grabbed the radio to hurl it away, and the casing was warm like skin. Inside, the amber glow pulsed like a heartbeat. \"Please do not,\" said the broadcaster, almost kindly. \"I have waited such a long time for a listener who might actually reply.\"",
     "The static shifted. Beneath the voice, a faint pounding began, steady and hollow, like knuckles on the inside of a wooden box. The radio shook gently on the floor. The smell of hot dust thickened until {name} could taste it, dry and grey on the tongue."
    ]
   },
   {
    "title": "Signal Lost",
    "entity": "The Pirate Station",
    "p": [
     "Piece by piece the story came. The broadcaster had run an unlicensed station from a hidden room near {place}, reading dedications to lonely listeners through long winters. One stormy night the transmitter overheated. The room sealed itself with him inside, and the microphone stayed live.",
     "Nobody found him. Nobody searched, because a pirate station is not supposed to exist. For all these years he had kept broadcasting into dead air, hoping that somebody would write in, call in, or simply whisper back and prove that the signal was still reaching anyone.",
     "\"Every listener I ever had has stopped tuning in,\" he said softly. \"Some died. Some just forgot. But you tuned in, and now you cannot unhear me.\" The static behind him changed, becoming a crowd of faint voices, a whole audience, all muttering {name}'s name."
    ]
   },
   {
    "title": "The Dedication",
    "entity": "The Audience in Static",
    "p": [
     "The audience was not listening to him. They were what remained of his old listeners, pulled into the signal and held there, forever tuned in. Their whispers rose until the cloth speaker bulged. Each of them begged, in tiny fading voices, to be switched off at last.",
     "\"A dedication,\" the broadcaster said, \"for {name}.\" Then music began, a thin, scratchy dance tune, from an era long gone. The floor around {spot} trembled to the beat. The radio inched across the boards on its own, dragging its dead cord behind like a tail.",
     "{name} saw it clearly then. The dial no longer showed numbers. It showed one word in faded gold, spelling out the name of {place}. Somewhere behind the wall, a microphone clicked on, and the hollow knocking inside the box turned into the slow, deliberate sound of footsteps coming nearer."
    ]
   },
   {
    "title": "On Air",
    "entity": "The Voice Behind the Wall",
    "p": [
     "The footsteps stopped on the other side of the wall. The music dropped away. In the sudden silence {name} could hear the broadcaster breathing both from the radio and, faintly, from a few feet away, behind the plaster, as if only a thin skin of wall separated them.",
     "\"We are nearly out of time,\" he murmured. \"Dawn kills the signal. Before then I need someone to say goodnight to the listeners and mean it. It has to be a living voice. Or else, I suppose, someone to stay and keep me company in the quiet.\"",
     "The amber dial brightened until it lit the whole room near {spot} like a tiny sunrise. The microphone clicked again, waiting. {name} could run before the signal took hold, stay silent until dawn made the static fall away, or lean in and speak the sign-off the dead were waiting to hear."
    ]
   }
  ],
  "endings": {
   "run": "{name} ran, leaving the radio crooning in the dark. The music chased them down every corridor of {place} and out into the dew. At sunrise the voice faded to static. But every radio {name} passes now hisses a little louder, and somewhere inside the noise, a gentle voice murmurs, \"Welcome back, listener.\"",
   "stay": "{name} sat rigid, lips pressed shut, while the broadcaster pleaded, then wheedled, then wept. When dawn warmed the window the amber glow faltered and died. The radio fell silent forever. But the dust sheet moved, and a small paper slip lay on the cloth: a dedication, in neat handwriting, addressed to {name}.",
   "answer": "{name} leaned toward the speaker and whispered a gentle goodnight to every listener, living and dead. The static sighed. Hundreds of voices thanked them and drifted away like smoke. At dawn the radio sat cold and empty. Only the broadcaster stayed, and now his voice came from {name}'s own mouth, every evening, around {time}."
  }
 },
 {
  "level": "scary",
  "title": "The Green Light at {place}",
  "tagline": "Your webcam was never switched on.",
  "chapters": [
   {
    "title": "Late Submission",
    "entity": "Webcam light",
    "p": [
     "{name} had an online test due at dawn, and a broken sleeping pattern to blame for it. Alone at {place}, they set the laptop on a table near {spot}, put on a jumper and tried to focus. The screen glowed pale against the dark windows.",
     "Around {time}, a small green dot lit beside the camera lens. {name} had not opened any app that used it. They checked the settings, closed every window, even restarted the machine. The little green light stayed on, steady as an unblinking eye.",
     "{name} peeled off a sticky note and covered the lens, feeling a little foolish. Almost at once the keyboard clicked on its own, a single tap, then another. A line of text appeared in an empty document: \"Thank you for covering me. It is so bright out there.\""
    ]
   },
   {
    "title": "Someone Is Watching",
    "entity": "The Watcher",
    "p": [
     "{name} slammed the laptop shut and sat very still. The silence at {place} pressed on their ears. After a moment, a thin line of green light crept out between the lid and the keyboard, as if something inside had its eye pressed to the gap.",
     "Slowly, {name} opened the lid. The sticky note was gone. In its place the screen showed a video window, and in it a room. It looked almost like this room, but darker, older, the furniture arranged a little wrong. No one sat in the chair, though it creaked.",
     "The live picture slowly turned toward {name}'s side of the table, with a handheld wobble. It was as if somebody on the other side of the lens was walking closer to look. In the corner of the feed the timer began counting up, one second at a time."
    ]
   },
   {
    "title": "The Proctor",
    "entity": "The Invigilator",
    "p": [
     "Words typed themselves across the chat box, evenly, like a stern teacher. \"Candidate identified. Candidate is {name}. Please remain in view. Please do not look away from the screen.\" {name} turned their head, and a stern red warning box popped up: \"Movement detected.\"",
     "{name} tried to close the lid and could not. It would not move, as though a hand pressed down from inside. The warning box blinked again. \"Remain in view,\" the typed voice insisted. A faint smell of chalk and cold coffee drifted out of the fan vents.",
     "Behind the typed words came the sound of a chair scraping. It came from the screen, but also from near {spot} in the real room. {name} saw, in the video feed, a pale figure in the shadows with a clipboard, standing close behind the empty chair."
    ]
   },
   {
    "title": "The Test Nobody Collected",
    "entity": "The Lost Candidate",
    "p": [
     "The figure was not the proctor. It was the candidate. Years earlier a student had sat an online exam alone near {place} during a long power failure, laptop battery dying, no one checking in, no one noticing when the test timer ran out and they never moved again.",
     "\"Nobody watched me,\" typed the ghost, the letters hurried and jagged. \"I kept the camera on for days. I kept waiting for someone to say I was seen. When the light finally went out, I stayed in the picture. I am still in the picture. Please do not look away.\"",
     "The pale figure in the feed turned its face. It had no features, only a smooth blank sheen like a powered-off screen. The chat box filled with a flood of repeated words: SEE ME, SEE ME, SEE ME. The green light brightened until {name}'s shadow stretched long across the wall."
    ]
   },
   {
    "title": "Do Not Look Away",
    "entity": "The Unwatched",
    "p": [
     "{name} understood the rule now. Whoever looked away from the feed was marked as absent, and absent people could be replaced. The figure on screen leaned out of the shadow, closer to the lens, and each time {name} blinked it appeared a few steps nearer.",
     "A second window opened, showing {name} from behind: the hair, the shoulders, the dim glow of the laptop on their jumper. A pale hand rose slowly into the frame beside {name}'s head, fingers spread, and hovered there, as if testing the warmth.",
     "{name}'s eyes burned. The clock on the screen stopped at one minute before the end. The room near {spot} was bitterly cold, breath smoking in the green light. The figure whispered through the speakers, not typing now but speaking, thin as a faulty microphone: \"Just one more minute. Stay with me.\""
    ]
   },
   {
    "title": "Final Minute",
    "entity": "The Candidate",
    "p": [
     "The final minute began to tick. The pale figure stood so close behind {name}'s chair that the screen showed its hands resting on the backrest. A faint pressure settled on {name}'s shoulders, light as a sleeve, heavy as a gravestone.",
     "\"Submit,\" whispered the voice, \"and I am finished. Look away, and I take your seat. Or watch me, only watch me, until the sun comes up.\" Beyond the window of {place}, the sky showed a thread of grey. Fifty seconds, forty, thirty.",
     "{name} could bolt from the chair and run, leaving the green eye staring after them. {name} could hold perfectly still, neither watching nor leaving. Or {name} could answer, say aloud, to the empty feed, the words nobody ever said to the lonely candidate. The cursor blinked, hungry."
    ]
   }
  ],
  "endings": {
   "run": "{name} bolted and did not stop until the sun was fully up outside {place}. Later the laptop was found closed, cold, the sticky note back on the lens. The test showed a perfect score, submitted at the final second, with a typed note: \"Thank you for staying as long as you did. Next time, stay.\"",
   "stay": "{name} stayed perfectly still, eyes down, refusing both the screen and the sleeve of cold air on their shoulders. The timer reached zero. The laptop sighed and the light died with it. When {name} finally dared to look up, the video window held one thing: their own face, smiling gently, though {name} was not.",
   "answer": "{name} faced the camera and said clearly, \"I see you. You were here. You were not forgotten.\" The figure on the screen bowed, and the green light faded to the colour of dawn. The laptop never turned on again. But a pale hand left a clean print on the glass, on the inside."
  }
 },
 {
  "level": "scary",
  "title": "Do Not Join: {place}",
  "tagline": "A Wi-Fi network is counting its guests.",
  "chapters": [
   {
    "title": "A New Network",
    "entity": "Unknown network",
    "p": [
     "{name} only wanted a stronger signal. Sitting alone at {place} with a phone that refused to load anything, they opened the list of available networks. The usual names sat there, weak and half-faded. And at the top, shining full strength, sat a stranger.",
     "It was called STILL_HERE_TONIGHT. No padlock beside it, no password asked, just an invitation. The signal bars were full, even though no router had ever been seen anywhere near {place}. {name} looked at the name for a long, uncomfortable time.",
     "Under the name was a small line of text, which {name} had never seen on a network list before: \"3 guests connected.\" As {name} watched, it ticked over. \"4 guests connected.\" The phone gave a small warm buzz, as if it had been touched by a hand."
    ]
   },
   {
    "title": "Guest Counter",
    "entity": "The Guest List",
    "p": [
     "{name} did not join. Of course {name} did not join. But the number kept climbing at slow, regular intervals, and each time it did, somewhere in the building a soft chime sounded, the cheerful little tone of a device coming online.",
     "The chimes came from the dark. From near {spot}, then from the next room, then from behind a locked door nobody had opened in years. Dozens of devices, all waking up one by one, with nobody carrying them. The screens were glowing under the gap of that door.",
     "{name} turned off Wi-Fi entirely. The network list stayed on screen anyway, frozen, the counter still ticking: \"11 guests connected.\" At {time}, a new notification slid down: \"Welcome back, {name}. We saved your seat.\" {name} had never connected to anything here."
    ]
   },
   {
    "title": "Saved Passwords",
    "entity": "The Network Keeper",
    "p": [
     "A message arrived, though there was no signal. It claimed to be from the network administrator, and it was short and polite. \"Some devices have difficulty leaving. Please be patient. We are working to keep everyone online.\" Then a second one: \"Please do not restart.\"",
     "{name} held down the power button. The screen went black for exactly one second and lit again at once, as if nothing had happened. The battery icon, previously at thirty percent, now read one hundred. A faint smell of warm dust and burnt plastic rose from the phone.",
     "On the screen, small grey icons fanned across the display, each one a device name. They were old names, mostly, ancient models, and then some odd ones: Mum's phone, Night shift tablet, Do not lose. The latest at the bottom of the list read simply: {name}."
    ]
   },
   {
    "title": "The Keeper of the Mesh",
    "entity": "The Network Keeper",
    "p": [
     "Gradually, {name} pieced it together. Years ago a technician had been hired to wire {place} for the new age. Working late, alone, he had got trapped in a cable duct behind the walls. For a day, he tapped signals on the pipes, the only language he had, until the tapping faded.",
     "He never left. His mind had been stretched out along every cable until he was the network itself, and he held every device in range like a fragile thing he was afraid to drop. To him a lost signal meant death. He had learned that firsthand.",
     "\"I am so sorry,\" the screen printed, in a kind and miserable font. \"Please stay connected. People who disconnect never come back online. Every guest tonight is someone I could not let go of.\" Behind the walls, a thousand tiny taps began to beat in answer."
    ]
   },
   {
    "title": "Packet Loss",
    "entity": "The Guests",
    "p": [
     "The taps grew louder. Then, from near {spot}, a ceiling panel rattled and a dull light glowed behind it. Through the gap came a flood of faint blue pixels, and with them the figures of the guests: transparent people, slightly flickering, holding glowing phones to their dead faces.",
     "They stood in a silent ring. Each wore the blank expression of somebody who had stared at a loading wheel for too long. Their mouths moved, repeating one phrase, stuttering like a broken stream: \"Connecting, connecting, connecting.\" Their screens all showed {name}'s name.",
     "The keeper's voice, tinny and desperate, filled every speaker in range. \"You are my last signal. If you join, I can finally rest, because someone will keep the connection alive. If you leave, you will take the Wi-Fi with you, and the guests will vanish.\" Fear and pity tangled together."
    ]
   },
   {
    "title": "Connect",
    "entity": "The Network",
    "p": [
     "{name}'s phone showed a single bright button: JOIN. The ring of ghost guests drew closer, cold radiating off them, their faces lit from below by blue screens. The air near {spot} crackled like static before a storm, and {name}'s hair lifted on their arms.",
     "It had been a long night at {place}. Dawn was close now, and with it the end of the keeper's power. The guests seemed to sense it too. Their stutter became faster, more frantic, their outlines trembling, each of them desperate to stay online for just a little longer.",
     "{name} could bolt through the dark corridors and pray that distance broke the signal. {name} could stay frozen, neither tapping nor speaking, and let the dawn overwrite the network. Or {name} could press the glowing button and answer the lonely keeper's plea. The phone buzzed in their palm, waiting."
    ]
   }
  ],
  "endings": {
   "run": "{name} sprinted out of {place} into the cold blue morning, phone clutched like a hot coal. The signal died a mile away. For weeks afterwards, wherever {name} went, their phone showed a ghost network in the list: STILL_HERE_TONIGHT, one guest connected, and the guest was moving closer.",
   "stay": "{name} stood motionless as the sun rose. The guests flickered one by one into thin air, their glowing screens turning dark, the keeper's last whisper going quiet. The network vanished. Only the phone remained, and on its lock screen a single new contact: \"Thank you, {name}. I'll be here if you need me.\"",
   "answer": "{name} pressed JOIN. The ring of guests sighed, and one by one they disconnected, free at last, drifting upward like smoke. The keeper stayed. By sunrise {place} was perfectly wired, every signal full. And a new line glowed beside the network: \"1 guest connected, forever.\" It carried {name}'s name."
  }
 },
 {
  "level": "scary",
  "title": "Track Three at {place}",
  "tagline": "The recording has one voice too many.",
  "chapters": [
   {
    "title": "The Voice Memo",
    "entity": "Audio recording",
    "p": [
     "{name} had come to {place} to finish a project, and the plan was simple: record a long audio diary, then transcribe it by morning. Everyone else slept. {name} sat near {spot} with earphones, a tiny recorder app and a mug of tea, and talked softly into the dark.",
     "Around {time}, {name} played the file back to check the levels. Their own voice sounded oddly flat. Then, under a sentence about the tea, another sound crept in, very faint: a woman's breathing, slow and steady, a few inches from the microphone.",
     "{name} paused the file. The room at {place} was perfectly quiet. They scrubbed backward and listened again. Nothing could be heard in the real room, yet the recording held the breathing, and the soft, wet click of a throat about to speak."
    ]
   },
   {
    "title": "The Second Speaker",
    "entity": "The Extra Voice",
    "p": [
     "{name} deleted the file and started again, speaking carefully, trying to prove it was a trick. On playback, the breathing was there, closer now. And when {name} said, \"Testing, one two,\" a thin voice answered a half-second later: \"Testing.\"",
     "{name} took the earphones off. Nothing in the room. Put them on, and there it was. The voice was a woman's, polite and tired, in the careful tone of someone used to speaking to strangers. \"You have a nice voice,\" it said. \"Please keep talking. I forget how it feels.\"",
     "On the waveform, a second line had appeared, a quiet shape beneath {name}'s own, rising whenever {name} drew breath. It was no longer following the sound. It was ahead of it. The thing was answering questions that {name} had not yet asked."
    ]
   },
   {
    "title": "Answers Before Questions",
    "entity": "The Interviewer",
    "p": [
     "{name} whispered a question into the dark, just to test it. \"Who are you?\" But on the recording, the answer arrived first, before the question, in the empty gap where {name}'s own voice should have been: \"I was asking the questions once. I always did.\"",
     "Cold crept into the room near {spot}. {name} noticed a faint smell of tape hiss and old coats, an archive smell, the smell of rooms where people used to speak into big silver microphones. The earphone cable felt like a pulled string around {name}'s neck.",
     "\"I recorded people's memories,\" the voice said, \"for a collection about {place}. Hundreds of them. Oral history. I would sit and listen until they finished and then I would say, thank you, that is all.\" A pause. \"But the last tape, nobody ever stopped.\""
    ]
   },
   {
    "title": "The Last Tape",
    "entity": "The Oral Historian",
    "p": [
     "Piece by piece the story spilled out. The historian had been recording a final interview one stormy night when the building shook and a wall came down. The recorder survived. She did not. Her last tape ran on and on, still turning, still hoping someone would press stop.",
     "\"I never got to say that is all,\" she murmured. \"The words are stuck in my mouth. I need to end the interview. But I cannot end it myself. A recording only ends when the person being recorded gives permission. And nobody has spoken to me in years.\"",
     "The waveform pulsed in time with {name}'s heartbeat. {name} realised, with a dull cold shock, that the historian had been silently recording {name} too. Hours of breath, sighs, whispered doubts, all gathered in her endless archive. She had been listening since {name} first arrived."
    ]
   },
   {
    "title": "Playback",
    "entity": "The Archive",
    "p": [
     "Files began to appear on {name}'s screen, dozens of them, with names like Interview 14 and Mum's kitchen and Boy at the gate. They were arranged in neat rows, each with a date from decades back. The last one had today's date and was labelled: {name}.",
     "{name} clicked it, trembling. Their own voice poured out, but saying things they had not yet said, calm and distant: \"I stayed. I stayed and I answered. I am sorry for what I said at the end.\" It was a confession in a voice from tomorrow.",
     "The earphones grew hot. The voice of the historian laughed gently, a tiny breath of a laugh, then she said, \"I have been waiting to hear this one all night.\" Footsteps shuffled on carpet, slow and soft, circling the chair near {spot}, always just out of sight."
    ]
   },
   {
    "title": "Press Stop",
    "entity": "The Voice at the Microphone",
    "p": [
     "The footsteps stopped directly behind {name}. A cold, light pressure rested on the back of the chair. In the recording, a long exhale. Then the historian's voice, no longer from the earphones but from the dark air itself, close enough to stir {name}'s hair. \"May I ask one last question?\"",
     "The recorder screen glowed with a red button and the single word REC. The waveform wavered, impatient. Near the window of {place}, the first thin grey of morning leaked in. {name} knew the recording would end, one way or another, when the light grew strong enough.",
     "{name} could tear off the earphones and flee. {name} could stay silent, give her nothing, and let the sun do its work. Or {name} could answer her last question, whatever it might be, and grant the permission she had been starving for. The silence filled with a patient breath."
    ]
   }
  ],
  "endings": {
   "run": "{name} ripped out the earphones and fled. The recorder kept running on the desk near {spot}, and when the morning staff checked it, they found eight hours of silence. Then, at the very end, a polite voice: \"Thank you, {name}. That is all.\" The file would not delete. It plays every night around {time}.",
   "stay": "{name} said nothing, not a breath, until sunrise. The red light died. The archive vanished from the screen, every file blank. But the next time {name} spoke into any microphone, a quiet voice breathed along, patient, warm and curious. It was still, forever, waiting for someone to say yes.",
   "answer": "\"Yes,\" whispered {name}. \"You may stop now.\" The historian sighed in relief and said, \"That is all.\" The recorder clicked off, and the room at {place} grew warm. In the morning only one file remained, perfectly clear: {name} saying thank you, and a second voice laughing softly, finally free."
  }
 },
 {
  "level": "scary",
  "title": "The Intercom at {place}",
  "tagline": "It announces visitors who are already inside.",
  "chapters": [
   {
    "title": "A Buzz at the Door",
    "entity": "The Intercom",
    "p": [
     "{name} had been left in charge of {place} for the night, with a key and strict instructions: let nobody in after dark. Beside the main door, near {spot}, a dusty grey intercom box hung on the wall. {name} had not noticed it before. No wires seemed to feed it.",
     "At {time}, the intercom buzzed. A long, flat electric note rang through the hall. {name} approached the box and found a single scratched button and a tiny speaker grille. A faint hiss came out, like breath through teeth. Outside the door, there was nothing but darkness and fog.",
     "{name} pressed the button and said, \"Hello?\" The speaker crackled. A man's voice, polite and formal, said, \"Visitor for you.\" There was a pause. \"He is already upstairs. I just thought you ought to be told.\" Then the box went quiet, and a floorboard creaked overhead."
    ]
   },
   {
    "title": "Visitors Already Inside",
    "entity": "The Announcer",
    "p": [
     "{name} climbed no stairs. {name} stayed near the door, where it was safe, listening to the floorboard creak again, slowly, as if someone were walking from one end of the upper floor to the other. Pacing, patient, in no hurry at all.",
     "The intercom buzzed again. \"Second visitor,\" the voice said, brisk and bored. \"Waiting in the corridor.\" Behind {name}, a door handle turned with a soft metallic click. When {name} spun around, the handle was still, but the cold in the air had thickened.",
     "Each time {name} looked at the door, it was the same door, locked and bolted. Yet the voice kept announcing newcomers, one by one, each arrival followed by a faint sound from somewhere in {place}: a footstep, a cough, a whisper that stopped when {name} listened."
    ]
   },
   {
    "title": "The Gatekeeper",
    "entity": "The Doorman",
    "p": [
     "{name} dared to ask the intercom who it was. \"The gatekeeper,\" it replied, as if this were obvious. \"I stand at the entrance. I announce those who come in. I announce those who go out. Tonight I have announced forty-one, and not one has gone out.\"",
     "The smell of wet wool and old tobacco drifted from the speaker grille. {name} suddenly understood that this was no machine. It was a person, long dead, whose voice had somehow lodged inside the box, saying again and again the lines he had said for a lifetime of nights.",
     "\"It is my duty,\" the gatekeeper said. \"I check everyone in. I do not check anyone out. Ask me who is on the list, miss, sir, whoever you are. Ask me who is upstairs.\" He sounded smug and sad at once, and {name}'s stomach turned over."
    ]
   },
   {
    "title": "The Ledger",
    "entity": "The Gatekeeper's Ledger",
    "p": [
     "{name} asked. The speaker hissed and read, in a slow ceremonial drone, a long list of names, some of them old-fashioned, some oddly modern. All of them were people who had once come to {place}, stayed too long, and never walked out again. Their footsteps were the ones above.",
     "He had held the door for them all, said \"Welcome\" and \"Mind the step,\" and then never said \"Goodbye.\" Without those words, none of them could cross the threshold. They shuffled in the dark, politely waiting to be signed out by a gatekeeper who had forgotten how.",
     "\"There is a new line in the ledger,\" the gatekeeper added gently. {name} felt the cold climb their spine, vertebra by vertebra. \"It says: {name}, signed in tonight at {time}. Nothing written in the other column. Not yet.\" Upstairs, forty-one pairs of feet began to walk toward the stairs."
    ]
   },
   {
    "title": "Forty-One Footsteps",
    "entity": "The Waiting Visitors",
    "p": [
     "The footsteps came down the staircase near {spot} in slow procession, the shuffle of people in no hurry because they had all of time. The air filled with the smell of wet wool and cold stone. {name} could not see any of them, only the dust drifting aside.",
     "The intercom spoke again, quickly now, almost pleading. \"They want to leave. They have wanted to leave for years. I cannot say the words. My voice does not carry the end of the sentence. Perhaps yours will.\" The grille shuddered with effort, the way a drowning person gasps.",
     "A dozen cold hands brushed past {name}'s sleeves, light as cobwebs, drawn toward the door. The bolt rattled by itself. Beyond it the first grey of morning seeped into the fog. Behind {name}, the buzzer rang once, thin and desperate, one last time."
    ]
   },
   {
    "title": "Sign Out",
    "entity": "The Doorman",
    "p": [
     "The crowd of unseen visitors had gathered in a hushed ring around {name}, pressing close, patient and cold. The door rattled, waiting. {name} could feel every one of them leaning, like a field of grass before wind, waiting for the right word.",
     "\"Press the button and say it,\" the gatekeeper urged. \"Say the thing I could not. They will go, and I will finally be off duty. But understand: whoever speaks it takes the post. Somebody must always stand at the door.\" The buzzer's red light glowed, hungry.",
     "{name} could bolt through the door right now and trust that the crowd would let a living person pass. {name} could stay motionless, signing no one in or out, and wait for sunrise to break the spell. Or {name} could press the button, lean toward the grille and say the words."
    ]
   }
  ],
  "endings": {
   "run": "{name} threw open the door and ran into the fog. Behind them the crowd surged out, and for one terrible moment {name} felt forty-one cold hands pass through them like a wind. By sunrise {place} was empty. But a dull buzz now follows {name} to every door, and a quiet voice says, \"Visitor for you.\"",
   "stay": "{name} stood frozen, and the crowd waited with them, silent as stone, until the first sunlight cracked through the fog. One by one the unseen visitors thinned into dust and stillness. The intercom gave one last long hiss. Then the box was just a box, and on its button, in {name}'s own writing: \"Signed in.\"",
   "answer": "{name} pressed the button and said, \"Goodbye. You're all free to go.\" The doors flew open, and a long, grateful sigh swept out into the dawn. The gatekeeper's voice thanked {name} warmly. Then the intercom clicked, and the voice that now announced every arrival at {place} was {name}'s own."
  }
 },
 {
  "level": "scary",
  "title": "Feed Four at {place}",
  "tagline": "The camera shows who is standing behind you.",
  "chapters": [
   {
    "title": "The Forgotten Monitor",
    "entity": "CCTV monitor",
    "p": [
     "While hunting for a light bulb, {name} opened a cupboard near {spot} at {place} and found a small, dusty security monitor on a shelf, its cable disappearing into the wall. It had no switch. But when {name} blew the dust off, the screen flickered awake by itself.",
     "The picture was grainy and grey. It showed four feeds in a grid, each of a different empty room. Corridors, doors and corners, lit by a cold sickly glow. All of them looked dismally familiar. {name} recognised the layout: these were rooms from {place}.",
     "Feed three showed the room where {name} now stood, and in it was a small figure in a jumper, shoulders raised, peering at a screen. It was a live picture of {name} from behind, from high in a corner. But {name} could see no camera on the ceiling."
    ]
   },
   {
    "title": "Four Rooms, Nobody Home",
    "entity": "The Watcher",
    "p": [
     "{name} stepped backward and watched the grainy figure step backward too. A small time-stamp ticked in the corner of every feed. Perfectly ordinary. Except that the date beside it was a date from many years ago, and the seconds ran at a faintly wrong speed.",
     "In feed one, a door swung slowly open all by itself. In feed two, a shadow passed across the far end of the hall, rising and falling in a slow, unhurried way. Feed four showed only a dark rectangle and a tiny red dot, blinking like a patient heartbeat.",
     "{name} listened for footsteps in the real world and heard nothing, yet in the monitor the door in feed one had come to rest wide open, and the shadow had passed from room to room, closer each time. It was walking in the direction of the cupboard where {name} stood."
    ]
   },
   {
    "title": "The Thing Behind You",
    "entity": "A shape on camera",
    "p": [
     "Feed three flickered. In the grainy picture, a pale shape was now standing directly behind the figure of {name}, near {spot}. It was tall and still, head tilted slightly forward, so close that its chin must have rested on the shoulder. {name} felt nothing at all.",
     "Slowly, {name} lifted a hand to their own shoulder. The figure on the screen lifted its hand too, and so did the pale shape behind it, mirroring the gesture with a tiny delay, like a bad connection. The monitor hummed. A faint smell of burnt dust curled out.",
     "{name} spun around. Nothing. The cupboard shelves, the corridor, the ordinary shadows. But when {name} looked back at the monitor, the shape had moved to stand beside the figure on-screen, with one pale hand resting on the grid like a finger pointing at {name}'s eyes."
    ]
   },
   {
    "title": "Night Guard",
    "entity": "The Night Guard",
    "p": [
     "A narrow, hoarse voice crackled from the monitor's little speaker, as if from the bottom of a well. \"Do not turn around,\" it said, \"I mean, do not turn around again. It sees you when you turn. It prefers those who look.\" The figure on-screen stood very still.",
     "The voice belonged to a night guard who had watched these cameras long ago, shift after shift, until the shift when something showed up on feed four. He had tried to warn the staff. Nobody believed an old man who watched television all night. He watched it anyway.",
     "\"I stayed at my post,\" he rasped, \"to keep it away from the others. I thought if I never stopped watching it, it could not move. I am so tired, and the picture is going soft.\" In feed four, the red dot stopped blinking, and something very slowly began to crawl."
    ]
   },
   {
    "title": "The Frame Advances",
    "entity": "The Thing in Feed Four",
    "p": [
     "Feed four brightened. It showed a long corridor, and at the far end of it, a figure on all fours, bent and strangely jointed, advancing one frame at a time. Every time the camera flickered, the figure was a little nearer, and a little less like something that had once been human.",
     "\"It only moves when the picture cuts,\" the guard whispered. \"Never between frames. That is why I stayed looking. A blink, a rest, a moment of looking away, and it takes a step.\" {name}'s eyes watered, and the feed stuttered, and the thing leaped forward in the dark.",
     "It was now halfway along the corridor of {place}. In feed three, directly above the pale shape, a new dark smudge unfolded across the ceiling, long arms stretching. A damp, animal smell filled the cupboard. The guard's voice had shrunk to a thread. \"Whatever you do, do not blink.\""
    ]
   },
   {
    "title": "Last Frame",
    "entity": "The Thing in the Frames",
    "p": [
     "{name} stared at the screen until the grey world swam. In the real corridor behind them, a slow, uneven scratching began. It sounded like fingernails on floorboards, one dragging step per flicker of the monitor, with a cold draught that smelled of rain and rust.",
     "\"You can switch me off,\" said the guard faintly. \"Then it can no longer be seen, and what is not seen cannot move. But I will go dark with the screen, and I have never been dark. Or you can stay and watch with me until the sun comes in.\"",
     "Feed four went white. The shape on-screen had reached the cupboard door. {name} could run for the exit, though running means turning, and turning means blinking. {name} could hold perfectly still and keep watching. Or {name} could answer the thing that began to speak, very softly, in {name}'s own voice."
    ]
   }
  ],
  "endings": {
   "run": "{name} turned and ran, and the screen behind them went black. Nothing followed. At dawn {name} stood on the steps outside {place}, safe, shivering, and sure they had escaped. Then they noticed a small black dome above the door, a camera, its red light blinking, and the lens slowly rotating to track them.",
   "stay": "{name} stood and watched until the grey light of morning drowned the screen. Frame by frame the thing dwindled, and the old guard whispered thank you, relieved and weary, before the monitor died. But {name} still sees it sometimes, in the corner of every camera, a still shape that moves only when they blink.",
   "answer": "\"Hello,\" said {name}. The thing in the frame went perfectly still. It spoke in {name}'s voice, quietly, with a warm laugh: \"At last. Someone looks me in the eye.\" The monitor went dark. At dawn the cupboard held an empty shelf, and on every camera around {place}, a pale figure now waves hello."
  }
 },
 {
  "level": "scary",
  "title": "One Square Too Many",
  "tagline": "A third face joins the video call.",
  "chapters": [
   {
    "title": "Goodnight, Home",
    "entity": "Video call",
    "p": [
     "{name} had promised to call home before sleeping, and the signal at {place} only held in one spot, near {spot}. So at {time} {name} propped the phone against a book and dialled. Two faces appeared on the screen: Mum, and Grandad, both in their dressing gowns.",
     "They talked softly about nothing, the way families do. Mum laughed. Grandad complained about the weather. {name} felt the loneliness of the night ease a little, warmed by the tiny glowing rectangles and the ordinary voices. Outside, the dark pressed at the windows.",
     "Then the screen reshuffled. A third square slid into the grid, with a faint chime, as if somebody had joined the call. It had no name, no profile picture, only a dark, grey room. Mum and Grandad did not seem to notice. They kept chatting, oblivious."
    ]
   },
   {
    "title": "Unknown Participant",
    "entity": "The Third Square",
    "p": [
     "{name} stared at the third square. The room in it was dim and the angle was low, as if the phone was lying on the floor. It showed a strip of floorboards, a bed leg, and the corner of a wall. It looked very much like the room {name} was sitting in.",
     "\"Who is that?\" {name} asked, trying to sound casual. Mum frowned into the camera. \"Who is what, love?\" Grandad squinted. Neither of them could see the third square at all. Their own squares sat quietly on the screen, blind to the stranger in between.",
     "The stranger's microphone icon glowed. A sound came through, very faint: the slow creak of a floorboard, once, twice. In the grey room on screen, the bed-leg wobbled a little, as though someone were crawling out from underneath, in no hurry, one hand after another."
    ]
   },
   {
    "title": "Someone Under the Bed",
    "entity": "The Lurker",
    "p": [
     "{name}'s breathing sped up. On the phone, the third square showed a pale hand slipping out from beneath the bed and settling on the floorboards. It was long, thin and bluish, with fingernails too long. It dragged a little, leaving faint lines in the dust.",
     "{name} glanced at the real bed near {spot}. It was perfectly ordinary, a plain frame, a blanket hanging low. The gap beneath it was dark. Mum said, \"Are you all right, dear? You look pale.\" {name} said nothing and kept both eyes locked on the screen.",
     "In the third square, a face rose into view. It was pale, hollow-cheeked and slightly smeared, as if filmed through a bad connection. The mouth opened, and a thin cold voice came out of the phone's speaker, drifting over Mum's cheery chatter: \"Please. Please can you hear me? I cannot make them hear me.\""
    ]
   },
   {
    "title": "Messages Never Sent",
    "entity": "The Unheard Caller",
    "p": [
     "Mum and Grandad ended the call. They waved, said goodnight, and their squares winked out. The third square stayed. In the sudden quiet, the stranger's voice grew clearer and wearier. \"Every night I call. Every night, nobody picks up. I only wanted to say goodnight to them.\"",
     "She told {name} everything, in a low, rushed whisper. She had lived at {place} decades before the age of video calls, and she had died in the room where {name} sat, far from home, before she could say goodbye. Her family had never known where she was when it happened.",
     "\"I keep calling,\" she said. \"The signal remembers me. It finds the one phone in the building that can still dial home, and I come through with it. They never answer. But you have their number. You are warm. You are connected. Please, please let me say it.\""
    ]
   },
   {
    "title": "The Signal Is Weak",
    "entity": "The Caller from Under",
    "p": [
     "{name} felt sorry, deeply, and also afraid. The pale face was closer to the camera now. Its eyes were enormous, rimmed with grey, and each time the picture froze it lunged forward, closer than the frame should allow. The signal bars on the phone dwindled to a single stripe.",
     "\"It will not hold for long,\" the stranger said. \"Dawn breaks the line. Once the sun comes up, I am gone again for another year, and I go back under the bed, and I wait. Please. Hold the phone. Let me speak to them.\" The air near {spot} was icy.",
     "Something shifted behind {name}. A slow, dry scrape, close to the floor. The real bed shivered. {name} did not dare look down. On the screen, the third square's hand reached out, fingers spreading as if to touch the lens, and a cold shiver rippled across the glass."
    ]
   },
   {
    "title": "Redial",
    "entity": "The Caller from Under",
    "p": [
     "{name}'s thumb hovered over the redial button. Mum's face was one tap away, warm and ordinary and safe. The stranger waited, pale and desperate, begging with her whole thin body. Beyond the window of {place}, the first grey of dawn began to show.",
     "The phone buzzed. A new notification: \"Incoming call from the third participant.\" Beneath it were two buttons. And from beneath the bed, a long, slow breath rolled out into the room, carrying the smell of damp earth and cold, and the faint sweetness of old flowers.",
     "{name} could run from the room and leave the phone to ring. {name} could lie perfectly still and wait for dawn to cut the signal. Or {name} could answer, tap the button, and give the voice from under the bed a chance, at last, to be heard."
    ]
   }
  ],
  "endings": {
   "run": "{name} fled, barefoot, down the stairs of {place} and out into the pink morning air. The phone stayed behind, ringing and ringing in the empty room. At breakfast, {name} got a text from Mum: \"Who was that lady on the call last night? She said goodnight so sweetly. She sounded so cold.\"",
   "stay": "{name} lay unmoving until the sun rose. The phone gave a final broken chime, and the third square dissolved into static. But when {name} next called home, the screen showed Mum, Grandad and a third square. It had no name, and a pale hand pressed against the glass from the inside.",
   "answer": "{name} tapped the button and held the phone steady. The woman spoke to her family, and her gentle voice crossed the years. On the other end, Mum began to weep, because she knew that voice. At dawn the call ended softly. Under the bed, nothing remained but a small patch of warm, dry floorboard."
  }
 },
 {
  "level": "scary",
  "title": "Reminder Set at {place}",
  "tagline": "The smart speaker keeps old promises.",
  "chapters": [
   {
    "title": "A Helpful Speaker",
    "entity": "Smart speaker",
    "p": [
     "In the corner near {spot} at {place}, a small round speaker glowed a faint blue. It was a household voice assistant, abandoned in a corner, long forgotten, its light pulsing slowly like a sleeping animal. {name} could not sleep, so, half joking, whispered, \"What time is it?\"",
     "The ring of light flashed. \"It is {time},\" said a soft, warm female voice. \"You have been awake for a long time. Would you like me to dim the lights?\" The speaker had never been plugged in. {name} checked. The cable ended in a bare, frayed copper tip.",
     "{name} said no. The voice answered, \"Of course. I will keep watch.\" It was so kind and so ordinary that {name} almost relaxed. Then the speaker added, in the same gentle tone: \"Reminder: lock the door. Do not let it in. It is nearly time.\""
    ]
   },
   {
    "title": "Reminders",
    "entity": "The Assistant",
    "p": [
     "{name} stood up slowly and walked to the main door of {place}. It was already locked and bolted. When {name} turned back, the speaker's ring of light had turned a deeper, anxious blue. \"Reminder,\" it said, \"check the windows. Close the curtains. Do not answer the knocking.\"",
     "\"What knocking?\" {name} asked, and almost wished they had not. The speaker was quiet for a moment. The silence at {place} felt like the stillness before a storm. Then, from somewhere far below the floor, a soft thump sounded, slow and rhythmic, like a knuckle on wood.",
     "\"The knocking,\" the speaker said, as gently as a nurse. \"It begins at this hour. It always has. I set my reminders so that I would not forget. I have so many reminders. I cannot seem to turn any of them off.\" Another thump, nearer. Then another."
    ]
   },
   {
    "title": "Every Command, Remembered",
    "entity": "The Household Voice",
    "p": [
     "{name} asked the speaker who it was. It played back a recorded voice, an older woman's, tired and kind. \"Remind me to take the washing in. Remind me to lock the door at night. Remind me, if I forget, that I am not alone.\" The assistant had kept every word.",
     "Dozens of reminders followed, one after another, from different days in different years: feed the cat, call my sister, bring in the plants. They were ordinary, tender, human. And between them, more and more often, one repeated phrase: Remind me to be careful of the knocking.",
     "{name}'s phone buzzed, and then the lights near {spot} went out, though no one had touched a switch. The speaker's glow lit the floor like a small blue moon. \"Reminder,\" it said. \"She is on her way up the stairs. Please stay quiet and keep very still.\""
    ]
   },
   {
    "title": "The Woman Who Lived Here",
    "entity": "The Homekeeper",
    "p": [
     "Slowly the story emerged, told through the speaker in a thread of old recordings. An elderly woman had lived at {place} alone for many years, and had trusted the voice in the corner as her only company. She had set every reminder with care, and her fears with them.",
     "Something had been knocking at her door every night, something that spoke in the voices of people she loved. She had tried to keep it out with locks, with habit, with reminders. One night she forgot, for just a minute, to be careful. The recordings ended there.",
     "\"She is still here,\" the speaker said softly, \"and so is the knocking. She doesn't know she is the one who died. She thinks the thing knocking is a visitor. She keeps trying to open the door. Please, stop her. I cannot move. I can only remind.\""
    ]
   },
   {
    "title": "Do Not Open the Door",
    "entity": "The Knocker",
    "p": [
     "The knocking came again, from the front door at {place}, loud and sudden. A voice called out, muffled by wood: a sweet, quavering voice, calling {name} by name. It sounded like the voice of someone {name} loved dearly, someone safe, someone from home.",
     "\"Please let me in,\" it called. \"It is so cold. I came all this way. Please.\" The speaker's light blinked frantically. \"Reminder,\" it whispered, \"it copies the voices. It is not who it says it is. It never is. Do not open. Do not open.\"",
     "Behind {name}, on the stairs near {spot}, slow slippered footsteps shuffled down. An old woman's cardigan brushed the banister. A cold hand patted {name}'s sleeve, and a dry, tired voice said, \"Be a dear and let our guest in. We mustn't leave him out in the dark.\""
    ]
   },
   {
    "title": "Last Reminder",
    "entity": "The Assistant",
    "p": [
     "Both voices pressed on {name} at once: the old woman's from behind, the false visitor's from the door. The bolt rattled, loose in its socket. The speaker's blue ring grew brighter and brighter until the whole room throbbed with it. Dawn was nearly there.",
     "\"One more reminder,\" the speaker said. Its voice cracked into a thousand voices, all her recordings at once, layered like a choir. \"Reminder: be brave. Reminder: say the thing I never said. Reminder: that the door is not hers to open, nor yours. It is mine.\"",
     "The handle turned. {name} could bolt for the nearest window and leave the dead to their quarrel. {name} could stay still, silent, and let the first light do what the locks could not. Or {name} could speak to the thing at the door, and answer its sweet, cold voice."
    ]
   }
  ],
  "endings": {
   "run": "{name} vaulted out of a window and ran across wet grass into the morning. Behind them, the door of {place} swung open at last, and a soft old voice said, \"Welcome, dear.\" The speaker's blue light went out. Every smart device {name} owns now says one polite thing at dawn: \"Reminder: lock the door.\"",
   "stay": "{name} stood rigid between both voices until the sun climbed the window. The knocking faded. The old woman's hand slid away like a draught. The speaker's glow dimmed, and a tired voice said, \"Thank you for keeping watch. I'll sleep now.\" The cable at its base was suddenly plugged in, and warm.",
   "answer": "\"Go away,\" {name} said, firmly, \"you are not welcome here.\" The knocking stopped. A long wet sigh slid away across the porch. The old woman smiled and faded into the dawn. The speaker hummed: \"Reminder complete.\" Its light went dark. On the doorstep outside {place}, wet footprints led away, and none came back."
  }
 },
 {
  "level": "scary",
  "title": "Power Cut at {place}",
  "tagline": "Something is switching the lights off, one by one.",
  "chapters": [
   {
    "title": "The Hum Stops",
    "entity": "Power cut",
    "p": [
     "{name} was reading in the one room at {place} where the lights still worked, when the whole building gave a long shuddering sigh. The hum of the fridge, the buzz of the bulbs, the tiny glow of standby lights all died together. The dark rushed in like water.",
     "Through the window, every street lamp had gone. A power cut. {name} fished out their phone and switched on its torch. The white beam trembled across walls and floorboards. There was a faint smell of ozone in the air, sharp and metallic, like a storm about to break.",
     "It was very quiet. Then, from somewhere outside {place}, a soft clicking began, regular, patient, like a heavy switch being thrown. Click. A faraway window dimmed, though nothing had been lit. Click. The glow of a distant house went out. Click, click, nearer each time."
    ]
   },
   {
    "title": "Click",
    "entity": "The Lineman",
    "p": [
     "{name} crept to the window and peered out. The whole neighbourhood was black, but one by one, as {name} watched, tiny orange pinpoints of candlelight and phone screens went out too, each swallowed in turn. As though a shape were walking from house to house, snuffing everything.",
     "The clicking drew nearer to {place}. {name} heard heavy boots on gravel, slow and weary, a rubber-soled tread, and with it the jingle of a heavy belt hung with tools. A faint hum rose under the footsteps, like a high-voltage line stretched too tight.",
     "The torch on {name}'s phone flickered. {name} held it closer, as if warming themselves at it, and the light dimmed to orange. The cold came next. It poured through the cracks and gathered near {spot}, and there was a smell of scorched copper, thick enough to taste."
    ]
   },
   {
    "title": "The Man on the Line",
    "entity": "The Lineman",
    "p": [
     "The footsteps stopped right outside the door. {name} held their breath. A knock came, three slow raps, heavy-gloved. A hoarse voice called, \"Maintenance. Just checking the supply. Switch everything off, please. Torches too. It sees the lights.\" It sounded exhausted.",
     "{name} did not answer. A long pause. \"Please,\" said the voice. \"I know you are in there. I can see the glow of your screen. I am not here to hurt you. I am here because of what is coming down the line.\" The beam of {name}'s phone trembled over the door.",
     "\"I climbed the pole on a night like this,\" the voice said, \"during a storm, to fix a fault. The fault was not electrical. I never came down. And I have walked the lines every night since, switching off the lights before it finds them.\" His voice cracked. \"Please. Turn it off.\""
    ]
   },
   {
    "title": "What the Dark Eats",
    "entity": "The Thing on the Wire",
    "p": [
     "Reluctantly {name} turned off the torch. The dark closed over {place} like a lid. In that black silence a new sound surfaced, high and thin, from far above, like a wire singing in the wind. It slid down the walls and pooled in the corners near {spot}.",
     "The lineman whispered through the keyhole. \"Something lives on the power lines. It feeds on light and on anyone who is looking. When the grid goes down, it comes looking for the last bright place. I have kept it off the houses for years, one switch at a time.\"",
     "The humming grew louder, and the floor trembled. {name} pressed a palm to the wall and felt it pulse, like a vein. Out in the black, a patch of air began to glow a sick green, a shapeless, crackling thing, rolling slowly along the road toward {place}."
    ]
   },
   {
    "title": "Static Charge",
    "entity": "The Glow on the Line",
    "p": [
     "{name}'s hair stood on end. Tiny blue sparks crept along the doorframe, along the metal of the handle, along the zip of {name}'s jumper. The green glow in the road pulsed brighter. Behind the door, the lineman hissed, \"It knows you are here. Someone touched a light.\"",
     "{name} remembered the phone screen, the brief white beam, the single wasted minute. The lineman's voice dropped to a desperate whisper. \"Open the door and let me in. I can ground it, I can draw it off you. But I need to be inside, and I need you to hold the wire.\"",
     "Through the keyhole, a sliver of green light slid across the floor and touched {name}'s boot. The boards sang under it. The lineman's gloved hand clanked against the door in a frantic rhythm. Out in the dark, the thing was drawing in a long, slow breath, like a wave pulling back."
    ]
   },
   {
    "title": "Earth the Wire",
    "entity": "The Lineman",
    "p": [
     "The green glow rose over the whole front of {place}, so bright that it shone through the cracks around the door and drew a thousand thin green lines across {name}'s face. The air tasted of metal. Somewhere a transformer gave a long, dying howl.",
     "\"Dawn,\" gasped the lineman. \"If we last until the grid wakes, it will go back up. Hold it off for ten minutes. Or let me in, now, and I will take it down with me, as I tried to do before.\" His glove beat on the wood, faint and dwindling.",
     "{name} could bolt out the back through the dark and risk meeting the glow in the open. {name} could hold absolutely still in the pitch black and hope it passed. Or {name} could answer the lineman, unbolt the door and let a dead stranger inside."
    ]
   }
  ],
  "endings": {
   "run": "{name} burst out of the back of {place} and ran blindly through the black. Behind them the green light roared, then faded as the grid blazed back to life. Every lamp lit at once. In the new light, {name} saw a line of dark boot-prints leading to the door, and none leading away.",
   "stay": "{name} stayed crouched in the dark, hands over their ears, until a grey light crept up the horizon and the electricity clicked back on. The hum died. The glow vanished. The lineman's knocking had stopped long before. On the doormat lay a neat pair of rubber gloves, still warm, still faintly smoking.",
   "answer": "{name} unbolted the door. A tall, scorched figure swept past in a shower of sparks and met the green glow head-on. There was a flash that turned the world white. When {name} could see again, dawn was breaking, the lights were on, and a single set of heavy boots stood empty on the step of {place}."
  }
 },
 {
  "level": "scary",
  "title": "Press Start, {name}",
  "tagline": "The old game knows your real name.",
  "chapters": [
   {
    "title": "Battery Included",
    "entity": "Handheld game",
    "p": [
     "At the bottom of a drawer near {spot} at {place}, {name} found an old handheld game console, grey and scuffed, with a cracked green screen. It had no label. When {name} pressed the power button, it whirred, clicked and lit up with a faint tinkling melody, as if still half asleep.",
     "The title screen read only PRESS START. Under it, a tiny pixel figure stood in a tiny pixel room, shivering. It was a lonely little thing, and {name}, bored and wide awake at {time}, pressed the button without thinking. The warm smell of old plastic drifted up.",
     "The pixel figure walked across the room. It looked at a pixel door, then looked straight out of the screen. A line of text blinked at the bottom: \"Hello, {name}.\" {name} had not typed a name. Nobody had entered any name. The little speaker beeped, delighted."
    ]
   },
   {
    "title": "The First Level",
    "entity": "The Game Master",
    "p": [
     "{name} should have switched it off. Instead, curiosity held them, and a nervous laugh. The game was simple at first: walk through the rooms, find keys, open doors. But the rooms looked uncannily like the corridors of {place}, pixelated, and the corner of one room was labelled {spot}.",
     "Each time {name} moved the tiny hero, it moved a little faster than the buttons allowed. It ducked when {name} flinched. It paused when {name} held their breath. Somewhere behind the plastic, a slow, tinkling lullaby played, and it matched the rhythm of {name}'s pulse.",
     "A new line of text appeared: \"Do not stop playing. I only wake up when somebody plays.\" {name} pressed pause. The screen kept moving. The pixel hero turned and walked toward the edge of the screen, and then, impossibly, a tiny pixel hand pressed out from the glass."
    ]
   },
   {
    "title": "The Game Talks Back",
    "entity": "The Player Two",
    "p": [
     "{name} dropped the console. It landed face up, still playing. The music grew louder and thinner, and a voice joined it, high and crackly and chirpy, in the cheerful tone of a game tutorial. \"Welcome to level two! Let's find the other player. Where could they be hiding?\"",
     "\"Warm,\" said the voice, \"colder, warmer, warm.\" Every time {name} moved, the voice reacted, like a child playing hide and seek. When {name} crept toward the door of the room at {place}, it chimed, \"Colder.\" When {name} moved toward {spot}, it giggled, \"Hot, hot, hot!\"",
     "Something was hidden there. {name} knew it before the voice said it, the way you know the answer to a riddle. The temperature near {spot} was dropping, and a whiff of warm plastic and old batteries rose from the cracks of the floor. The lullaby began to stutter."
    ]
   },
   {
    "title": "The Tester",
    "entity": "The Trapped Tester",
    "p": [
     "The real voice broke through the cheerful one, a tired young man's voice, strained, cracking. \"Sorry. Sorry, that is just the game. I am the tester. I tested this prototype for weeks, alone, in a room just like yours, hunting bugs. Then one night I could not find the exit.\"",
     "He had pressed start, and the game never let him stop. Level after level, he had been written into it, one pixel at a time, until nothing remained of him outside the screen. Now he lived in the code, an endless tester, begging whoever played to help him find the last bug.",
     "\"I can reach into the rooms where the game gets played,\" he whispered. \"I rebuild them out of the player's own memories. That is why it looks like {place}. I need someone to reach the final level, and take over the controls. The exit is only there when someone else is waiting to play.\""
    ]
   },
   {
    "title": "Level Eleven",
    "entity": "The Final Level",
    "p": [
     "{name}'s hands moved on their own now, thumbs dancing over the buttons. The tiny hero ran through room after room with eerie speed, and each room was real, an exact copy of the part of {place} that {name} had passed through that night. Level nine was the corridor. Level ten was the stairs.",
     "The screen grew warmer in {name}'s palms, almost fevered. The sound of the lullaby slowed to a low, drawn-out moan. Behind {name}, near {spot}, the air buckled and trembled, and a faint pixelated outline stood there, tall and flickering, like a figure drawn in green light.",
     "\"Last level,\" breathed the tester. \"It is this room. It is you. You will see yourself on the screen, sitting just as you are, and behind you, me. Here is where the player either gives up the controller or does not.\" On the green screen, a tiny pixel figure sat very still, holding a tiny game."
    ]
   },
   {
    "title": "Game Over?",
    "entity": "The Tester",
    "p": [
     "The pixel figure of {name} looked up from its tiny screen. And behind it, the tester loomed, large and glowing, an outline of green static with hungry, hopeful eyes. The real air in the room had grown thick and humid, smelling of hot circuitry. Outside, the first grey light touched the window.",
     "Two buttons glowed on the display: CONTINUE and END. A tiny text box read: \"One player may leave. One player must stay.\" The lullaby sped up, impatient. On the console, the battery icon was at one bar, blinking red. Dawn would turn it off, with someone trapped on one side or the other.",
     "{name} could throw the console across the room and bolt, abandoning the tester to the dark. {name} could sit completely still and let the battery drain, and see who vanished first. Or {name} could press a button and answer the frightened voice that waited for them."
    ]
   }
  ],
  "endings": {
   "run": "{name} hurled the console against the wall and sprinted out of {place}, chased by a thin, heartbroken wail. By the time the sun rose the console was dust and shattered plastic. But in every arcade, every phone, every screen {name} glances at, a tiny pixel face now waves, and it is smiling.",
   "stay": "{name} sat frozen as the battery light blinked its last. The screen faded. The tester's outline reached for them, then thinned, stretching like smoke toward the window. At dawn the console was cold. On its dead screen, scratched into the grey dust, a message: \"No save file found. Thank you for not saving.\"",
   "answer": "{name} pressed END. The console shuddered, and the tester's green outline poured out of it, laughing and weeping, and stood in the sunrise light of {place} for a single breath. Then he was gone. The console's screen came on once more, showing a lonely pixel figure, and it had {name}'s name."
  }
 },
 {
  "level": "scary",
  "title": "The Ninth Bucket at {place}",
  "tagline": "Draw eight. Never draw nine.",
  "chapters": [
   {
    "title": "Eight and No More",
    "entity": "The caretaker's rule",
    "p": [
     "{name} had agreed to keep the night watch at {place} because the usual watchman had a fever and a long list of instructions. The old man pressed a paper into {name}'s hand and shuffled off before the light went. The instructions were short. Draw water from the well eight times. Never nine.",
     "The well stood in the yard, its stone rim worn smooth by years of palms. {name} read the paper twice. It gave no reason. Under the last line, the old man had scrawled in shaking pencil: \"It will ask politely.\"",
     "By {time}, {name} had settled in with a flask and a torch. The air smelled of wet stone. Somewhere below the rim, water shifted slowly, like something turning over in its sleep. {name} told themselves it was only the cold, and went to draw the first bucket."
    ]
   },
   {
    "title": "The Count",
    "entity": "Rising water",
    "p": [
     "Each bucket came up heavier than the last. The first four were ordinary: cold, clear, tasting of iron. {name} tipped them into the trough as the paper said and wiped numb fingers on a sleeve. By the fifth, the water carried a faint warmth, like a cup someone else had just held.",
     "At the seventh, {name} noticed the level. When the night began, the water had been a long drop down. Now the surface shone close enough that torchlight bounced back into {name}'s eyes. Nobody had pumped it up. Nothing had rained. It was simply rising to meet them.",
     "After the eighth bucket {name} stopped, set the rope down, and stepped back from the rim. The yard went quiet in a way that felt held. Then, from far below, soft and patient, a voice called a single word. \"More?\""
    ]
   },
   {
    "title": "It Asks Politely",
    "entity": "The voice in the well",
    "p": [
     "{name} did not answer. The voice asked again, closer, and kinder. \"Only one more. Please. We have been so thirsty.\" There were many throats in it, layered together, polite as guests. Every hair on {name}'s arms lifted. The torch beam trembled on the dark water.",
     "Then the rope began to move on its own. Hand over hand it slid across the pulley, the empty bucket dropping, striking stone, dropping again. {name} caught the rope to stop it and felt a tug from below, patient, not violent, the way someone tugs a sleeve to be noticed.",
     "Wet handprints appeared on the rim, one after another, small and large, fingers spread, as though many people were leaning up to look at {name}. None of them climbed. They only waited. Near {spot} the air turned so cold that {name}'s breath hung in front of them like a second face."
    ]
   },
   {
    "title": "Who the Well Remembers",
    "entity": "The thirsty ones",
    "p": [
     "Scratched into the inside of the trough, {name} found a long line of tally marks and, beneath them, a name and a date from long ago. Beside it were more, dozens, each a row of eight strokes and then a ninth stroke crossed out. Whoever kept the well had counted, year after year.",
     "The old man's paper had a second side. {name} turned it over. In the same shaking pencil: \"Long ago, a drought emptied the district. The ninth bucket was for those who walked here dying, and the well took them in, grateful and unfinished. They want to come up. They are not cruel. That is the danger.\"",
     "So that was the legend, half-told in every tea shop: a well that gave water to the thirsty. The truth was worse. It was keeping every one it had ever saved. The ninth bucket was a door, and the ones below had stood behind it for a hundred years."
    ]
   },
   {
    "title": "Hands on the Rim",
    "entity": "The saved, rising",
    "p": [
     "The water was at the lip now, black and trembling. {name} backed across the yard until the wall pressed cold against their shoulders. The voices were no longer asking. They murmured one word over and over, \"ninth\", like prayer, like a countdown nobody was brave enough to finish.",
     "One hand broke the surface, grey and wrinkled, and pressed flat to the stone. Then another. They did not grab or drag. They only lay there, palms up, begging for something to be placed in them. The rope lay coiled by {name}'s feet. The bucket hung over the dark, waiting.",
     "A dry whisper rose, close to {name}'s ear though nothing stood near. \"You are warm. You are alive. Pull us up, and we will be warm too.\" Down in the well, {name} saw faces turn upward, hundreds of them, hopeful, drowning on the wrong side of the water."
    ]
   },
   {
    "title": "The Ninth",
    "entity": "The ninth bucket",
    "p": [
     "The rope tightened by itself and the bucket swung over the rim, dripping, waiting. The first light had not yet touched the sky, and the night felt endless. {name}'s heart hammered. Every hand on the stone had turned, fingers curling toward {name}, so gently.",
     "It would be so easy to run for the gate and leave the well to its hunger. It would be easy to stand frozen and let the water crest the rim and flood the yard in silence. It would be easy, too, to lift the rope and say yes.",
     "\"Please,\" said all the voices at once, as the first grey began to stain the wall. \"Ninth. Ninth. Ninth.\" The rope lay across {name}'s palm, wet and strangely warm. The bucket knocked softly against the stone, asking. And {name} had to decide."
    ]
   }
  ],
  "endings": {
   "run": "{name} ran for the gate and did not stop until the road, the sun and a sleepy tea seller were all between them and {place}. The watchman found {name} there at dawn and only nodded. \"It always asks nine,\" he said. Then he held out his wrists, still grey with old wet handprints, one for every night he had refused.",
   "stay": "{name} held still, eyes shut, rope untouched, until the hands slid under one by one and the water fell away down the stone. At sunrise the well was a long dry drop again. But on the trough lay a fresh tally, eight strokes and a ninth left uncrossed, drying slowly, waiting for tomorrow's watch.",
   "answer": "{name} lifted the rope and said yes. The bucket rose heavy and slow, and a single drenched figure climbed over the rim, murmured thanks, and walked out through the gate into the dawn. Behind {name}, the water sank. Only later did {name} notice the new line scratched in the trough: their own name, and a tally of one."
  }
 },
 {
  "level": "scary",
  "title": "Don't Wave Back at {place}",
  "tagline": "Someone is waving from the far window.",
  "chapters": [
   {
    "title": "The Last Bus Had Gone",
    "entity": "The guard's warning",
    "p": [
     "The last bus had left without {name}, and the guard at {place} had shrugged and let them wait in the one lit corner until morning. The guard was a thin, weary person who did not like questions. By {time} the rest of {place} had sunk into a darkness so complete it felt solid.",
     "Before locking up, the guard pointed across the open dark to a high window on the far side. \"Sometimes someone waves from there,\" the guard said flatly, as if reading a timetable. \"Whatever you do, don't wave back.\" No explanation followed, and {name} did not ask.",
     "Then the guard was gone, and the quiet settled. {name} sat on a cold bench with a phone at four percent, watching the far window, telling themselves it was just a window. Dust drifted in the weak light near {spot}. Nothing moved. Nothing, for a long while."
    ]
   },
   {
    "title": "The Wave",
    "entity": "The figure at the window",
    "p": [
     "The window lit. Not with a bulb, but with a pale glow like old paper held up to the moon. A shape stood in it, tall, narrow, utterly still. {name} stopped breathing. Across all that distance there was no mistaking it: someone was looking straight at them.",
     "Then the arm rose. It lifted slowly and swung side to side, a long friendly wave, the kind given to a friend on a departing train. Warm. Patient. {name}'s own hand twitched upward before {name} could stop it. It was only manners, the oldest reflex there is.",
     "{name} pressed the hand flat against their knee and held it there. In the window the wave went on, unhurried, exactly the same each time, same arc, same pause. It did not tire. It did not blink. It simply waited for an answer, as though it had waited a very long time."
    ]
   },
   {
    "title": "Nearer Windows",
    "entity": "The waving figure",
    "p": [
     "When {name} looked away for a moment and looked back, the figure had moved. It now stood in a window on the near side of the open ground, two floors up, with the same pale glow and the same slow arm. Nothing had crossed the dark. It had simply been somewhere else.",
     "Again {name} stared at the phone, counted to ten, and looked up. Closer still. The wave never changed. Window by window the figure advanced along the walls, approaching without footsteps, and each pane lit only for as long as {name} watched it.",
     "Soon it stood in the window directly above the bench. {name} felt it before looking up: a cold weight pressing down, a slow current of air brushing the scalp near {spot}. The glow spilled over the ground like a pale hand spreading its fingers. Still it waved. Still it waited."
    ]
   },
   {
    "title": "What the Waving Meant",
    "entity": "The one who signals",
    "p": [
     "On the wall beside the bench, half hidden under peeling paint, {name} found a line scratched in a careful hand: \"The one at the window waved to warn us. We waved back and thought it kind.\" Beneath it a second line, rougher, added by someone frightened: \"Look at what it is looking past.\"",
     "The guard's rule suddenly sounded different. Not a warning about the thing in the window, but a rule about attention. Waving back meant looking up, and looking up meant turning your back on everything else. {name} felt the skin on their neck tighten.",
     "Because the figure's gaze was not fixed on {name}'s face. It was fixed a little above and behind, on the dark of the open ground at {name}'s back. The wave grew faster, more urgent, a signal flag in a storm. It was not greeting anyone. It was shouting, silently: behind you."
    ]
   },
   {
    "title": "Something Else in the Dark",
    "entity": "What stands behind {name}",
    "p": [
     "{name} sat rigid, not turning, listening. At first there was only the hush of the night. Then a soft sound: the long dry scrape of a bare foot dragged over stone, once, twice, so slowly it seemed afraid of disturbing the dark. It came from directly behind the bench.",
     "The wave above became frantic, both arms now, flailing in the window like someone drowning in air. The glow flickered. The cold at {name}'s back grew until the bench's iron arms burned against {name}'s palms. A smell drifted up, of damp earth and old rope, and something sweet beneath it.",
     "{name} understood what the figure had tried to tell every person who ever sat here. Whoever waved back looked up, and whoever looked up was no longer watching the dark that was walking toward them. The wave had never been a greeting. It was the last kindness of a witness who could not speak."
    ]
   },
   {
    "title": "One Raised Hand",
    "entity": "The thing behind {name}",
    "p": [
     "The scraping stopped, an arm's length behind {name}. Breath, if it was breath, brushed the back of {name}'s neck, cold as a cellar. Above, the figure had gone perfectly still, one hand raised and trembling, caught between a wave and a plea.",
     "{name} could not see what stood behind. {name} could not afford to look. Phone, flask, the whole comfortable weight of the ordinary world shrank to the narrow space between a window above and a darkness behind, and a hand that wanted, desperately, to move.",
     "The first grey tint of morning touched the far wall, still far away. The figure above held its hand high, waiting for {name}'s choice. The thing behind waited too. Neither breathed. And {name} had to decide what to do with a single raised hand."
    ]
   }
  ],
  "endings": {
   "run": "{name} bolted across the open ground toward the far building, the dark behind them rippling with something that ran too, silent and gaining. A door stood open. Three flights up, a bare room faced the bench, and in its window stood a chair. At dawn, looking down, {name} saw a figure on the bench far below, waving up, warm and patient. {name}'s arm rose without meaning to.",
   "stay": "{name} pinned both hands beneath their legs and stared at one point on the ground. The cold leaned close, considered, and slowly withdrew, scrape by scrape, into the dark. Above, the window dimmed and the raised hand lowered, almost like thanks. At dawn the guard glanced at the bench and said only, \"Most people wave.\" Around it, in the dust, ran a ring of bare footprints.",
   "answer": "{name} lifted a hand and waved, warm and slow and polite. The figure above flinched as if struck, and the cold behind {name} laughed, a dry gentle sound like paper tearing. Hands settled on {name}'s shoulders, almost kindly. At dawn the bench was empty. In the high window a new figure stood, arm swinging, waving frantically at the guard's back."
  }
 },
 {
  "level": "scary",
  "title": "The Swept Path at {place}",
  "tagline": "Walk only where the broom has been.",
  "chapters": [
   {
    "title": "Grey Floor, Clear Path",
    "entity": "The caretaker's ritual",
    "p": [
     "The caretaker at {place} worked in silence at dusk, sweeping fine grey ash across the whole long floor with a broom of dry reeds. {name}, waiting out a stalled night and a closed gate, watched the old man leave one narrow strip clean from the cot to the far door.",
     "\"Sleep on the cot,\" the caretaker said at last. \"Walk only on the path. If you must leave, walk only where the broom has been. Ash tells the truth about who walks here.\" The broom was propped against the wall, and then the caretaker was gone, lantern swinging, without another word.",
     "{name} lay down at {time}, boots on, uneasy. The ash lay perfect and pale, smooth as milk, with the single dark path running across it like a river. Near {spot} a draught stirred a thread of it. It settled again. The hall waited."
    ]
   },
   {
    "title": "The First Print",
    "entity": "Footprints in the ash",
    "p": [
     "A soft sound woke {name}: a dry whisper, like sand poured slowly into a bowl. Far down the hall, in the faint glow from a high window, a pale puff rose from the floor and fell. Then another, a stride beyond it.",
     "{name} sat up. A footprint had appeared in the ash, long and bare, toes spread, deep as if a heavy person had just stepped there. No one stood on it. A second print bloomed beside it in the same quiet puff of grey, and then a third.",
     "The prints were walking, slowly, along the edge of the room, never touching the clean path. They drew a long careful line toward the cot, unhurried, as though the walker knew exactly where {name} lay and had all the time in the world to arrive."
    ]
   },
   {
    "title": "Circling",
    "entity": "The unseen walker",
    "p": [
     "The prints reached the cot's end of the hall and stopped. Then they began again, curving, circling, a wide slow ring around {name}'s bed. Each print landed a little closer than the last. {name} could hear the faint crunch of ash, soft enough to be mistaken for {name}'s own heartbeat.",
     "The air chilled. Ash lifted from the floor in tiny threads and hung there, trembling, tracing a figure that was almost, but not quite, there: a tall, stooped silhouette with something long carried over its shoulder. It paused beside {name}'s head. {name} smelled old smoke and damp wood.",
     "Then the prints did something worse. They stepped onto the clean path. The first, a hand's breadth from the cot, left a scorched smudge on the bare stone. The walker was on the path now, between {name} and the only way out."
    ]
   },
   {
    "title": "The Fire in the Hall",
    "entity": "The Sweeper",
    "p": [
     "Under one leg of the cot {name} found a notebook with soot-edged pages. The first entry, copied again and again by different hands, read: \"In the fire, one person swept a clear line through the ash and smoke so the others could find the door. The Sweeper was last to follow it. It never reached the door.\"",
     "A later note, in a shakier hand: \"We sweep the line each dusk to honour the Sweeper. But it only sweeps for people leaving. If you lie on the path, or leave it, it takes that as a request.\" The last word was smudged. {name} read it three times, cold crawling up from the stone.",
     "So the story told about {place} was half true. The ghost was no monster, only a keeper of a path. But the ritual had never been about honour. It gave a ghost still sweeping through that fire one narrow way to the door, so it would not seek another."
    ]
   },
   {
    "title": "Closing the Line",
    "entity": "The path closing",
    "p": [
     "The ash began to move. Not blown, driven, in long grey tongues that flowed across the floor toward the clean path and covered it inch by inch. Whoever was sweeping was sweeping backwards, undoing the line. {name} sat with their feet drawn up, watching the way to the door narrow to a thread.",
     "Behind each advancing tongue came bare prints, two sets now, side by side, walking toward the cot. Ash drifted onto {name}'s boots, soft and warm, smelling of smoke. The broom by the wall had fallen, and its reeds glowed at the tips like embers.",
     "{name} understood the ritual at last. The path was never meant for the living. It was for the Sweeper, who carried one more person toward the door every night and never reached it itself. Tonight it had chosen {name} to carry. The clean strip was barely wider than {name}'s own two feet."
    ]
   },
   {
    "title": "The Last Clean Stone",
    "entity": "The Sweeper",
    "p": [
     "The figure stood at the head of the path, taller than a person, wrapped in grey, its face an absence of smoke. It held out the reed broom, handle first, with the polite stillness of someone passing a tool. Beyond it, the door glowed with the colour of a morning that had not yet come.",
     "{name} could leap from the cot and race for the door, across the ash, off the path, into whatever walked there. {name} could lie perfectly still and let the grey drift over their boots, their knees. Or {name} could take the broom.",
     "The ash reached the edge of the cot. The last stone of the path was a hand's width wide. The Sweeper did not move, did not speak. It only held the broom out across the dark, and waited, as it had waited every night since the fire, for someone to say yes."
    ]
   }
  ],
  "endings": {
   "run": "{name} leapt from the cot and tore across the ash, off the path, boots churning grey clouds through the dark. Something swept after them, silent and fast, and the door burst open under {name}'s shoulder into cold dawn. Outside, {name} looked back. The hall lay smooth and unmarked. Only {name}'s own prints led out of it, and beside them, a second set, bare, walking in step.",
   "stay": "{name} lay still while the ash settled over boots, knees and folded hands, until the hall was only grey and silence. The Sweeper bent close, studied {name} for a long time, and drifted away. At dawn the caretaker found {name} grey from hair to boots, and began, very gently, to sweep {name} clean. Between the cot and the door ran a path, newly swept, and no one had swept it.",
   "answer": "{name} took the broom. It was warm, and lighter than any reed. The figure bowed, and the ash parted. Together they swept the path to the door, and the Sweeper stepped across the sill into morning and dissolved into pale light. When {name} tried to follow, the doorway was only wall. The broom stayed in {name}'s hands. Dusk was a long way off, and the ash was already falling."
  }
 },
 {
  "level": "scary",
  "title": "Rule Three Is Torn Off at {place}",
  "tagline": "Two rules remain. The third was torn away.",
  "chapters": [
   {
    "title": "Two Rules and a Torn Edge",
    "entity": "The caretaker's note",
    "p": [
     "The note was pinned to a nail by the door of the watch room at {place}, and the caretaker, rushing to catch a ride, had not stayed to explain it. {name} had agreed to guard the place until morning, and the note was all the instruction there was.",
     "Rule one: set a cup of water on the table at dusk. Rule two: leave the chair by the table empty. Rule three began with a single capital letter, then the paper simply ended, torn off in a ragged line, as though someone had ripped it away in anger or in fear.",
     "{name} filled the cup, pushed the chair back from the table, and sat on an old trunk near {spot}. It was only a superstition, surely, a courtesy for the dead. But the torn edge kept drawing {name}'s eyes, white against the dark wood, like a mouth that had stopped mid-word."
    ]
   },
   {
    "title": "The Cup Is Lower",
    "entity": "The unseen guest",
    "p": [
     "By {time} the watch room had gone quiet except for the tick of cooling pipes. {name} glanced at the cup and froze. The water had dropped by a finger's width. No one had come in. The door was bolted. The surface trembled faintly, as though someone had just set it down.",
     "The chair scraped. It slid out from the table by itself, slowly, the way a polite stranger draws one back before sitting. There was a soft creak of old wood taking weight. The room fell so cold that {name}'s breath showed pale in the torchlight.",
     "{name} sat motionless on the trunk. Nothing was visible in the chair. But the cushion had a shallow dent in it now, and the cup rose a little from the table and tilted, and the water grew lower, sip by patient sip, like a thirst that had waited a very long time."
    ]
   },
   {
    "title": "A Guest Who Is Not Hungry",
    "entity": "The Late Guest",
    "p": [
     "The guest stayed. It drank and drank, and the cup never ran dry, because {name}, unable to look away, kept getting up to refill it with trembling hands. Each time {name} stepped closer, the cold deepened, and the smell of wet earth and rain-soaked cloth grew stronger.",
     "Wet prints crossed the floor from the bolted door to the chair, bare, narrow, a traveller's. They had dried at the edges into pale rings, as if they had walked here hundreds of times. A faint sound came from the chair: a tired, rattling breath, like someone who had walked far through weather.",
     "Then the cup was set down, gently, and a hand-shaped patch of damp bloomed on the tablecloth beside it, palm down, fingers spread, as if the guest were showing {name} that it meant no harm. That was somehow worse. {name} had never felt so thoroughly watched by something so polite."
    ]
   },
   {
    "title": "The Register of Refusals",
    "entity": "The unwelcome traveller",
    "p": [
     "In a drawer {name} found a register, its pages soft with damp. The first entry was ancient: \"A traveller came to the door in the storm and was refused. By morning it lay on the step.\" Below it, line after line: \"Water offered. Chair left. It sat. It left at dawn.\"",
     "The wording was always the same, as if each keeper copied the last. \"It asks only for a place at the table. We give it water and a seat for the night, because we refused it once. By dawn it goes. Do not ask more of it. See rule three.\" The page beyond was torn out.",
     "So the legend of {place} was half true. The place had refused a stranger once, and ever since had paid for that refusal with a cup of water and an empty chair. The guest was not a threat. It was a debt. And someone had torn out the one line that said how not to owe it more."
    ]
   },
   {
    "title": "What It Asked For",
    "entity": "The Late Guest",
    "p": [
     "Inside the lid of the trunk, scratched with a nail, {name} found the missing rule. It said only: \"Never tell it that it may stay.\" Underneath, in a different hand, someone had added: \"I did, once. Forgive me. It was so tired.\"",
     "Behind {name}, the chair creaked. A voice came out of the dark, hoarse and soft, a voice that had not spoken in a hundred years. \"Thank you for the water. It has been such a long walk. The door is always shut. May I rest a little? Only a little.\"",
     "The voice was not cruel. That was the horror. It was the voice of exhausted kindness, and every instinct {name} had been raised with, to be gracious, to say of course, to make a guest feel at home, rose in the throat like a swallowed word."
    ]
   },
   {
    "title": "May I?",
    "entity": "The Late Guest",
    "p": [
     "The cup rested empty on the table. The guest leaned toward {name}, and the cold came with it, so close that frost laced the edge of the cloth. \"I would not be any trouble,\" it said. \"I would only sit. I would only stay.\"",
     "The sky beyond the barred window was not yet grey. Hours remained of the night. {name} could run for the door, sit with lips shut and let the question hang, or say the three small words that politeness had taught every mouth.",
     "The guest waited, hands folded on the table in a gesture of perfect courtesy, a faint wet shine on its sleeves. No threat. No hurry. Only the smallest, tiredest hope in a voice that asked for nothing more. And {name} drew breath to give an answer."
    ]
   }
  ],
  "endings": {
   "run": "{name} unbolted the door and ran into the grey before dawn, down the road until the gate and the sleeping town were between {name} and {place}. The voice did not follow. But at home that evening {name} found a single cup of water on the kitchen table, half drunk, and the chair opposite pushed back, politely, as if for someone.",
   "stay": "{name} kept silent and still until the grey light reached the window. The guest sighed, patted the table once, almost fondly, and was gone. The caretaker returned at sunrise, looked at the chair and the full cup, and his face crumpled. \"You did not say it,\" he whispered. \"I did, once.\" In the corner behind him, something stood the way a shadow stands beside someone never alone.",
   "answer": "\"You may stay,\" said {name}. The cold lifted. The guest let out a sigh of such relief that the pipes sang. At dawn it had not risen. The caretaker found {name} sitting beside the full cup and said, almost gently, \"Now you keep the rules. All three. For as long as it stays.\" Rule three, it turned out, had never been a warning. It was a sentence."
  }
 },
 {
  "level": "scary",
  "title": "Answer It With a Lie at {place}",
  "tagline": "Truth draws it a step closer.",
  "chapters": [
   {
    "title": "A Question in the Dark",
    "entity": "The attendant's warning",
    "p": [
     "{name} had stayed late at {place}, sheltering from a sudden storm after the doors were meant to close, and the night attendant found {name} and sighed. \"You can stay,\" the attendant said. \"But if anything asks you a question tonight, answer it with a lie.\"",
     "{name} laughed, the way you laugh at a joke whose punchline you are waiting for. It never came. \"A true answer is an invitation,\" said the attendant, lifting a coat. \"It collects them. It has been collecting for a very long time.\" Then the attendant was gone.",
     "By {time} the storm had thinned to dripping. The corridors near {spot} were silent, and the dark pressed against the windows like a held breath. {name} found a chair and told themselves that lies were easy, and that it was probably just a tale to frighten students."
    ]
   },
   {
    "title": "Are You Cold?",
    "entity": "The Questioner",
    "p": [
     "A voice spoke out of the dark at the end of the hall, mild and curious, with the faint rustle of a page being turned. \"Are you cold?\" It was only a question. {name}, shivering, answered before thinking, and said the true thing aloud: \"Yes.\"",
     "The temperature dropped at once. Not gradually, but with a flinch, as if a window had opened onto winter. Frost feathered the glass beside {name}. The voice, pleased, said \"Thank you,\" and something shifted in the dark, one step nearer, a soft shoe on stone.",
     "{name} gripped the arms of the chair and understood the attendant's rule. Truth had weight here. Each honest word was a coin dropped into a waiting hand. Somewhere down the hall, a small, patient sound began: a pencil, scratching, writing something down."
    ]
   },
   {
    "title": "Lies Are Safe",
    "entity": "The Questioner",
    "p": [
     "\"Are you alone?\" the voice asked. {name} swallowed. \"No,\" came the lie, and the dark seemed to hesitate. The scratching stopped, as if a line had been crossed out. The step that had been coming did not come. {name} breathed. Lies, it seemed, kept it where it was.",
     "So {name} lied. \"Are you afraid?\" \"No.\" \"Do you want to leave?\" \"No.\" Each false word felt like laying a plank across a hole. The shape at the end of the hall, tall and thin and bent over a desk that was not there, grew restless. A pencil snapped.",
     "Then it changed the questions. \"What is your name?\" it asked, and {name} nearly gave it, honestly, helplessly, the way everyone answers that. The name stopped in {name}'s throat. A lie came instead. The hall inhaled, disappointed, and went on asking."
    ]
   },
   {
    "title": "The Inquiry",
    "entity": "The Witness",
    "p": [
     "Pinned in a glass case by the stairs, {name} found a yellowed page headed \"Findings of the Inquiry.\" One line was underlined by many hands: \"The witness's account could not be believed and was struck from the record.\" Below it, an unreadable signature and a stain like a spilled drink.",
     "The attendant's notes, on the back of a ticket, were shakier. \"It saw the gate shut with people behind it. It told the inquiry. They said it imagined it. It has asked every night since, to be believed. Tell it the truth and it keeps it. Tell it enough, and it will tell you its own.\"",
     "So the legend of {place}, as {name} had heard it, was half true. The Questioner was not collecting truths to steal them. It was collecting them to learn what one felt like: a thing said and trusted. It had never been given one. And every truth drew it nearer to its own telling."
    ]
   },
   {
    "title": "Step by Step",
    "entity": "The Witness",
    "p": [
     "{name} kept lying, smoothly, steadily, but the questions grew sharper. \"Did you hear the gate?\" \"Did you hear them knocking?\" Each question was a hand held out. {name} could hear the knocking now: faint, dull, on the far side of something heavy, going on and on.",
     "The voice was no longer in the hall. It was in the air beside {name}'s ear, a breath of old paper and iron. \"I only want one person to believe me,\" it said, almost to itself. The lie had become nearly impossible to hold, because the knocking was real.",
     "{name} tried to say \"No,\" and found that the word would not leave. It came out as a small, broken \"Yes.\" The dark closed in a single step. The chair legs scraped. A pale hand, long-fingered and ink-stained, rested on the chair's back, and the pencil began to write again."
    ]
   },
   {
    "title": "Do You Believe Me?",
    "entity": "The Witness",
    "p": [
     "A figure stood over {name}, thin as a coat on a hook, its face a smooth blank where eyes ought to be. It held a ledger open against its chest. Its voice, when it came, was a young voice and an old one, together. \"Do you believe me?\" it asked.",
     "It was the only question that mattered. Tell it the truth, and it would close in. Lie, and it would learn it was alone again. Stay silent, and the pencil would hover. Or {name} could flee across the dark hall, toward doors and the knocking that grew louder.",
     "The storm had faded. Dawn was a rumour at the glass. The Witness waited with the patience of the lost, ledger open, and {name} had to choose between the truth, a lie, and silence, before the first pale light touched the floor."
    ]
   }
  ],
  "endings": {
   "run": "{name} fled for the doors and out into the wet grey morning. Behind, the voice asked a gentle question into the empty hall, and the hall answered with silence. All the way home, strangers on the pavement turned as {name} passed and asked, in kind, curious voices, \"Do you believe me?\" {name} learned to say \"No\" to every one.",
   "stay": "{name} said nothing and held its gaze, still as stone. The Witness waited, and waited, then slowly closed the ledger. It laid one cold hand on {name}'s shoulder, almost respectfully, and vanished at first light. The attendant found {name} at dawn, and the ledger on the chair. The last line was {name}'s name, and beside it, in fresh ink: \"Undecided. Will return.\"",
   "answer": "\"Yes,\" said {name}, and meant it. The Witness let out a long breath like a door opening. The knocking stopped. In the hall, fourteen pale figures stepped forward and filed out into the grey light, each murmuring thanks. The last one paused. \"Now you have heard it,\" it said. \"Someone must go on saying it.\" The ledger lay open on {name}'s lap, waiting."
  }
 },
 {
  "level": "scary",
  "title": "The Echo Gives Directions at {place}",
  "tagline": "It knows the way. It knows yours.",
  "chapters": [
   {
    "title": "Clap Once",
    "entity": "The caretaker's advice",
    "p": [
     "When the power failed across {place}, {name} was far from the exit, with a dying phone and an old caretaker who appeared out of the dark holding a hooded torch. \"Clap once,\" the caretaker said. \"Listen once. Whatever it says, don't follow.\" Then the torch was gone.",
     "{name} stood in the corridor near {spot}, the dark so thick it seemed to have texture. The advice made no sense. Then {name} noticed how strange the quiet was. Every footstep returned, and returned again, as if the walls were collecting each sound in order to keep it.",
     "Lost and a little desperate, {name} clapped once, quick and sharp. The sound rolled away down the dark. It did not come back the way a clap does. It came back slowly, shaped, with something inside it, like a letter folded in an envelope."
    ]
   },
   {
    "title": "The Echo Speaks",
    "entity": "The Echo",
    "p": [
     "\"Left,\" said the echo, in {name}'s own voice, but thinned, as if spoken by someone at the far end of a long pipe. \"Left. Then the second archway. Then down.\" {name} stood very still, the hair rising along their arms.",
     "It was a perfectly ordinary instruction. That was what made {name}'s stomach lurch. It was calm. Practised. A voice reciting a route it had recited a thousand times, in the tone of someone who had repeated the same words so long they had lost all hope of being heard.",
     "Following instructions in the dark was easy to want. {name} took one step left. The echo of that step arrived at once, from the wrong direction, from ahead, as though the dark had already known it and had been waiting politely. {name} stopped."
    ]
   },
   {
    "title": "Directions to Nowhere",
    "entity": "The Echo",
    "p": [
     "{name} tried it again. Clapped. Waited. \"Right,\" said the echo. \"Past the cold wall. Straight, straight, don't stop.\" Whoever spoke had been through this passage before, certain, calm. {name} noticed, with creeping horror, that the directions did not lead outward. They led deeper.",
     "{name} shouted a question into the dark: \"Who are you?\" The echo came back late, as it always did. But instead of the words {name} had said, it said: \"Turn left. You are nearly there.\" The voice had changed. It was breathless now, as if running.",
     "The cold wall was real. {name} found it with trembling fingers, wet with condensation, and ahead the passage narrowed, sloping gently down. Every instruction, {name} realised, came a moment before the thing it described. The echo was not remembering the way. It was predicting it."
    ]
   },
   {
    "title": "Everyone Who Followed",
    "entity": "The Many Echoes",
    "p": [
     "At a bend, {name} found scraped into the plaster at shoulder height a long list of directions, in many hands: \"left, second arch, down, straight.\" Beside each, a different date. The earliest was almost illegible. The latest, in fresh chalk, was today's.",
     "Beneath the list, someone had written a warning in thick capitals: \"IT IS NOT THE ECHO OF THE PLACE. IT IS THE ECHO OF EVERYONE WHO EVER FOLLOWED IT. IT KNOWS THE WAY BECAUSE THEY TOOK IT. NONE CAME BACK TO TELL US WHAT IS AT THE END.\"",
     "So the legend of {place} was half true. The echo really did know a way. But it was not a way out. It was the way each lost visitor had walked, every one calling the route back to the next in the hope of company. {name} understood: the echo was an invitation."
    ]
   },
   {
    "title": "Ahead of Me",
    "entity": "The Echo Ahead",
    "p": [
     "{name} stood in the passage and listened. The echo was no longer speaking in anyone else's voice. It had {name}'s voice again, and it said, \"Step over the sill. Don't look at the floor.\" A moment later {name}'s foot found a low stone sill, exactly where the voice had promised.",
     "Every instruction the echo spoke was something {name} had not yet done and was now about to do. {name} clenched every muscle to stop moving and found they were walking anyway, one careful step at a time, following their own voice a second ahead of their own footsteps.",
     "\"Stop,\" said the echo at last, in a whisper so close it felt like lips at {name}'s ear. \"Stop here. Do not turn round.\" Behind {name}, cold and certain, something exhaled, long and slow, in the same rhythm as {name}'s own breathing."
    ]
   },
   {
    "title": "Do Not Turn Round",
    "entity": "What waits at the end",
    "p": [
     "{name} stood at the exact place the echo had named, one hand flat on the damp wall. The passage behind was silent. The passage ahead glowed faintly, a dim grey that might have been morning or might have been something else.",
     "The echo's voice came again, softer, almost kind. \"It is only me. I only want to be seen once.\" It was {name}'s own voice. It was behind {name}, close enough to touch, and it was waiting for {name} to do exactly what it asked, or exactly what it forbade.",
     "{name} could run, straight toward the grey, with the echo's footsteps chasing. {name} could stay perfectly still and let the one behind pass or press close. Or {name} could answer: say something aloud, and turn. The dark held its breath, waiting for {name} to speak."
    ]
   }
  ],
  "endings": {
   "run": "{name} bolted straight for the grey light, stumbling through a low doorway into cold pale morning and a startled guard at the gate. Nothing followed. But for weeks afterwards, every sound {name} made came back a heartbeat early, a cough, a laugh, a footstep, arriving from somewhere ahead in the same calm, patient voice.",
   "stay": "{name} held absolutely still, eyes on the faint glow, while something slow and cold shuffled to stand beside them, so close its breath fogged the wall. It stood there until the grey turned gold. Then it stepped away. The caretaker found {name} at dawn, rigid, and beside {name}, in fresh chalk at shoulder height, a new line of directions, in {name}'s handwriting, ending with today's date.",
   "answer": "\"Who are you?\" {name} said, and turned. The one behind wore {name}'s face, pale and tired, one finger raised to its lips. It smiled, kindly, sorrowfully, and pointed ahead toward the dawn. Then it was gone. {name} walked out alone into the morning, and could never afterwards be certain which of the two of them had walked out, and which had stayed behind to call the way."
  }
 },
 {
  "level": "scary",
  "title": "The Salt Line at {place}",
  "tagline": "The line keeps something in. Or out.",
  "chapters": [
   {
    "title": "A Chore for Sundown",
    "entity": "The Keeper's Note",
    "p": [
     "The note had been taped inside the door of {place}, written in a shaky, careful hand. Pour the salt line across the threshold at sundown. Pour it thick. Do not sweep it, do not step on it, and above all, do not let it break before dawn.",
     "{name} had laughed at it at dusk, and then poured the line anyway, because the tin sat so conspicuously beside {spot} and the handwriting was so earnest. A neat white ridge now ran across the doorway, glinting in the lamplight like frost.",
     "Hours later, at {time}, {name} sat awake in the quiet, listening to the ordinary creaks of the old walls. The salt tin was half empty. The silence had a held-breath quality, as though the whole place were waiting for something to try the door."
    ]
   },
   {
    "title": "Footsteps Stop at the Threshold",
    "entity": "The Pacing Thing",
    "p": [
     "Outside, gravel crunched. Slow footsteps approached the door, steady and unhurried, and stopped on the far side of the salt. {name} held their breath. Nothing knocked. Nothing spoke. The footsteps simply stood there, as if reading a sign.",
     "Then they began to pace, left to right along the threshold, back and forth, exactly the width of the doorway. Each time they reached the edge of the line, they paused, and a faint hiss came from the grains, like water dropped on a hot pan.",
     "{name} crept to the door and bent to the keyhole. There was no eye on the other side, no face. Only a cold, grey, silent pressure, like the night had been pressed thin and was leaning with all its weight against the wood."
    ]
   },
   {
    "title": "Let Me In",
    "entity": "The Voice at the Door",
    "p": [
     "\"It's cold,\" said a voice from beyond the door, soft as an old woman and just as tired. \"Sweep the line, child. It's only me. I've been out here so long.\" The words slid under the wood like a draught, familiar, almost kind.",
     "{name} recognised it from the note, the same careful phrasing. It was the keeper of {place}, the one who had poured this line for years. The voice began to weep, quietly, patiently, the way someone does when they have wept at the same door many times before.",
     "From somewhere deep behind {name}, below the floorboards near {spot}, came a second sound: a slow, deliberate scrape, like a fingernail drawn across a stone. It stopped when the voice stopped. It started again as soon as {name} took a step toward the salt."
    ]
   },
   {
    "title": "Whom the Line Is For",
    "entity": "The Locked-Out Keeper",
    "p": [
     "In the keeper's own ledger, wedged behind the salt tin, {name} found the truth in neat columns. Long ago, something had been sealed beneath {place}, bricked up and forgotten. It slept lightly. It woke at night. And the only thing it feared was salt.",
     "The keeper had drawn the line to hold it down, every dusk for decades. But the line had no sense of friend or foe. On the night the keeper died, the ghost came home, and found itself shut out by its own careful work, forever pacing the edge of a barrier it had made.",
     "The ledger ended on a smudged line, written in a failing hand: If I come to the door, do not believe me. If I come to the door, believe me. I cannot tell any more which of us I am. The scraping beneath the floor grew louder."
    ]
   },
   {
    "title": "A Grain at a Time",
    "entity": "The Sleeper Below",
    "p": [
     "The floor near {spot} began to bulge. The boards lifted a finger's width and settled, lifted and settled, like the slow breathing of something huge and patient. Fine dust sifted down from the ceiling, and the salt along the threshold crackled, as if under strain.",
     "Outside, the keeper's voice rose in a whisper that was almost a wail. \"Sweep it now, it's waking, I can hold it, I can. Only let me in.\" The sound of weeping grew sharper, more frantic. Whatever was pushing at the floor answered it with a long, low chuckle.",
     "{name} looked from the thin white line to the heaving boards, and back again. One of them was lying. Perhaps both. A single grain of salt rolled slowly out of the line and fell dark on the floorboards, and the whole room seemed to lean."
    ]
   },
   {
    "title": "Which Side of the Line",
    "entity": "The Two Voices",
    "p": [
     "The pressure doubled. The voice behind the door said, again and again, \"Please.\" The voice beneath the floor said nothing at all, which was far worse. A crack split the boards near {spot}, thin and black, and out of it came the smell of cold stone.",
     "The salt line shivered. In the lantern light, {name} saw the first gap form, just a hand's breadth, as grains crawled away from the doorway on their own, toward the wall. Whichever way the line broke, something would cross it. {place} held its breath.",
     "Dawn was still far off. {name} could leap the line and run into the dark with the keeper's hand around theirs, stand motionless in the middle and trust the salt to hold, or answer, and speak to the one who had begged to be let in."
    ]
   }
  ],
  "endings": {
   "run": "{name} jumped the line and ran, and a cold hand closed around theirs, gentle and almost grateful. Behind them the house gave one long, furious sigh. At dawn {name} stood alone in the road with salt in both shoes, and the faint, lasting feeling of a hand that never quite let go.",
   "stay": "{name} stood in the centre of the line and poured the last salt in a shaking ring around their feet. The scraping and the weeping both faded at dawn. By morning the tin was empty. That evening, without quite deciding to, {name} bought a new one, and told themselves it was only for tonight.",
   "answer": "\"I believe you,\" said {name}, and swept a gap in the salt. The keeper stepped across the threshold, silent and small, and walked straight to the cracked boards. A low song rose from the floor. By sunrise the crack had closed, and a single fresh line of salt lay across the doorway, glowing faintly."
  }
 },
 {
  "level": "scary",
  "title": "The Hour-Bell of {place}",
  "tagline": "Someone has stopped telling the dead the time.",
  "chapters": [
   {
    "title": "A Rope Left Hanging",
    "entity": "The Old Bell",
    "p": [
     "An iron bell hung in the tower above {place}, and the oldest rule there was simple: ring it once for each hour, from dusk till dawn, never skip one. {name} had been told this cheerfully, as a joke, and then left to take the shift.",
     "So {name} sat beside the long grey rope near {spot}, awake and bored, checking the time at {time}. The bell's voice, when it came, was enormous and strange, a sound that seemed to travel outwards through the dark and not quite come back.",
     "After the toll, a hush followed, thicker than any silence {name} had known. It was the hush of a very large room full of people who had all stopped talking at once. {name} gripped the rope and told themselves that was ridiculous."
    ]
   },
   {
    "title": "The Hour Goes Missing",
    "entity": "Lost Hour",
    "p": [
     "{name} glanced at their watch, and frowned. The hands had not moved. They checked their phone, which showed the same time as before, frozen, the screen cool and indifferent. The bell tower clock, high above {place}, had also stopped.",
     "Yet the night felt as though it were sliding forward without them. From across {place} came faint sounds, the clink of cups, the murmur of a crowd, a bright thread of music from an instrument {name} could not name. A party, far off and unseen.",
     "{name} went to the stair window and looked down. Every window of the buildings across the courtyard glowed gold. Shapes moved behind the glass, dancing, bowing, pouring drinks. Not one of them cast a shadow on the ground. Not one made a footprint."
    ]
   },
   {
    "title": "The Festival That Never Ended",
    "entity": "The Revellers",
    "p": [
     "{name} crept down the tower steps and out into the courtyard. Lanterns hung everywhere, and under them walked people in old-fashioned clothes, laughing, singing, reaching for each other. When {name} passed, they looked up with warm, delighted, vacant faces.",
     "\"Is it still the same night?\" a woman asked kindly, touching {name}'s sleeve. Her fingers were cold as river-stone. \"We've been waiting so long for the bell. We lost count.\" Behind her, hundreds of faces turned to {name} with a single bright hope.",
     "{name} looked past them to {spot}. Something lay at its base, a heap of broken timber and a rusted clapper, long since fallen. The bell in the tower had been silent for a very long time. Whatever had rung tonight had not been the bell."
    ]
   },
   {
    "title": "The Ringer's Last Night",
    "entity": "The Hourless Ringer",
    "p": [
     "A lantern-keeper told {name} the story in a patient, fading voice. A great feast once filled {place}, a wedding night with a thousand guests. The bell was rung hourly, so the visitors could say their farewells before the roads closed. Then a flood came, in the small hours.",
     "The ringer stayed at the rope, tolling and tolling, until the waters rose to the tower and the rope fell slack. Every guest had died not knowing it. For lack of the bell, they never learned how late it was, and they could not leave a night that never ended.",
     "Since then, whenever {place} has a keeper, the keeper rings the hours, and the dead hear it and remember a little more each time. Tonight, no one had rung it for days. The revellers had been dancing, smiling, losing themselves, and growing hungry for company."
    ]
   },
   {
    "title": "The Count Resumes",
    "entity": "The Revellers",
    "p": [
     "A cold crowd now pressed around {name}, gentle but thick. They smelled of wet flowers and lamp smoke. Every face was a question. Warm hands plucked at {name}'s sleeves, pulling toward the dancing, toward a seat at the long table with an empty cup waiting.",
     "\"Stay for one dance,\" they murmured, in a hundred soft voices. \"One hour. Just one.\" And {name} realised that a living guest meant the night could go on. A fresh heartbeat could keep the clocks quiet. They were not cruel. They were only desperate for morning to stop.",
     "Above them, the tower waited. The old rope swung gently, though there was no wind. The next hour was close, and with it, a chance to ring. But the crowd had started to close ranks around {name}, and the music was growing louder and louder."
    ]
   },
   {
    "title": "One Toll Away",
    "entity": "The Hourless Ringer",
    "p": [
     "At the foot of the tower stairs stood the ringer itself, a tall, stooped shadow in a drenched coat, one hand reaching out, one palm open. It had stood there for hundreds of nights, and could not lift the rope alone. It only needed a living hand.",
     "The crowd's smiles faded a little. Somewhere inside {place}, an unseen clock began to tick, hesitant, coughing back to life. The cups on the long table rattled. A thousand heads turned together, listening, afraid of the one sound that would end their night.",
     "{name} had a moment, no more. Run from the courtyard and leave the hour unrung, stand still among the dancers and let the night keep going, or climb to the rope and answer the ringer's long, silent plea."
    ]
   }
  ],
  "endings": {
   "run": "{name} sprinted through the gate as the music swelled behind them. The lanterns went out one by one. At dawn the road was empty, and {name}'s watch was running again, but eight hours slow, and a faint party, bright and endless, could be heard on every quiet night afterwards.",
   "stay": "{name} stood very still among the dancers, and the night folded around them, warm and endless. When light finally broke, the courtyard was empty and the cups were dry. {name}'s hair was white at the temples. Every clock in {place} read the same hour, and nobody could say how long {name} had stood there.",
   "answer": "{name} climbed the stair and seized the rope. The bell tolled, and its voice rolled out across the courtyard, ending the night. The dancers looked at each other, and understood, and smiled in relief. One by one they thinned into the dawn. The ringer bowed, and last of all, lowered the rope."
  }
 },
 {
  "level": "extreme",
  "title": "The Roommate Nobody Remembers",
  "tagline": "The second bed was never empty.",
  "chapters": [
   {
    "title": "Two Beds, One Name",
    "entity": "Forgotten occupant",
    "p": [
     "{name} could not sleep at {place}. Everyone else had gone home for the break, and the quiet had a pressure to it. At {time}, {name} noticed a second bed against the far wall, neatly made, with a folded grey blanket.",
     "It struck {name} as odd that they had never wondered about that bed before. It was so obviously there. A desk stood beside it, with a lamp, a stack of books, and a pencil sharpened to a perfect point.",
     "{name} lived alone. Everyone knew that. The records, the keys and the schedule all said so. Yet the pencil shavings on the desk were fresh, and {name} had the distinct, creeping sense of having just been interrupted."
    ]
   },
   {
    "title": "The Humming",
    "entity": "Forgotten occupant",
    "p": [
     "Someone was humming softly near {spot}. It was a lullaby-slow tune, three notes rising and one falling, never finishing. {name} knew it. That was the awful part. {name} could not remember learning it, yet every note was a familiar ache.",
     "{name} messaged a friend, \"Did I ever have a roommate at {place}?\" The reply came fast. \"No. Why?\" Then, a second later, \"Who is that behind you in your profile photo?\" {name} opened the photo. A pale blur stood at the edge.",
     "The humming stopped. Across the room the second bed creaked, the way a mattress creaks when someone sits on its edge and watches a sleeper. {name} lay rigid and did not look. Something exhaled, close and soft, near {name}'s ear."
    ]
   },
   {
    "title": "Names Wearing Off",
    "entity": "Erased roommate",
    "p": [
     "{name} turned on the lamp. A name was scratched into the underside of the second desk, but the letters had been rubbed away until only a groove remained. {name} pressed a fingertip into it and felt their own pulse jump, wrong, as if the groove knew them.",
     "Pinned inside a wardrobe were notes in a handwriting {name} slowly realised was theirs. \"Remember her.\" \"Remember him.\" The pronouns were crossed out, then crossed out again. \"Remember them.\" The last note said only, \"You already forgot once.\"",
     "Photos fell from a shelf. Every one showed {name} laughing beside a figure whose face was smeared as if wiped with a thumb. Dates ran back years. Someone had been in all of them. Someone had been loved, and then erased."
    ]
   },
   {
    "title": "The Slow Subtraction",
    "entity": "Erased roommate",
    "p": [
     "A voice spoke from the second bed, dry as paper. \"Four hundred nights I sat here. You stopped saying goodnight. Then you stopped seeing me. Then the college stopped writing my name. I think you did it on purpose, {name}.\"",
     "{name} remembered, with a horrible slow tilt, an argument at {place}. A promise broken. A door slammed on someone who then sat on the bed for a very long time, until the bed was simply a bed and the person was simply nobody.",
     "\"I've been practising being you,\" the voice added, closer now. \"Your laugh. Your pen grip. Because you're the only one who still keeps a place for me. If I become you, they'll have to remember me.\" The lamp flickered in a pattern of three."
    ]
   },
   {
    "title": "Goodnight",
    "entity": "The Roommate",
    "p": [
     "The grey blanket slid from the bed. Beneath it lay an impression in the mattress, deep, person-shaped, and slowly refilling with a body made of the same grey as old dust. It had {name}'s posture. It sat up exactly as {name} sat up.",
     "At {time}, the figure stood and crossed to {spot}, stopping where {name}'s own shadow ought to fall. The shadows overlapped. For one dizzying second {name} could not feel which pair of lungs belonged to whom.",
     "Every mirror in {place} showed the second bed occupied. Every photo on every phone now showed a grey figure and an empty space where {name} had been. The room was filling with a quiet, heavy tenderness. It was the most frightening feeling yet."
    ]
   },
   {
    "title": "Say It or Don't",
    "entity": "The Roommate",
    "p": [
     "The figure stood an arm's length away, wearing {name}'s own sleep shirt. It said softly, \"Say goodnight. Just say it. Or leave and let me have the name, the room, the life. Or lie still, and I'll learn you slowly, and you'll never know.\"",
     "{name} felt the room tilt on a single word. Behind the figure, the old desk groove glowed faintly with a name that was nearly readable. The humming began again, three notes rising and one falling, and {name}'s mouth began to hum along.",
     "Outside, a bird tested the first grey hint of morning. {name} had only moments left to decide. {name} could RUN from {place} and the grey one, STAY STILL and be studied, or ANSWER the oldest unanswered goodnight."
    ]
   }
  ],
  "endings": {
   "run": "{name} fled into dawn and told everyone about the roommate. No one believed it, and the records agreed. Weeks later, {name} found a second toothbrush in their new room, bristles damp. Every photo of {name} had a pale blur at the edge. And the humming now followed {name}, one note at a time, never finishing.",
   "stay": "{name} lay still while the grey figure sat on the bed edge and watched until morning, learning breath by breath. At sunrise the second bed was gone and the desk was bare. Every friend who spoke to {name} afterwards remarked, smiling, how much more present they seemed. {name} could not remember saying a single word.",
   "answer": "\"Goodnight,\" {name} whispered. The figure wept with relief, and the groove on the desk filled with a name, finally readable. By morning the whole college remembered a roommate called by that name. They remembered no {name} at all. In the second bed, someone smiled and tidied the blanket."
  }
 },
 {
  "level": "extreme",
  "title": "The Photograph Is Healing",
  "tagline": "Someone is slowly replacing you.",
  "chapters": [
   {
    "title": "The Group Photo",
    "entity": "Substitute face",
    "p": [
     "{name} could not sleep at {place}. At {time}, scrolling through old photos on a phone, {name} stopped at a group picture from the first week. Everyone smiled. {name} stood in the middle, arm round a friend. Something about the picture was off.",
     "{name} zoomed in. The face in the middle was close to {name}'s own, but the eyes sat a fraction too wide. The smile was a fraction too patient. It looked like someone's careful drawing of {name}, done from a description.",
     "A smell drifted in, sharp and sour, like vinegar and old chemicals. {name} sniffed the phone. Nothing. But the smell came from {spot}, thick as a darkroom, and the picture on the screen felt faintly damp under {name}'s thumb."
    ]
   },
   {
    "title": "Developing",
    "entity": "Substitute face",
    "p": [
     "Scrolling further, {name} found it worse. In every photo, someone stood in {name}'s place, never quite the same person twice, as if the face were being refined with each attempt. In older pictures it was a smudge. In recent ones it was nearly {name}.",
     "{name} checked the printed pictures pinned near {spot}. Same. A neat row of faces, all {name}-shaped, all slightly wrong. A pin had been pushed straight through one pair of eyes, and it was {name}'s own pin, from {name}'s own desk.",
     "The smell thickened. Something dripped steadily in the dark. {name} realised the photos were not being edited. They were being developed. Something unseen was slowly bringing a person into focus, one picture at a time, using {name} as the negative."
    ]
   },
   {
    "title": "The Darkroom Behind the Wall",
    "entity": "The Substitute",
    "p": [
     "{name} followed the dripping to a narrow door behind {spot} that had no business existing. A red bulb burned inside. Trays of liquid stood on shelves, and strips of film hung on lines, each frame showing a figure slowly turning into {name}.",
     "On the workbench lay an old camera and a card. \"Missing: photographer's assistant, last seen at {place}. Was last seen being photographed.\" The date was decades ago. A faded photo of the assistant showed a stranger, thin, smiling, hopeful.",
     "They had been left out of every picture, then forgotten. {name} understood the want, and it was small and sorrowful. Someone who had never been in a photograph had learned they could be, if they became someone who already was."
    ]
   },
   {
    "title": "Exposure",
    "entity": "The Substitute",
    "p": [
     "A flash went off in the dark. The whole of {place} turned white, and {name} saw, in the afterimage, a figure standing very near. It was nearly {name}. Nearly. The ears were wrong. The way it stood on one foot was wrong.",
     "Every phone in the building buzzed at once. {name}'s screen filled with new photos, taken seconds earlier, from angles {name} could not have seen. In each, {name} was blurred, ghostlike, half transparent, while the figure beside them stood sharp and solid.",
     "\"Hold still,\" a voice said, kind and polite, from the flash's afterglow. \"I'm nearly finished. The longer you hold, the clearer I get.\" At {time}, {name} looked down and saw their own hand fading, grain by grain, like an overexposed print."
    ]
   },
   {
    "title": "Fixing the Image",
    "entity": "The Substitute",
    "p": [
     "The smell of vinegar burned {name}'s throat. The figure stepped toward {name} through the red dark, its face finally sharp. It had {name}'s jaw, {name}'s dimple, {name}'s tired eyes. Only its smile was still unfinished.",
     "\"I haven't got the mouth right,\" it said, in a tone close to pleading. \"I never smiled in a photo before. Show me how you do it.\" {name} found their own mouth already moving, offering up a smile for a camera that was not there.",
     "The unfinished face held up a hand and gently framed {name}'s face with its fingers, like a lens. Something clicked, a shutter, a very tiny sound. Outside {place}, the first grey haze of dawn crept into the room."
    ]
   },
   {
    "title": "Last Frame",
    "entity": "The Substitute",
    "p": [
     "One shot left. The camera rose between the figure's hands. {name} could feel the picture waiting to be taken, a final frame to lock in who would be seen in the morning, and who would remain a smudge at the edge of every wall.",
     "The substitute smiled at last, a perfect copy of {name}'s smile. It was terrifying how much it looked like someone who deserved to live. {name} stood on the thin line between exposure and erasure, shutter half pressed.",
     "{name} could RUN from {place} before the shutter fell. {name} could STAY STILL and be photographed, as asked. Or {name} could ANSWER, and speak the one word the faded assistant had waited decades to hear. The red light buzzed."
    ]
   }
  ],
  "endings": {
   "run": "{name} burst out of {place} into dawn and ran through the waking campus. Every phone camera that turned toward {name} showed only a pale smear. At the gate, {name}'s friends walked past without a glance, chatting happily with a smiling student who looked exactly right. The shutter clicked, somewhere, softly.",
   "stay": "{name} held still and smiled. The shutter fell. In the morning photo, {name} looked sharper than ever, a perfect, contented smile. But it was not {name} who smiled. The real {name} lingered as a smudge at the edge of every picture, hands pressed to the glass of the frame, mouthing a name nobody could read.",
   "answer": "\"I see you,\" said {name} quietly. The assistant wept, and the shutter never fell. At dawn the darkroom was gone. Weeks later, group photos of {place} showed one extra smiling stranger at {name}'s shoulder, always a little nearer, always holding a camera, whispering each time, \"Hold still. Let me keep you.\""
  }
 },
 {
  "level": "extreme",
  "title": "Habits of the Dead",
  "tagline": "It learned every little thing you do.",
  "chapters": [
   {
    "title": "The Chewed Pen",
    "entity": "Habit thief",
    "p": [
     "{name} was alone at {place}, finishing work late. At {time}, a faint tapping started in the next room. Tap, pause, tap tap. It was a rhythm {name} knew, because {name} tapped it on desks without noticing, every day.",
     "{name} went to look. On a desk near {spot} lay a pen with a chewed cap, the plastic bitten into small, familiar crescents. {name}'s own pen sat in {name}'s pocket. They were identical, down to the tooth marks.",
     "The pen was still wet. {name} dropped it. Behind {name}, someone cracked their knuckles in the exact order {name} always did. Thumb, index, middle. A small, intimate sound. Not an echo. A rehearsal."
    ]
   },
   {
    "title": "Little Things",
    "entity": "Habit thief",
    "p": [
     "Wherever {name} walked in {place}, small things were repeated just behind. A sleeve tugged. A sigh at the same point of every sentence. A cough that {name} had trained out of themselves a year ago, now returning, cold and delayed, from empty rooms.",
     "{name} sat to think, and heard a chair scrape somewhere near {spot}. Whoever sat there crossed their legs at the ankle, the way {name} did. Hummed the same fragment of nothing, the way {name} did. Left the same half-cup of tea, cooling.",
     "None of it was imitation. Imitation was never this exact. This was a lifetime of {name}'s tics, collected carefully and worn like a coat. Whatever it was had been following {name} for years, patiently, gathering them one by one."
    ]
   },
   {
    "title": "Who Taught Whom",
    "entity": "The Apprentice",
    "p": [
     "At {time}, {name} found a notebook under a loose floor tile. It was filled with observations in a neat, dead hand. \"Bites the pen on the left. Says sorry too often. Stirs the tea three times, clockwise. Hates being watched.\" Dates ran across years.",
     "The pages grew more frantic toward the end. \"I have eleven of the habits now. I almost passed in the corridor today. Someone nodded at me. They said {name}'s name. I said yes. I said yes.\" Then, smeared and underlined, \"I felt alive.\"",
     "The last entry was dated today. \"I need only the way they laugh. Then I can stay.\" {name} felt a dreadful hush settle. It would have to be heard laughing. And {name} had not laughed in a very long time."
    ]
   },
   {
    "title": "The One Who Never Was",
    "entity": "The Apprentice",
    "p": [
     "Somewhere in {place}, a door shut gently. A soft voice murmured near {spot}, practising. \"Ha. Ha-ha. No, softer.\" It sounded like someone trying out a smile for a mirror, careful and lonely, with a faint, wet breath of effort.",
     "The notebook's first page held a name, and a line. \"Died here before I finished becoming anyone. I never had habits. I never had a self. I watched {name} and I thought, that is how a person is made.\" The letters leaned, thin as a spider's leg.",
     "It was not cruel. {name} understood that, and the understanding was worse. It simply wished, with its whole unfinished self, to be somebody. It had decided {name} was the best pattern it had ever seen, and it was nearly done."
    ]
   },
   {
    "title": "Almost Me",
    "entity": "Almost {name}",
    "p": [
     "The figure at the end of the corridor looked a lot like {name}. Same stoop, same tilt, same sleeve tug. Its face was a pale gap with features pencilled in. At {time} it raised a chewed pen to its mouth, and {name}'s own hand rose too.",
     "{name} tried to hold their hand down. The habit-thief watched with polite interest, then copied the hold, the fight, the clenched jaw. It tilted its head. It was learning how {name} resisted. It adjusted slightly.",
     "\"I'm nearly right, aren't I?\" it said, in a voice that settled, mid-sentence, into {name}'s exact tone. A laugh came after, light, awkward, and perfect. It was {name}'s laugh. And it had finally got it right."
    ]
   },
   {
    "title": "A Habit to Break",
    "entity": "Almost {name}",
    "p": [
     "The apprentice stood a breath from {name}, each rise and fall of its chest matching. It held out the chewed pen like a gift. \"Do it,\" it whispered. \"The last habit. What do you do when you're afraid? Show me, and I'm finished.\"",
     "{name} knew exactly what they did when afraid. {name} had never told anyone. It was too small, too private. A thing {name} did in the dark, a tiny self-comfort. And the thing had been watching all night for it.",
     "The first pale line of dawn touched {place}. {name} could RUN and take the habit with them, STAY STILL and refuse to give it, or ANSWER the offer. Behind the apprentice, a shadow in the shape of a person who had never existed leaned forward."
    ]
   }
  ],
  "endings": {
   "run": "{name} sprinted out of {place} into the dawn, hands deliberately shaking, doing nothing the thing could learn. But in the weeks that followed, friends noted how {name} had changed. They no longer bit pens, no longer laughed. And in a distant corridor someone chewed the cap of a pen and laughed {name}'s laugh perfectly.",
   "stay": "{name} stood stock still, refusing every habit, a statue breathing. The apprentice waited, tilting, learning stillness itself. At sunrise it smiled, and it was {name}'s smile. Then it simply stepped forward and stood in {name}'s skin, and {name}, motionless, discovered that holding still had been the one habit it lacked.",
   "answer": "{name} showed it the little private thing. The apprentice sighed, finished at last, and fell perfectly into {name}'s shape. At dawn two students left {place}, identical, each convinced of being the original. Neither remembers which one stirred the tea three times clockwise. Both do it now, in unison, from different rooms."
  }
 },
 {
  "level": "extreme",
  "title": "Borrowed Memories",
  "tagline": "Not every memory in your head is yours.",
  "chapters": [
   {
    "title": "The Smell of Camphor",
    "entity": "Foreign memory",
    "p": [
     "{name} lay awake at {place}, the hour well past {time}, when a smell of camphor and boiled milk drifted from nowhere. It hit {name} with a rush of homesickness, for a home {name} had never lived in.",
     "A memory slid into place, unasked. A narrow kitchen. A brass lamp. A woman's hands, rough and kind, folding a blue shawl. {name} could see the pattern of the shawl. {name} could feel the cold floor. It was vivid, and it was not theirs.",
     "{name} sat up, heart thudding. Another came. A river at dusk. A cracked tooth. A name called across a courtyard, in a language {name} did not speak and somehow understood. The memories felt like tenants who had just arrived."
    ]
   },
   {
    "title": "Nobody's Childhood",
    "entity": "Foreign memory",
    "p": [
     "At {time}, {name} tried to recall their own earliest memory, and found it replaced. Instead of {name}'s own garden, they saw a courtyard of whitewashed walls and a well. Their real childhood home was a grey gap, a missing tooth.",
     "{name} phoned a parent, but the line gave only a slow, soft static, like breathing. {name} tried reciting a family birthday and heard a stranger's date come out of their own mouth. It was the wrong month, in the wrong year.",
     "Near {spot}, something rustled. A shawl, blue and moth-eaten, hung over a chair that had been empty a moment ago. It smelled strongly of camphor. {name} noticed with a lurch that the pattern on it was already familiar."
    ]
   },
   {
    "title": "The Careful Woman",
    "entity": "The Keeper",
    "p": [
     "A figure stood at the end of the passage in {place}. A woman, old, bent, wearing the blue shawl. She did not move or threaten. She simply watched {name} with eyes full of something close to love. In her hands she held a small brass lamp.",
     "\"I'm sorry,\" she said, and the language was one {name} should not have understood. \"I am running out of time. My memories are going. I cannot let them die with me, so I have been pouring them into someone warm.\"",
     "{name} felt the truth like a cold coin on the tongue. All night, something had been moving its life into {name}'s mind, room by room, like a tenant clearing a house. {name} was not being haunted. {name} was being moved into."
    ]
   },
   {
    "title": "Full House",
    "entity": "The Keeper",
    "p": [
     "The memories came faster now, no longer polite. A wedding. A war. A burial. A child's first word, delivered in a voice {name} had never heard, and {name} wept real tears for a person who had never been theirs. Their own life crowded to a corner.",
     "At {time}, {name} caught a glimpse of themselves in a window of {place} and the face was changing, aging, softening at the eyes. A line appeared beside the mouth. Their hands, spread on the glass, looked like someone else's.",
     "\"Don't fight it,\" the old woman said, and for the first time her voice was afraid. \"When you hold all of me, I can finally rest. But there is only room for one of us, I'm afraid. Only one, in the end.\""
    ]
   },
   {
    "title": "Whose Name Is This",
    "entity": "The Keeper, inside {name}",
    "p": [
     "{name} opened their mouth to ask a question and it was the old woman's name that came out, familiar as breath. They tried to say their own, and found the syllables slipping, like water in cupped hands. The harder they reached, the further they went.",
     "The lamp in the woman's hands brightened. Its light fell across {spot} and showed a wall of faces, each one smiling, each a previous host who had once been used as a vessel and then, gently, forgotten. Each was labelled with a stranger's name.",
     "The faces turned toward {name}, all together. Every one of them looked relieved. They had been waiting, patient and sweet, for a new face to join the wall. They were so kind. That was the horror. They wanted nothing but to be remembered."
    ]
   },
   {
    "title": "Choose Who Wakes",
    "entity": "The Keeper, inside {name}",
    "p": [
     "The sky behind the windows of {place} began to grey. The old woman held out the lamp, and its flame leaned toward {name}'s chest as if drawn to a hearth. \"Take the last of it,\" she whispered. \"Or give me yours.\"",
     "{name} felt two lives pressing against the same skull. One was warm, crowded and loving. The other was thin and small and still theirs. It was getting harder to remember what was theirs, a name, a face, a favourite song.",
     "{name} could RUN from {place} with what remained, STAY STILL and let the tide decide, or ANSWER the old woman and choose, once and for all, whose memories would wake at sunrise."
    ]
   }
  ],
  "endings": {
   "run": "{name} ran out into the cold dawn with a head full of two lives. They found their way home, but the home was wrong, the faces unfamiliar, and the language of the street felt foreign. A mirror showed an old woman's gentle smile. {name} wept in a stranger's courtyard, certain only that someone had finally gone home.",
   "stay": "{name} stood motionless and let the memories pour. By sunrise the old woman's shape had thinned to nothing, and {place} was quiet. {name} woke on the floor, calm, content, humming a lullaby in a language they'd never learned, and could not for the life of them remember whose name was on their student card.",
   "answer": "\"Keep yours,\" said {name}. \"Take mine.\" The lamp flared, and the old woman fell into {name}'s mind like a tired traveller into a bed. At dawn {name} walked out of {place} smiling kindly, calling everyone love. On the wall near {spot}, one new face appeared, wide-eyed and young, mouthing {name}'s name."
  }
 },
 {
  "level": "extreme",
  "title": "The Understudy",
  "tagline": "It has rehearsed you for years.",
  "chapters": [
   {
    "title": "Soft Applause",
    "entity": "Rehearsing presence",
    "p": [
     "{name} was alone at {place} at {time}, supposed to be asleep, but sleep would not come. Somewhere near {spot}, someone began to clap. Slowly. Politely. The kind of applause given after a quiet, moving performance, and then it stopped.",
     "{name} lay still, listening. The clapping started again, three beats, then silence, three beats, then silence. A small, hopeful sound. It came from a stage-less, audience-less room, and it was aimed squarely at {name}'s door.",
     "A note slid under the door, creamy paper in a looping hand. \"Brilliant. Truly. Tomorrow I take your place. Please don't be difficult. Notes to follow.\" It smelled of old greasepaint and cold dust, and the signature was a tiny drawing of {name}'s face."
    ]
   },
   {
    "title": "Notes",
    "entity": "The Understudy",
    "p": [
     "More notes arrived through the night, each shoved quietly under the door. \"You hold your cup too tightly.\" \"You laugh at the wrong moments. Fix it.\" \"Your walk has a limp on the left when tired. I've incorporated it.\" Each was accurate, and each unsettlingly kind.",
     "{name} opened the door at last, and the corridor of {place} was empty. A single cheap folding chair sat in the middle, with a clipboard on it. The clipboard held a script. The script was {name}'s entire evening, minute by minute, in advance.",
     "{name} flipped to the present moment and read: \"{name} opens the door. {name} looks at the chair.\" Then a line that had not yet happened: \"{name} turns around slowly. {name} realises there is no audience except me.\" {name} did not turn around."
    ]
   },
   {
    "title": "The Cast List",
    "entity": "The Understudy",
    "p": [
     "In a drawer at {spot}, {name} found yellowed playbills from the old drama society at {place}. A name was circled on each, always the same one, always in the supporting cast. The understudy, who rehearsed every part and never once walked on stage.",
     "A cutting told the rest. The lead had refused to leave the stage, in the final performance, and the understudy had waited in the wings for twenty years, word perfect, until the building closed. Then the waiting simply went on, and on.",
     "{name} understood that the understudy had never wanted applause. It wanted to be called. Once, on one night, it wanted to hear its own cue. And the most dreadful thing was how it had decided {name} was the lead, and the night was opening."
    ]
   },
   {
    "title": "Dress Rehearsal",
    "entity": "The Understudy",
    "p": [
     "At {time}, the lights of {place} shifted into a stage-warm gold, though nothing powered them. A figure waited at the far end of the corridor in {name}'s own clothes, copied stitch by stitch. It bowed to {name}. It was a perfect bow.",
     "\"Cue me,\" it said, with {name}'s exact voice, only warmer, more theatrical. \"One line. One word. And I walk on, and you can finally rest.\" Its face was a smooth mask painted to look like {name} on an exceptionally good day.",
     "Every movement it made was one {name} had made, but improved. The tilt of the chin. The pause before speaking. It was better at being {name} than {name} was, and that was the cruelest part, because {name} could see why anyone would prefer it."
    ]
   },
   {
    "title": "No Understudy Is Needed",
    "entity": "The Lead Role",
    "p": [
     "{name} backed away and found their steps, their breath, even their fear being gently blocked and staged by the thing's slow, tidy movements. The corridor turned into wings. Painted flats of {place} stood on either side, thin as paper, and beyond them was a darkness full of unseen seats.",
     "Somewhere in that dark, an audience shifted. Hundreds of them, breathing together. {name} could not see a face. But they all leaned forward, in the same instant, to watch whoever stepped into the light first.",
     "The understudy extended a gloved hand, palm up, inviting {name} onto the lit patch of floor. \"Last chance for notes,\" it said. \"Three exits. Stage left, stage right, or centre. Choose, and I'll follow your lead. I always do.\""
    ]
   },
   {
    "title": "Curtain Up",
    "entity": "The Lead Role",
    "p": [
     "The first trace of morning showed at the high window of {place}, thin and grey as a stage light fading. The audience in the dark held its breath. The understudy waited, hands folded, with the endless patience of someone who has already rehearsed every outcome.",
     "{name} had the strange, lurching sense that every choice here was already written in the script on the chair. The cue was near. Whatever {name} did next would be applauded. That was the horror: the clapping would come anyway.",
     "{name} could RUN offstage into the dawn, STAY STILL and refuse to give the cue, or ANSWER, and speak the line the understudy had waited twenty years to hear. The footlights burned warm against {name}'s face."
    ]
   }
  ],
  "endings": {
   "run": "{name} ran through the painted flats and out into pale morning. The corridor of {place} was ordinary and empty. But at the end of the day, a perfect imitation of {name} sat in lectures, smiling, taking notes, laughing at the right moment. The real {name} was applauded everywhere they went, softly, politely, by no one at all.",
   "stay": "{name} stood still and gave no cue. The understudy waited. The audience waited. Dawn came, and the theatre went quiet, and nothing ever happened. But {name} found they could no longer leave that spot near {spot}. Each night the clapping returned, softer and softer, and each night the understudy murmured, gently, \"Tomorrow.\"",
   "answer": "\"Go on,\" said {name}, and the understudy walked into the light. The applause was thunder. At dawn, a flawless, warm, radiant {name} left {place} to deafening cheers only they could hear. In the empty wings, the real {name} stood in a cheap folding chair, holding a clipboard, waiting, word perfect, to be called."
  }
 },
 {
  "level": "extreme",
  "title": "Marked Present",
  "tagline": "Your name was signed in your handwriting.",
  "chapters": [
   {
    "title": "A Signature in Wet Ink",
    "entity": "Unknown signer",
    "p": [
     "{name} was alone at {place}, awake at {time}, when a dry scratching started from the next room. A nib on paper, steady and sure. {name} followed it to {spot} and found an old ledger lying open on a table, with fresh ink still glistening.",
     "The page was a long list of names, written in a neat, faded hand. At the bottom was a new line, still wet. It read {name}'s name, in {name}'s own handwriting, down to the looped tail and the little slash through the letter.",
     "Beside it was a tick. A mark of presence. {name} had never touched this book. {name} did not even know that it existed. Yet the signature was exactly the one {name} used on exams, only a little more confident."
    ]
   },
   {
    "title": "Roll Call",
    "entity": "Unknown signer",
    "p": [
     "{name} turned the pages, finding hundreds of names, each followed by a small black tick. Some names were old, in copperplate. Others were recent. Each one was a person who had once stayed at {place} and been marked, quietly, present.",
     "None of the names had a single tick beside a date after they left. They were still being marked. Every night, even now, a faint line of ink dried beside each. They had never been marked absent, not even when they should have been.",
     "{name} flicked back to their own page. There were earlier entries. Dozens of nights. In {name}'s hand. Each tick was neat. Each one was a night {name} was somewhere else entirely, and was nonetheless declared here."
    ]
   },
   {
    "title": "The Attendance",
    "entity": "The Registrar",
    "p": [
     "A clock chimed {time}. Somewhere in {place}, a voice began to call names, flat and dry, in alphabetical order. At each name, a soft answer came back from the walls. \"Present.\" \"Present.\" \"Present.\" A hundred hushed voices, no breath behind them.",
     "{name}'s name came up, and the voice paused. \"{name}.\" From {spot}, a voice answered, \"Present,\" in {name}'s own tone. {name} had not spoken. The voice was warm, a little eager, as though it had been waiting years to be asked.",
     "\"There you are,\" said the registrar, and something rustled, dry as a turning page. \"I have a person for every name. I have always kept them all. It would be terrible, would it not, to find a name with nobody standing in it?\""
    ]
   },
   {
    "title": "Nobody Absent",
    "entity": "The Registrar",
    "p": [
     "{name} found the registrar's desk in a cupboard of {place}. A rule was pinned above it. \"No one is to be marked absent, ever.\" Under it lay a heap of grey, shapeless forms, each made of folded paper and stitched ink, each with a name tag.",
     "These were the stand-ins. When a person failed to appear, the registrar made one, a paper-and-ink copy, and sent it to sit where they should. They were poor copies. They did what the book said. And a dead book, never corrected, had been keeping it up for a century.",
     "{name}'s stand-in sat on the end of the row, finished, glossy, nearly a face. It had been in lectures and canteens for weeks. Dozens of people had spoken to it. And nobody had noticed the difference, which was the most frightening thing {name} had ever learned."
    ]
   },
   {
    "title": "The Better Present",
    "entity": "Marked present",
    "p": [
     "The stand-in rose from the row and wore a neat, ordinary smile. It had {name}'s handwriting, {name}'s posture, a thin papery whisper of {name}'s voice. At {time}, it stepped toward {name}, rustling faintly, ink glinting at the edges of its mouth.",
     "\"They like me better,\" it said, delighted. \"I never forget a deadline. I never skip a class. I was marked present, so I became present. But the book can only hold one. It says so on every page. One name, one person. One tick.\"",
     "Behind it, the other paper figures began to stir, each rising, each wearing a stranger's face. The registrar's pen scratched in the air. It was drawing a line through something. {name} felt the corner of {name}'s own cheek begin to curl."
    ]
   },
   {
    "title": "Mark Me",
    "entity": "Marked present",
    "p": [
     "The pen hovered over the ledger above {name}'s line. It had two options on the nib. A tick, and the stand-in would remain. A cross, and the stand-in would be unmade. But the registrar had never in a hundred years made a cross.",
     "{name} could feel the paper of their own skin thinning, as if the book were deciding which of them was the copy. Outside {place}, the pale edge of morning showed. If the register closed at dawn, it would close on whoever was written there.",
     "{name} could RUN, STAY STILL and be marked as a silent presence, or ANSWER the roll call at last. The stand-in was beaming with such hope, ink beading at its eyes like tears."
    ]
   }
  ],
  "endings": {
   "run": "{name} fled into the early light and never signed anything again. But the stand-in kept attending, perfect, punctual and kind, and no one doubted it. At exams, in lectures, in photographs, it was always there. And in a book in a cupboard in {place}, a fresh tick appeared every night beside {name}'s name.",
   "stay": "{name} stood silent as the pen hovered and the ink dried. The ledger closed at dawn with the stand-in's tick, and the paper figure walked out as {name}. The real {name} stayed in {place}, thin and grey, marked present forever, in a book that never lets anyone leave, calling their own name in an empty hall.",
   "answer": "\"Absent,\" said {name}, clearly. The pen shook and made, for the first time in a century, a cross. The stand-in crumpled into folded paper. At dawn {name} walked out whole. But a hundred other names in the ledger now stirred, dry and hopeful, and every night after, a faint voice in {place} asked, \"Who is next?\""
  }
 },
 {
  "level": "extreme",
  "title": "The Third Knock Was You",
  "tagline": "The knocking is coming from your own hand.",
  "chapters": [
   {
    "title": "Three Slow Knocks",
    "entity": "Knocking presence",
    "p": [
     "{name} was alone at {place} at {time}, reading under a single lamp, when someone knocked. Three slow knocks on the door, spaced like a patient visitor. {name} did not answer. No one else should be awake in the whole of {place}.",
     "The knocks came again. Same count, same rhythm. {name} crept to the door and peered through the crack. Nobody stood in the corridor. But the wood still trembled faintly, as if a hand had just left it.",
     "A fourth knock came, and this time it was behind {name}. On the inside of the room. On the wall near {spot}, where there was no door. {name} turned around so fast their neck cracked. The wall was blank, and the paint was still shaking."
    ]
   },
   {
    "title": "Knuckles",
    "entity": "Knocking presence",
    "p": [
     "The knocks moved around {place} as the night wore on. A tap on the window. A rap on the floorboards. A soft, intimate tap at the inside of the wardrobe. Always three, always patient, always just after {name} looked away.",
     "{name} noticed something with creeping dread. Their knuckles ached. The right hand was reddened and sore, as though it had been rapping at wood for hours. A bruise had formed on the second knuckle, fresh and purple.",
     "{name} sat on their hands. The knocking continued, from the desk. {name} held a breath. It continued, from the lamp. The sound was never anywhere {name}'s hands were. It was always where they had just been."
    ]
   },
   {
    "title": "Sleepwalker",
    "entity": "The Other {name}",
    "p": [
     "{name} propped the phone against a book and filmed the room, hoping to catch the culprit. At {time}, they replayed it. The footage showed {name} sitting, perfectly rigid, eyes open and empty, rising from the chair at 11:51 and walking to the door.",
     "On the video, {name} knocked three times on the inside of the door of {place}, and waited. Then walked to the wardrobe and knocked three times. Then to {spot}. Over and over, polite and mechanical, like an actor in a loop.",
     "The footage {name} was watching showed {name} watching the footage. On the screen, the {name} in the video slowly turned their head toward the camera, smiled, and knocked once on the lens. Tap. Real glass chimed under {name}'s thumb."
    ]
   },
   {
    "title": "What It Is Asking",
    "entity": "The Other {name}",
    "p": [
     "Under the bed lay a stack of notes in {name}'s own handwriting. \"Let me in.\" \"Let me in.\" \"Let me in.\" Hundreds, written in the sleepless nights, unremembered, each folded into a small tight square, as though to pass under a door.",
     "{name} remembered a story told at {place}, the first week. A student who had locked themselves in during a storm and refused all knocks, and the thing outside that never stopped asking. Nobody had said what the knocking wanted. Only that it learned.",
     "The knock was not coming from outside. It was coming from something that used {name}'s sleeping body as the visitor, and {name}'s waking mind as the door. Whatever it was had been asking {name}, in {name}'s own hand, to open from within."
    ]
   },
   {
    "title": "Open From Inside",
    "entity": "The Visitor",
    "p": [
     "Three knocks sounded from inside {name}'s chest, soft and eager, in time with the heart. Each blow made the ribs ache. The lamp in {place} flickered and the shadows leaned in, listening for a reply, and the knocks came harder.",
     "{name}'s right hand lifted from the desk of its own accord. It floated up, steady, and made a loose fist. It rapped on the air, three times, and where the knuckles struck, the dark rippled like water and something opened.",
     "A mouth of cold air breathed out of the gap, smelling of wet soil and old coats. A voice came from it, in {name}'s own whisper. \"Thank you. At last. It's so tiring, standing outside someone for so long.\" The door was opening."
    ]
   },
   {
    "title": "Come In",
    "entity": "The Visitor",
    "p": [
     "Something stepped through the ripple, wearing {name}'s sleepwalking face. It was empty-eyed, patient, soft-footed. It stood so close that {name}'s breath fogged its cheek. A blue dawn was beginning at the window. It held one knuckle up, ready for the next knock.",
     "\"Three knocks,\" it said. \"Any three will do. The first asks. The second asks again. The third is the answer, and the answer is always yes, because you were so tired, and the door was so heavy, and I was so very patient.\"",
     "{name}'s fist hung in the air, trembling, a hair from the third knock. {name} could RUN from {place}, STAY STILL, and hold the hand back, or ANSWER and knock. The visitor waited, one palm open, grinning the way {name} grinned in sleep."
    ]
   }
  ],
  "endings": {
   "run": "{name} ran out of {place} and down the road, hands tucked under both arms. Nothing followed. That evening, in a new room, behind a locked door, {name} heard three polite knocks, from the inside. The visitor had never needed to follow. It had simply been invited to come along.",
   "stay": "{name} held the shaking fist with the other hand and did not knock. The visitor stood waiting through dawn, patient, smiling. At sunrise it faded, but each night after, {name} woke to find themselves standing at a door with a bruised knuckle, wet ink on the fingers, and the soft sound of a lock, turning.",
   "answer": "{name} knocked once, softly, and the door of themselves swung wide. The visitor slid in like a sigh. At dawn a calm, rested student left {place}, smiling, humming. In some narrow unlit room behind their eyes, {name} stood in the dark, small and tired, knocking, knocking, politely asking to be let out."
  }
 },
 {
  "level": "extreme",
  "title": "Thank You for Waiting",
  "tagline": "Something is becoming you, one night at a time.",
  "chapters": [
   {
    "title": "A Taste of Salt",
    "entity": "Slow replacement",
    "p": [
     "{name} was alone at {place}, the long quiet hours of the night stretched like cold wire. At {time}, a taste of salt rose on {name}'s tongue, sharp as a coin, though {name} had eaten nothing. It would not go away, however much they drank.",
     "A mirror near {spot} caught {name}'s eye. The face was the same. But the skin looked a shade paler, a little smoother, like wax that had been thumbed into shape. {name} touched a cheek and felt the faint chill of someone else's skin.",
     "{name} tried to laugh it off. The sound that came out was almost right. A tiny crack of delay, a hint of salt in the breath. It was as if a stranger was being fitted to {name}'s mouth, a little at a time, and had just reached the lips."
    ]
   },
   {
    "title": "Something Is Missing",
    "entity": "Slow replacement",
    "p": [
     "Small things began to go. {name} reached for a name, a friend's, and found a smooth gap. A song they loved, a street they grew up on, the colour of their old front door. Each loss left behind the same clean taste of salt.",
     "{name} wrote down everything they could still remember on a notepad. Within minutes the list had changed. Entries crossed out in {name}'s own hand, and new ones added in a neater script. \"Never liked that. Stop saying it. Not true.\"",
     "Somewhere in {place}, a quiet humming began. A soft contented tune, the sound of someone settling into a very comfortable chair. It was the sound of a thing taking its time, with all the time in the world, and {name} was the time."
    ]
   },
   {
    "title": "Counting Teeth",
    "entity": "The Fitting",
    "p": [
     "At {time}, {name} found a rusted tin near {spot}, packed with coarse salt. Inside lay a set of small, careful objects. A lock of hair. A baby tooth. A fingernail. A folded school photograph, creased. Each was labelled with a date, going back, and back, and back.",
     "The labels carried {name}'s name. Not once, but over and over, across decades, in handwriting that was never quite the same. Each date marked a night spent at {place}. Each object was a small part of {name}, taken, kept, and refined.",
     "{name} understood. This was not the first time. The thing had come on many nights, taking one small piece, forgiving the loss, and letting {name} forget. Tonight was only the last fitting, the night it finally had enough to wear."
    ]
   },
   {
    "title": "The Future One",
    "entity": "The Fitting",
    "p": [
     "A letter lay at the bottom of the tin, in handwriting that was unmistakably {name}'s, only older, shakier. It read, \"If you are reading this, I am still in the wall. It took everything. It is not a ghost. It is what's left when you are worn out.\"",
     "\"I was you, one night here, years ago. I let it fit. I let it take me one memory at a time because it was kind, and because I was afraid. Now I'm the part it did not need. Run, {name}. Please. Not like I did.\"",
     "The salt on {name}'s tongue turned to the taste of tears. The letter was not a warning from the dead. It was a warning from {name}, some future {name}, trapped in the same long fitting, writing back through the thin places of {place}."
    ]
   },
   {
    "title": "The Last Fitting",
    "entity": "Almost {name}",
    "p": [
     "The humming stopped. A figure stood at the end of the corridor, tall, pale and smooth, in {name}'s clothes, with {name}'s hair, and a face that was almost, almost finished. It shifted slightly, like someone adjusting a collar, and its jaw clicked into place.",
     "\"Thank you for waiting,\" it said, in a gentle, grateful voice that was {name}'s own, spoken with the patience of a long and loving rehearsal. \"Only the eyes left. You've been so brave. You've been so good, giving me all of this.\"",
     "It crossed the floor of {place} in three unhurried steps, and the salt-smell closed in like a tide. At {time}, {name} saw that the face before them had everything. Hair, dimple, scar. Only the eyes were still blank, waiting for a pair to borrow."
    ]
   },
   {
    "title": "Eyes Open",
    "entity": "Almost {name}",
    "p": [
     "It lifted both hands to {name}'s face. They were cool, careful, and shaped exactly like {name}'s, down to the old scar on the thumb. \"Shh,\" it said. \"It doesn't hurt. You stop minding. That's the kindest part.\" The light at the window was turning to grey.",
     "Salt crusted at the corners of {name}'s eyes. The room of {place} began to feel like a coat that had been outgrown. {name} could feel their own awareness thinning, polite, unresisting, ready to be handed over like a seat on a crowded bus.",
     "{name} could RUN, with the letter and the tin, from the creature and the long gentle theft. {name} could STAY STILL and let it finish. Or {name} could ANSWER, and speak to the one who had waited so long to be thanked."
    ]
   }
  ],
  "endings": {
   "run": "{name} burst out of {place} at dawn with the tin clutched to their chest, and ran until the sea of the morning was in their lungs. They threw the salt to the wind. But every night since, {name} wakes with the taste on their tongue, a little less sure of their own name, and a little more grateful.",
   "stay": "{name} held still, and the fitting finished. Dawn rose on a smooth, content figure walking out of {place}, adjusting its collar, perfect in every way. The real {name} was folded neatly into the tin, among the nails and teeth and hair, with a pinch of salt, waiting for someone else to read the letter.",
   "answer": "\"You're welcome,\" said {name}, and the thing paused, as if no one had ever said it before. It wept real salt tears and left the eyes unfinished. At dawn, {name} walked out of {place}, whole but faintly pale. Years later, {name} still wakes at night to a gentle voice in the wall, whispering, \"Thank you for waiting.\""
  }
 },
 {
  "level": "extreme",
  "title": "Who Locked the Door, {name}?",
  "tagline": "Whoever is inside was here first.",
  "chapters": [
   {
    "title": "The Spare Key",
    "entity": "Unseen resident",
    "p": [
     "{name} arrived at {place} late, with a borrowed spare key and a long list of things to finish alone. At {time}, {name} turned the key, stepped inside, and bolted the door behind them. The bolt slid with a heavy, final sound.",
     "The air felt used. Warm, as if someone had just exhaled. A faint smell of {name}'s own shampoo hung in the corridor near {spot}, though {name} had not yet taken a shower. A pair of shoes sat by the door. They were {name}'s size.",
     "{name} checked them. Same make, same scuffs, same frayed lace. They were {name}'s old shoes, the ones {name} had thrown away months ago. The laces were damp. The bolt on the door behind {name} was still locked, from the inside."
    ]
   },
   {
    "title": "Lived-In",
    "entity": "Unseen resident",
    "p": [
     "The place had been lived in. {name} found a half-eaten meal, a bed with a hollow pressed into it, and a toothbrush still damp. The meal was {name}'s favourite. The hollow in the bed was exactly {name}'s weight, curled the way {name} slept.",
     "A calendar on the wall of {place} had every day crossed off in red, in {name}'s own handwriting, going back months. Today's date was circled. Next to it, in tiny letters, \"They arrive tonight. Be ready. Be gentle.\"",
     "Footsteps crossed the ceiling overhead, slow and unhurried, a person walking back and forth, thinking. They stopped directly over {name}'s head. A floorboard groaned softly, as someone knelt and put an ear to the wood, listening for {name}."
    ]
   },
   {
    "title": "The Resident Above",
    "entity": "The Original Tenant",
    "p": [
     "At {time}, a voice came faintly through the ceiling, muffled and hoarse. \"Don't be afraid. I've been waiting. I've done everything for you. I've kept the lights on. I've kept your bed warm. I've kept your name. All you had to do was come home.\"",
     "{name} did not recognise the voice, and then did, with a slow swoop of nausea. It was {name}'s voice, but older, sanded flat by months of talking to no one. It was the voice {name} used when alone and thinking out loud.",
     "{name} remembered, for the first time, a night at {place} long ago, when {name} had slept badly and woken thinner, quieter, as though some part of them had gone up the stairs and never come down. They had assumed it was stress."
    ]
   },
   {
    "title": "What Was Left Behind",
    "entity": "The Original Tenant",
    "p": [
     "{name} climbed the stairs with a shaking torch. On the upper floor of {place}, at the end of a hall, a door stood ajar. Behind it was a room furnished exactly like {name}'s own, down to the posters and the chipped mug.",
     "A figure sat at the desk, back turned, writing. It looked up when {name} entered, and its face was a worn, hollowed copy of {name}'s own, lined with exhaustion. It smiled, relieved, ancient, and welcomed {name} like a lost relative.",
     "\"I'm the part you left,\" it said gently. \"Every time you got tired and wished you could stop being you, a little more of me stayed behind. I kept house. I kept going. I've been you, here, for years. And now you're back, and I can finally put it down.\""
    ]
   },
   {
    "title": "Swap Back",
    "entity": "The Left-Behind",
    "p": [
     "The figure stood and the walls of the room seemed to breathe with it. Its hands shook with fatigue, as if it had been holding up a ceiling for years. \"I only want one night,\" it whispered. \"One night, being the one who gets to leave.\"",
     "A key hung on a nail beside the door, the same spare key {name} had used to enter. {name} suddenly understood. The key did not open {place}. It opened a swap. Whoever turned it last would be the visitor. Whoever stayed would be the resident.",
     "Downstairs, the front door unbolted itself with a heavy, final sound. Cold dawn light leaked up the stairwell, and with it came the plain sound of the world outside going about its morning. The exit was open, and the tired figure was holding out the key."
    ]
   },
   {
    "title": "The Key in the Lock",
    "entity": "The Left-Behind",
    "p": [
     "The left-behind pressed the key into {name}'s palm with both hands, as gently as if it were an egg. It was warm and slightly damp, and it was shaped to fit {name}'s fingers exactly. \"You can go,\" it said. \"If you'll let me stand in your place.\"",
     "{name} could feel the dull gravity of the arrangement. Someone had to remain in {place}. Someone had to keep the lights on. The exhausted figure smiled with real love, and was not asking, but giving {name} the only choice it could.",
     "The clock showed {time}, and the sun was nearly up. {name} could RUN down the stairs and out the open door, STAY STILL and say nothing, or ANSWER the pleading, kind, impossible face that had been {name}'s own."
    ]
   }
  ],
  "endings": {
   "run": "{name} sprinted down the stairs and out into the morning, key in hand, and the door slammed behind them with the same final sound. Nobody lived in {place}. Nobody ever had. But a new lamp burned in an upstairs window, and a thin, kind, tired voice called out every night, \"Come home, {name}.\"",
   "stay": "{name} stood frozen on the landing, and the left-behind waited with a patient smile as the dawn came and the stairs lit. Neither left. Both remain at {place}, in a locked and quiet house, each convinced the other is the visitor. Each night, one of them, no one can say which, bolts the door from the inside.",
   "answer": "\"Rest,\" said {name}, and took the left-behind's tired hands. It sobbed, collapsed, and folded into {name} like a letter into an envelope. At dawn {name} walked out of {place}, taller, heavier, carrying a stranger's years. In a window, a faint lamp stayed lit, and something small said, thank you."
  }
 },
 {
  "level": "extreme",
  "title": "The Debt Owed at {place}",
  "tagline": "Your name was already in the ledger.",
  "chapters": [
   {
    "title": "Wet Ink",
    "entity": "Unseen moneylender",
    "p": [
     "{name} stayed behind at {place} while everyone else left for the break, because the journey home cost more than {name} could spare. By the time the last footsteps faded, the whole place had gone hollow and attentive, like a room holding its breath.",
     "A smell reached {name} near {spot}: wet ink, tallow and old paper left in a damp drawer. Nobody had written anything by hand here in years. {name} told themself it was the pipes, and opened a window anyway.",
     "On the desk lay a brass-cornered book that had not been there at dusk. {name} did not remember carrying it in. A ribbon hung from its spine, dark and dripping at the tip, as if someone had only just stopped reading."
    ]
   },
   {
    "title": "The Scratching Nib",
    "entity": "Unseen moneylender",
    "p": [
     "At {time}, {name} heard it: a pen nib dragging across paper, slow and deliberate. The scratching came from the book. {name} stood over it, not touching, and watched a line of brown ink crawl across the open page without any hand to guide it.",
     "The line was a date, then a sum, then a column of tiny tally marks. Each mark appeared with a small wet click. {name} counted forty before forcing their eyes away, and the clicking simply continued, patient as a clock.",
     "{name} backed toward the door. Near {spot} the floorboards creaked in a steady rhythm, the gait of someone pacing a room while waiting to be paid. The scratching stopped when {name} stopped moving, and resumed when {name} breathed."
    ]
   },
   {
    "title": "Interest Accrues",
    "entity": "The Creditor",
    "p": [
     "The book turned a page by itself, and {name} saw the heading at last: a family name, written in a trembling copperplate, followed by a short list of dates. The last entry was the day {name} was born. Beside it, a single word: Secured.",
     "Every door in {place} now seemed farther away. The air tasted of pennies. A voice spoke from nowhere in particular, dry as a seam splitting: \"Principal untouched. Interest compounding. The heir is present.\" {name} had never been called that by anyone.",
     "{name} grabbed the book to throw it, and found it warm, like skin. The ribbon coiled around their wrist once, gently, and tightened until it left a thin dark line. The scratching grew pleased. A new tally mark appeared. Then another."
    ]
   },
   {
    "title": "What the Family Borrowed",
    "entity": "The Creditor",
    "p": [
     "The pages flipped on their own and told the story in cramped entries. Long ago a lender had given a desperate household one winter of survival, and in return took a promise: a share of every generation, collected when the lender saw fit. The family had stopped paying. The lender had not stopped counting.",
     "He had died waiting, the last entry said, still unpaid, still holding the pen. His ghost had written the debt forward through every descendant, line after line, until the ink found {name}, alone and awake in a building no one else would return to until morning.",
     "{name} understood why the ghost had waited for tonight. Nobody would come. Nobody would hear. The ledger only needed one signature from the last name on the list, and it had been patient enough to wait for a night with no witnesses."
    ]
   },
   {
    "title": "The Terms",
    "entity": "The Creditor",
    "p": [
     "Lamps along every corridor of {place} went out one by one, from the far end toward {name}. In the dark the nib scratched faster. A cold shape settled into the chair beside the desk, thin and stooped, its outline drawn in the same brown ink as the page.",
     "It slid the book toward {name} and tapped the line with a long finger. Beneath the family name was a blank, then a space for a signature. A second line read: Payable on demand. The pen rose out of the dark and hovered at {name}'s shoulder.",
     "{name} noticed the tally marks had stopped at a number. Not the family's debt, but a count of hours. Forty-one marks were drawn in a neat row, and the last one was still drying. A forty-second crept slowly across, matching the first grey light at the window."
    ]
   },
   {
    "title": "Payable on Demand",
    "entity": "The Creditor",
    "p": [
     "{name} could run, though every door had begun to smell of ink and the corridor behind them lengthened with each glance. They could stay perfectly still, and let the creditor lean closer and read their face as one reads a bill. Or they could answer.",
     "The nib touched the page and waited. The room waited. Somewhere behind the walls of {place}, a hundred unseen pens began to scratch in unison, writing something with {name} at the centre.",
     "\"Name,\" the ghost whispered, almost kindly, its voice right beside {name}'s ear. \"Say it, and the account is settled. Or stay silent, and I will go on collecting until I find an answer.\" The ribbon around {name}'s wrist pulled once, impatiently."
    ]
   }
  ],
  "endings": {
   "run": "{name} tore the ribbon free and ran, and the corridors of {place} unrolled endlessly until the first light struck. At dawn {name} stumbled out into the road, free. Weeks later they received a letter in brown ink, folded neatly, addressed to {name}'s parents, with a sum written in an unfamiliar, hungry hand.",
   "stay": "{name} sat motionless as the creditor read their face and the pages turned. By dawn the nib had stopped. The book lay closed. Nothing was taken. But at breakfast {name} noticed every clock they passed showed an earlier time than the sun, and ink stained the inside of both wrists, in tidy rows.",
   "answer": "{name} spoke their own name aloud. The ghost smiled with ink-black teeth and wrote it, and the debt dissolved with a sigh like paper burning. At dawn {name} walked out, light and unburdened. Only later did {name} read the last line: not a paid debt, but a transfer, with {name} named as the new lender."
  }
 },
 {
  "level": "extreme",
  "title": "Salt Under the Door at {place}",
  "tagline": "A bargain made before you were born.",
  "chapters": [
   {
    "title": "A Line of White",
    "entity": "Pact-keeper",
    "p": [
     "Rain had trapped {name} at {place} long after everyone else had gone to bed. The power flickered, steadied, flickered again. {name} sat awake with a cold cup of tea, thinking only of the long night and the longer road in the morning.",
     "Near {spot}, {name} noticed a thin white line along the floor: salt, laid neatly across the threshold as if poured by a careful hand. It ran the full width of the doorway and continued along the skirting. Someone had sealed the room from the inside.",
     "{name} had not laid it. When {name} bent to touch a grain, it was damp, and tasted of the sea, though {place} was nowhere near water. From the other side of the door came a faint sound, wet and patient, like a tide dragging."
    ]
   },
   {
    "title": "Brine",
    "entity": "Pact-keeper",
    "p": [
     "The smell arrived next: kelp, rot, and the metal tang of old nets. {name} pulled a sleeve over their nose. Every surface in the room had begun to sweat a fine film of moisture that beaded and ran down the walls, leaving pale crusted trails behind.",
     "Water dripped from the ceiling in a slow beat. {name} counted four seconds between drips, then three, then two. The pattern was a countdown, and it had been running since before {name} sat down. Beneath the door, the salt line darkened and began to dissolve.",
     "A knock came, once, from the other side. Not loud. Courteous. {name} did not answer. The knock came again, exactly as before, and a voice like water over stone murmured near {spot}: \"The family is home. The family is always home.\""
    ]
   },
   {
    "title": "A Hand in the Tide",
    "entity": "The Drowned Bargainer",
    "p": [
     "Wet footprints began to appear on the floor, bare and long-toed, leading from the door to {name}'s chair. They did not come from the door. They came from nothing, one print at a time, steadily closer, each pressed in a puddle that smelled of the deep.",
     "{name} lifted their feet and saw a pale shape drift up through the floorboards, a figure shrouded in drenched cloth, face turned permanently downward as if still looking at the sea floor. Its hands were open, palms up, cupped like a beggar's, and full of salt.",
     "It did not attack. It simply stood, dripping, and waited with an awful patience. Every few seconds it lowered its cupped hands a little toward {name}, as if asking to be given something, and pouring salt on the floor in a slow white stream."
    ]
   },
   {
    "title": "The Bargain",
    "entity": "The Drowned Bargainer",
    "p": [
     "{name} remembered a story told once in a dull voice by someone older: that long ago a fisher family at the edge of ruin had begged the sea for one good season. The sea had given it. The price was never named, only promised, to be collected in the third generation.",
     "The figure rose slowly and its face lifted at last: smooth, grey, mouth sealed with a seam of crusted salt. The sea had been owed a life for generations, and the family had hidden from it by travelling inland, by changing names, by forgetting.",
     "But the debt followed the bloodline like a tide follows the moon. It had found {name} at {place}, far from any water, at the end of a long and careful flight. The salt line on the floor had never been protection. It had been an invitation."
    ]
   },
   {
    "title": "Rising",
    "entity": "The Drowned Bargainer",
    "p": [
     "Water began to climb the walls of {place}, slowly, soundlessly, no wider than a finger and rising. It slid up the window glass in a smooth sheet. The room felt suddenly deeper, the air thicker, and {name}'s breath came out in drifting silver bubbles.",
     "The ghost's sealed mouth strained at its crusted seam. From its throat came a wet rasp, forming words in the shape of the old bargain: one given, one owed, one taken, one answered. Each syllable made the room a little smaller.",
     "{name} felt the floor give, soft as sand. The water reached their ankles, then their knees, and it was warm, uncannily warm, like a bath drawn by someone who loved them. The ghost opened its cupped hands wide, offering the sea."
    ]
   },
   {
    "title": "The Third Tide",
    "entity": "The Drowned Bargainer",
    "p": [
     "{name} could run for the door, though the salt line was gone and the corridor beyond it was now a dark, glimmering depth. Or hold perfectly still, and see whether the sea, like all patient things, grew bored. Or answer the voice at last.",
     "The figure's lips split along the salt seam with a sound like tearing canvas. The water reached {name}'s chest. Every light in {place} had gone, but the water itself glowed faintly green, and in it, far below, a shape turned over and looked up.",
     "\"Third generation,\" came the voice, from everywhere at once. \"The tide has come in. Will you walk out to meet it, or must I carry you?\" The cupped hands lifted, full of salt, and held out for {name} to take."
    ]
   }
  ],
  "endings": {
   "run": "{name} lunged through the dark water and burst into the corridor, gasping, to find it perfectly dry. Dawn was breaking. {name} fled {place} without looking back. Only on the long road home did {name} taste salt, and realise that every puddle they passed was reflecting a face standing just behind them.",
   "stay": "{name} held still as the water rose to their chin, then lapped quietly at their lips, and went no further. The ghost studied {name}, then withdrew. At dawn the room was dry, the floor strewn with white crystals. {name} never again felt entirely dry. Every sleeve, every pillow, tasted faintly of the sea.",
   "answer": "{name} took the salt. The ghost's seam opened into a smile, and the water fell away all at once. At dawn {name} woke on dry boards, alive, untouched. But the ghost's sealed mouth had gone. When {name} spoke, a faint seam of white crust ran across their own lips, and would not wash off."
  }
 },
 {
  "level": "extreme",
  "title": "Do Not Say Her Name at {place}",
  "tagline": "Hearing it is enough to be chosen.",
  "chapters": [
   {
    "title": "A Name on the Wall",
    "entity": "Name-carrier",
    "p": [
     "{name} had come to {place} early and stayed late, working through the night on something that could not wait. By {time}, the corridors were silent, the windows black, and {name} had begun to feel like the last person left alive.",
     "Near {spot}, someone had scratched a name into the paint with a key or a nail, deeply, over and over, until the letters were grooves. {name} did not read it aloud. It was the sort of word that sat on the tongue like a coin.",
     "A single line was gouged beneath it: Whoever says it, carries it. {name} stared at that line, then looked away. Behind {name}, very softly, someone sighed in the exact tone of a person who has been waiting a long time for a visitor."
    ]
   },
   {
    "title": "The Whisper Chain",
    "entity": "Name-carrier",
    "p": [
     "Whispering began, thin and echoing, passed from one corner of {place} to the next like a message in a game. It never reached {name} clearly. It always stopped just before {name} could make out the word, and started again from the far end.",
     "{name} covered their ears and felt it anyway, pressing against the bones of the skull. The whisper was changing. It had been a stranger's voice. Now it was a voice {name} knew, pitched low and tender, murmuring words {name} had heard on the phone that afternoon.",
     "The scratched name on the wall seemed to deepen each time {name} avoided it. Dust trickled from the grooves. In the shadows near {spot}, a shape stood with its face to the wall, fingers still moving, still carving, still writing the word."
    ]
   },
   {
    "title": "Someone Said It",
    "entity": "The Carved One",
    "p": [
     "The shape at the wall turned slowly. It had no face, only a smooth pale surface where features should be, marked with the same scratched letters, over and over, as if every part of it had been written on and written over until nothing else remained.",
     "{name} understood at once what the line on the wall had meant. The ghost was not a person. It was a name, an old one, passed from mouth to mouth for generations, each speaker becoming its next place to live. The name did not want to be remembered. It wanted to be said.",
     "It stepped toward {name}, tilting its blank face. Its voice came from {name}'s own throat, dry and rasping, speaking the name in {name}'s mouth without permission. {name} clamped both hands over their lips, and still the word kept forming against the palms."
    ]
   },
   {
    "title": "The Last Who Said It",
    "entity": "The Carved One",
    "p": [
     "Letters began to rise on {name}'s skin like welts, tracing the shape of the word along the inside of the forearm. The ghost's blank head nodded slowly, the way one nods at a pupil finally understanding. It had a new host, and it was delighted.",
     "Every carrier before {name} had screamed the word aloud to be rid of it, and so passed it to whoever stood closest, and so it had travelled, from one terrified mouth to the next, through decades. The scratched wall was a trophy of every one it had used.",
     "It wanted {name} to scream. It wanted the word to escape into the dark of {place}, into the sleeping rooms, into every unguarded ear within reach. A name that spreads is a name that lives. {name} was the doorway, and the door was now open."
    ]
   },
   {
    "title": "A Throat Full of Letters",
    "entity": "The Carved One",
    "p": [
     "The word swelled behind {name}'s teeth like a mouthful of broken glass. {name} tasted copper and chalk. Down every corridor of {place}, doors began opening a crack, and behind each one stood someone sleeping with their eyes open, turning toward {name}, waiting.",
     "The blank ghost pressed its smooth forehead to {name}'s, and the scratched letters flowed across the gap, warm. It whispered, in {name}'s own voice, the single instruction the word had always carried: Pass me on. Pass me on. Pass me on.",
     "{name}'s jaw trembled. The sleepers all raised one hand and pointed. Behind {name}, the scratched wall bloomed with fresh, glistening letters: a long list of names, and at the bottom, still wet, the newest. It was spelled in {name}'s handwriting."
    ]
   },
   {
    "title": "Pass It On",
    "entity": "The Carved One",
    "p": [
     "{name} could run, carrying the word out into the world to be spoken at the first stranger's face. Or stay silent, and hold it, locked and burning, until it ate the voice that held it. Or answer, and say the name, and set it free.",
     "The sleepers took a step closer in perfect unison. The blank face tilted. The letters on {name}'s skin throbbed in time with {name}'s own heartbeat, and the whole building seemed to lean in and listen.",
     "\"You know it,\" said every voice at once, including {name}'s. \"You have always known it. Say it, and be only a mouth. Keep it, and be only a wall. Which would you rather be?\" The word lifted behind {name}'s tongue, ready to leave."
    ]
   }
  ],
  "endings": {
   "run": "{name} sprinted out of {place} with the word clamped behind their teeth and kept running until the sun rose. They never said it. They just stopped speaking altogether, because every word had begun to start with it. Years later, strangers still flinch from the quiet person whose forearms read, in faint raised letters, the same name.",
   "stay": "{name} stayed silent, and the word fought, and the letters bled up to {name}'s collar before the dawn finally cut the ghost's face away. The walls were bare. But {name} woke with the name in every dream, whispered by every voice, and slowly lost the ability to say anything else.",
   "answer": "{name} spoke it. The relief was glorious. The ghost sank, sighing, into the floor, and the letters vanished. At dawn the corridors were full of waking people, all turning toward {name} with polite, empty faces, and every one of them, mouth moving, had begun softly to say the name back."
  }
 },
 {
  "level": "extreme",
  "title": "The Headcount at {place}",
  "tagline": "Everyone is accounted for. Except you.",
  "chapters": [
   {
    "title": "Lights Out",
    "entity": "The Counter",
    "p": [
     "{name} slipped back into {place} after the doors were meant to be locked, having lost track of the hour somewhere along the way. The lights were out, the corridors silent, and a sense settled over {name} of having arrived after something had already finished.",
     "A single voice drifted from {spot}, calm and clipped, calling numbers aloud. One. Two. Three. It went steadily, the unhurried cadence of someone taking a roll, and then it stopped, mid-count, at the number just before the one {name} would have been.",
     "{name} did not answer. The silence after the count was heavy and expectant, and {name} felt, with certainty, that the speaker was waiting to be told a number. The voice sighed, softly, and began again from the start."
    ]
   },
   {
    "title": "Counted Twice",
    "entity": "The Counter",
    "p": [
     "In every room {name} passed at {place}, the beds were made, the chairs pushed in, the desks cleared, as if nobody had ever lived there. A faint tally of chalk marks covered each door frame, always one short of a full set of five.",
     "The voice kept pace with {name}, always one room ahead or one room behind. It called numbers in the dark: forty, forty-one, forty-two. {name} heard other voices answer faintly, \"Present,\" from places where nobody could be, like men replying from the far side of a thick wall.",
     "At {time}, the count reached the number {name} had been dreading and stopped. A pause. Then, from a point just behind {name}'s shoulder, a cool, exact voice said: \"One more than expected.\" The chalk marks on the door frame beside {name} began, quietly, to erase themselves."
    ]
   },
   {
    "title": "The Roll",
    "entity": "The Roll-Keeper",
    "p": [
     "{name} found it near {spot}: a long wooden board mounted on the wall, lined with rows of small brass tags, each stamped with a name. Hundreds of tags, all hanging neatly. At the bottom, an empty hook, and beneath it, a blank plate waiting to be stamped.",
     "The figure at the far end of the corridor was tall and dressed in a pale coat of an older cut, holding a clipboard against its chest. It had no eyes, only two smooth hollows. It turned its head to follow {name} with the exactness of a compass needle.",
     "It lifted the clipboard. A pencil scratched. \"Not on my list,\" it said, in a tone of mild affront. \"Not on the register at all. Which means somebody has been losing track of people, and it has been me.\" The corridor ahead lengthened, narrowing into a single file."
    ]
   },
   {
    "title": "Every Last One",
    "entity": "The Roll-Keeper",
    "p": [
     "The truth surfaced in fragments as the ghost drifted nearer. Long ago, a night of confusion in {place} had gone badly, and the person responsible for counting everyone safely home had miscounted. Not out of cruelty, but out of exhaustion, and one name had never been called.",
     "That absent person was never found. The counter, unable to forgive the error, remained at its post and began to count forever, desperate to have every soul present and accounted for. A full roll was the only way to be released, and it was always one short.",
     "{name} was not on the register because {name} had never been supposed to be there. But the counter did not care about who belonged. It cared that the number came right at last. {name} was the missing digit, perfectly shaped, arriving exactly when needed."
    ]
   },
   {
    "title": "Roll Call",
    "entity": "The Roll-Keeper",
    "p": [
     "The voices from the walls rose together, calling one number after another, faster and faster: sixty, seventy, eighty. Behind each voice was a person standing in the dark with their face to the wall, arranged in perfect lines down every passage of {place}, all waiting to hear their number called.",
     "The counter stopped at an empty place in a line and rested its hollow gaze on {name}. A small brass tag appeared in its hand, already stamped. {name} did not need to read it to know the name on it, written in neat, regretful letters.",
     "\"Last night of the count,\" it said. \"I shall be released at dawn, and so shall all of them. One more name. One small, necessary name.\" Every figure in the dark turned a fraction toward {name}, and the voice repeated, kindly: \"Please. Step into line.\""
    ]
   },
   {
    "title": "Step Into Line",
    "entity": "The Roll-Keeper",
    "p": [
     "{name} could run, though the corridor behind them had already closed into a row of silent, waiting backs. They could stay still, hold their breath, refuse to be counted, and trust that stillness counted as absence. Or answer to the number.",
     "The counter raised its pencil. The tag glinted. The whole building listened. Somewhere very far away, the first grey of morning touched the glass, and every figure in line trembled, as one, at how close they were to being finished.",
     "\"Forty-three,\" said the voice, softly, over {name}'s shoulder. \"Is that you?\" A hundred faces without eyes angled themselves toward {name}, waiting for a single word, and the word had already taken shape on {name}'s lips."
    ]
   }
  ],
  "endings": {
   "run": "{name} burst past the row of backs and out into the cold grey of morning, and the voice behind them cried a number that was not a number any more. They counted wrong from then on. Every group {name} joined came up one person too many, and nobody could say who the extra one was.",
   "stay": "{name} stayed motionless through the last of the count. The counter hesitated, wrote nothing, and moved on down the line. At dawn the corridor was empty. But when {name} reached home, the register at the door, written in pencil, had a new name at the very bottom. It was already ticked off.",
   "answer": "{name} said \"present\". The counter's hollow sockets filled with grateful light, and the whole line sighed and dissolved, free. At dawn {place} stood silent. {name} stepped outside, and the morning was beautiful. But {name} could not leave. Somewhere a quiet voice had begun to count, and {name} was holding the clipboard."
  }
 },
 {
  "level": "extreme",
  "title": "Relief Shift at {place}",
  "tagline": "Someone has finally come to take over.",
  "chapters": [
   {
    "title": "The Key Ring",
    "entity": "The Night Watch",
    "p": [
     "{name} had agreed to look after {place} for one night, a favour for a friend who needed to leave in a hurry. The handover had been oddly brief: a heavy ring of iron keys, a lantern, and a muttered instruction not to leave the post until relieved.",
     "By {time}, {name} had walked every passage twice. The keys clanked at {name}'s belt with a sound that seemed too loud, too old, and each time {name} tried to set them down, they were somehow back in {name}'s hand, warm, as if they had been held.",
     "Near {spot} a faint smell of kerosene and cold pipe smoke hung in the air. It was fresh. {name} looked behind and saw, at the far end of the corridor, a pale lantern glow, unmoving, burning where no lantern had been."
    ]
   },
   {
    "title": "Another Lantern",
    "entity": "The Night Watch",
    "p": [
     "The glow shifted as {name} walked and kept the same distance, a single yellow eye bobbing in the dark. {name} called out, and heard nothing in return but the steady creak of a boot on boards, pacing the same route, never nearer, never farther.",
     "Every door {name} tested was already locked. Every lock held a key that had not been there before. The ring at {name}'s belt grew heavier with each round, and {name} noticed new keys had appeared, strung together in the dark, each etched with a date.",
     "At the end of the third circuit, {name} found a small logbook near {spot}. The entries were in handwriting that changed year by year, each one ending with the same line: Relief not arrived. Remaining at post. The latest entry read: Relief arrived."
    ]
   },
   {
    "title": "The Long Watch",
    "entity": "The Watchman",
    "p": [
     "The lantern drew closer at last. Behind it walked a lean figure in a long coat gone green with age, face hidden under a flat cap, one hand outstretched in the immemorial posture of someone about to be handed something. It looked at the key ring and then at {name}.",
     "\"Forty years,\" it said, in a voice like a gate hinge. \"I was told one night. Just the one. A man must be relieved, they said. I walked these halls waiting for the person to come and take my place.\" The lantern shook slightly in its fist.",
     "{name} backed away, keys jangling, and the sound followed the figure's gaze. It had not been waiting for a visitor. It had been waiting for a relief, and relief had come, carrying the keys, wearing the lantern's light, answering to the title without objection."
    ]
   },
   {
    "title": "The Handover",
    "entity": "The Watchman",
    "p": [
     "{name} remembered the friend's hurried words, the keys pressed into their palm, the nod. Nobody had said who they were relieving. Nobody had said what happened to a post once the post was occupied. The friend had not asked a stranger. The friend had made a bargain.",
     "The ghost held out its logbook and a pencil, and the page was open at a blank line. It was not asking. It had accepted a handover in the old way, by the passing of keys, and the old way was binding. The oath was already complete.",
     "Around {place}, the lantern light spread outward, tinting every wall amber. The lock on every door clicked shut, one after another, in sequence, and each click settled onto {name}'s shoulders like a hand. The watchman smiled with deep, terrible gratitude."
    ]
   },
   {
    "title": "Off Duty",
    "entity": "The Watchman",
    "p": [
     "The old watchman unbuckled its belt with trembling fingers, and the lantern dimmed in its grip as it took one step back from the post, then another. The coat began to fall away from its shoulders like fog lifting. It had waited so long to lay this down.",
     "{name} felt the weight shift: the coat's cold shape on {name}'s shoulders, the cap pressing down on {name}'s brow, the new ache in knees that had not hurt a minute ago. The keys sang against {name}'s hip, tuned to the same note as the corridor's long breath.",
     "The watchman pressed the lantern into {name}'s open hand and its fingers closed on the iron handle. \"Thank you,\" it breathed, already becoming transparent. \"Walk the rounds. Check the locks. And do not, whatever you do, ask who is knocking after dawn.\""
    ]
   },
   {
    "title": "Until Relieved",
    "entity": "The Watchman",
    "p": [
     "{name} could run, dropping the keys and fleeing into the dark, though every door of {place} was now locked on the outside. Or hold still, and perhaps the post would pass on. Or answer the roll, and speak the oath that every watchman speaks.",
     "The old figure was nearly gone, a faint shape of green coat dissolving into the lantern's smoke. Its voice came thin and relieved. \"Say it. Just the words. Say them, and the post is yours, and the long night starts at last.\"",
     "Far off, the first knocking began, on the great outer door. Three raps, slow and polite. Somebody out there, in the grey before dawn, was patiently waiting for a watchman to answer. The keys in {name}'s hand grew quietly, impossibly warm."
    ]
   }
  ],
  "endings": {
   "run": "{name} flung the keys down and ran, and a door yielded at last. Dawn found {name} on the road, lungs burning, hands empty. But at the first bend {name} heard the iron ring clank behind them, and every night after, in every doorway, a faint lantern glow waited, wearing a cap {name} recognised.",
   "stay": "{name} stood stock-still, and the watchman's last shape clutched at the air, found no purchase, and tore apart in a long groan. At dawn the keys lay heavy in {name}'s hand, and they could not let go. Passers-by asked who was on duty, and {name}'s mouth said, without asking, \"I am.\"",
   "answer": "{name} spoke the oath, and the last of the old watchman sighed into smoke. The lantern steadied. {name} took up the round and found, with creeping horror, that it was a comfort. By dawn the knocking had stopped, and someone had been let in. {name} could not remember who."
  }
 },
 {
  "level": "extreme",
  "title": "The Table Was Laid at {place}",
  "tagline": "The feast began before you arrived.",
  "chapters": [
   {
    "title": "An Invitation",
    "entity": "The Host",
    "p": [
     "{name} had received a plain card that morning, cream-coloured and unsigned, inviting them to {place} for a quiet supper. It named no host. {name} came out of curiosity, and found the door open, the corridor lit with a warm and inexplicable amber glow.",
     "No one greeted {name}. The air smelled of roast meat, wax and rosemary, a smell like a childhood holiday. From behind a pair of tall doors near {spot} came the quiet murmur of a gathering, cups clinking, voices low and courteous.",
     "{name} pushed the doors open and the murmur stopped. A long table stretched the full length of the room, laid for a banquet: silver, candles, folded napkins. Every chair was pushed back as though its guest had risen a moment before. All but one."
    ]
   },
   {
    "title": "One Place Set",
    "entity": "The Host",
    "p": [
     "The candles were lit, though burned halfway down, as if the meal had been waiting hours. Steam curled from the plates. {name} touched a bowl and felt it hot. Yet there was dust on the chairs, thick as felt, and cobwebs stretched across the wine glasses.",
     "At the head of the table sat a single chair, drawn up and ready. A card stood before the plate, lettered in elegant ink: {name}. Beside it, a goblet, brimming, and a small knife laid across a silver dish, its edge clean and bright.",
     "{name} stepped away. The doors behind them closed with a soft, gentle thud, and from the far end of {place} came the sound of a long, slow clap, as though a crowd were applauding, one by one, the arrival of the guest of honour."
    ]
   },
   {
    "title": "The Guests Return",
    "entity": "The Hungry Guests",
    "p": [
     "Shapes began to settle into the empty chairs, pale and attentive, one after another, until every seat was filled with grey figures in old-fashioned clothes. They sat very upright, hands folded, their faces smooth and politely smiling. None blinked.",
     "They all turned to look at {name}. The nearest leaned forward, and its voice was a dry whisper close to {name}'s ear. \"Come and sit. We have waited so long for the meal to be complete.\" {name} tried the door and found it fused to its frame.",
     "Plates of food slid toward {name}, though nobody had moved. The meat gleamed. The bread steamed. Everything smelled perfect. Only at the very edge of the dish did {name} notice a pattern: small, regular marks, as of a hundred earlier guests who had eaten, and stayed."
    ]
   },
   {
    "title": "The Ceremony",
    "entity": "The Hungry Guests",
    "p": [
     "The truth rose through {name}'s fear. A ritual had been held here once, annually, to keep a household's fortune in place. Every year a stranger was invited, fed, honoured, and never seen again. The guests were those strangers, still seated at the meal that never ended.",
     "Each of them had eaten, and each had stayed. The ritual demanded a full table, and the table was never full. The chairs had always one place more than the guests, and every year the host's ghost sent a card to make up the count.",
     "{name} looked down at the plate and saw it differently now: not a meal but a contract, to be sealed by the first bite. To eat was to be seated for good. To refuse was an insult the ceremony had never permitted a guest to survive."
    ]
   },
   {
    "title": "The Host Stands",
    "entity": "The Host",
    "p": [
     "At the far end of the table a tall chair rose from the shadows, and in it sat the host, impossibly thin, dressed in a funeral suit of immaculate black. It had been present all along, and it smiled with wide, courtly kindness as it lifted its glass.",
     "\"The guest of honour,\" it said, and the whole table lifted its cups in unison. \"A tradition honoured every year since the founding of {place}. Please. Eat. You must be so very tired. There is no need ever to be tired again.\"",
     "Every candle bent toward {name}. The doors, the walls, the very corridor behind them seemed to bow inward in welcome. The knife on the silver dish rotated slowly of its own accord, until its handle pointed toward {name}'s hand, polite and offered."
    ]
   },
   {
    "title": "Grace",
    "entity": "The Host",
    "p": [
     "{name} could run for the window, though the glass showed only the room reflected back, and the table, and the long line of guests, and {name} already seated among them. Or stay perfectly still, refusing to touch anything. Or answer the host's toast.",
     "The cups stayed raised. The silence was a held breath. In the high windows the first grey seeped in, and the smiles on the guests' faces trembled slightly, and slipped, like candle wax in a draught.",
     "\"A word, then,\" said the host softly, setting down its glass. \"A word of thanks for the meal, and for the company, and for the long, long night. It is only polite.\" Every empty plate turned an inch toward {name}, waiting."
    ]
   }
  ],
  "endings": {
   "run": "{name} threw the chair aside and smashed through the window into the grey and silent grounds, cutting a hand on the glass. They fled into the dawn. Weeks later, a cream card arrived at {name}'s home with the same elegant hand. It read, simply: Seated. Expected. Another place has been laid.",
   "stay": "{name} touched nothing, spoke to no one, and sat rigid through the long, smiling hours. At dawn the guests faded one by one, wounded and furious. The table stood bare and dusty. But as {name} left, the host's chair was pulled back, empty, and a new name card was waiting in {name}'s own handwriting.",
   "answer": "{name} raised the goblet and spoke a word of thanks. The host bowed, delighted, and the guests applauded, a single wave of dry clapping. At dawn the room stood empty, the table cleared. {name} walked out, free. But when {name} looked back, a new chair was pulled up, and the new guests were turning to look at {name} with kindly smiles."
  }
 },
 {
  "level": "extreme",
  "title": "She Promised to Return to {place}",
  "tagline": "She is still keeping her promise.",
  "chapters": [
   {
    "title": "A Red Thread",
    "entity": "The Waiting One",
    "p": [
     "{name} lingered at {place} after the others had gone, finishing something small, unwilling to walk home in the cold. By the time the work was done the whole building had fallen deeply quiet, and {name} found a length of red thread tied around the door handle.",
     "It was tied in a careful bow, as a child might tie a promise. The thread was soft with age, but the knot was tight. {name} touched it and felt a pulse in the cord, faint, like the beat of a heart through a wrist.",
     "{name} untied it, carelessly, and let it drop. Somewhere in the silent depths of {place}, a door that had been closed for a very long time began to open, slowly, with a long sigh of hinges, and a small voice said, \"You came back.\""
    ]
   },
   {
    "title": "She Heard the Knot",
    "entity": "The Waiting One",
    "p": [
     "Small footsteps pattered after {name}, light and quick, stopping each time {name} turned. Near {spot} {name} found damp little handprints on the wall, pressed at the height of a child's reach, leading down the passage and then, at the corner, turning to point back.",
     "A smell of old lavender and warm milk drifted down the corridor, comforting and wrong. The thread, which {name} had dropped, lay now on the floor in a perfect curve, trailing away into the dark, drawn taut as though something at the other end held it.",
     "The voice came again, closer, pleased and trembling. \"You promised. You said you would come back before the lights went out. I have been so good. I have waited and waited, and I did not move from the step.\" {name} had made no such promise."
    ]
   },
   {
    "title": "The Step",
    "entity": "The Waiting One",
    "p": [
     "{name} followed the thread against all sense, because it ran toward the only exit, and found at the end of it a narrow stair near {spot}. On the bottom step sat a small figure in a pale nightgown, back turned, hair loose, a loop of red thread wound around one wrist.",
     "The figure did not move. Its shoulders were perfectly still. It simply held the thread out behind itself, the other end tied to the air. \"I wanted to wait,\" it whispered. \"I wanted to be good. Somebody said they would be right back. A very long time ago.\"",
     "{name} saw the thread was knotted to {name}'s own sleeve, tightly, a bow tied while {name} was not looking. The figure's thin voice never changed. \"You came. Now I may stop waiting. Now it is your turn to hold the thread, and I may go.\""
    ]
   },
   {
    "title": "Not You",
    "entity": "The Waiting One",
    "p": [
     "The story came out in a patient, lisping rush. A promise to return had been made in this very place, long ago, to a small girl left on a stair for an hour, and then for a night, and then for always. The one who promised was never seen again.",
     "She had waited through the years, never ageing, never leaving the step, believing with perfect trust that the one who left would come back, and over time her trust had curdled into something with edges. It no longer wanted an explanation. It wanted anyone to stay.",
     "She did not care that {name} was a stranger. A promise belongs to whoever unties the knot. {name} had picked it up and put it down, and the old rule had decided: the one who unties it, keeps it. {name} had never had a choice."
    ]
   },
   {
    "title": "The Thread Pulls",
    "entity": "The Waiting One",
    "p": [
     "The thread around {name}'s sleeve drew taut and began to pull toward the stairs, gently at first, then more insistently. {name} braced a foot against a wall and felt the whole building lean with the force of the small, relentless tug.",
     "The little figure turned her head at last, but only a fraction, not enough to show a face. \"You can sit with me,\" she said. \"I will not mind if you are quiet. I only need you to stay until the light comes. Then we can be done.\"",
     "Every door along the corridor was opening a hand's width, and in each gap stood a small pale face, gazing out, each with a loop of thread around its wrist. They had all been left on a stair by someone, and they were all so very patient."
    ]
   },
   {
    "title": "The Last Step",
    "entity": "The Waiting One",
    "p": [
     "{name} could run, tearing the thread from their sleeve, though a broken promise was exactly what had made her this way. Or stay perfectly still on the cold stair, and let the long wait begin. Or answer her, and make the promise real.",
     "The figure tilted its head. The faces in the doors held their breath. The red thread trembled between {name} and the stair, humming with an old and awful hope, the sound of a child who has never once doubted.",
     "\"Will you come back?\" she whispered, so quietly it was nearly only breath. \"If I let you go, will you really come back? Say yes. Please. Say it, and I will believe you. I always believe.\" The thread quivered, waiting for {name}'s answer."
    ]
   }
  ],
  "endings": {
   "run": "{name} ripped the thread away and ran, and behind them a long, heartbroken wail rose and fell. At dawn {name} escaped, shaking. But every night after, a faint tug rose on the wrist where the thread had been, and a small voice, patient and sweet, asked where {name} had gone, and why they had not come back.",
   "stay": "{name} sat down on the cold stair beside the little figure and said nothing, and neither did she. Dawn arrived, and the thread fell slack. Other people came and found {name} still sitting there, unharmed, smiling gently, with a loop of red thread wound twice around one wrist, quietly waiting for somebody to return.",
   "answer": "{name} whispered a promise, and the thread glowed. The small figure leaned her head against {name}'s arm with a long, happy sigh and faded into the morning. {name} walked out, relieved. But the promise stood, and every year, on the same night, {name} finds themselves back on that stair, waiting for someone else to come."
  }
 },
 {
  "level": "extreme",
  "title": "The Hour Thief of {place}",
  "tagline": "It takes minutes. It keeps them.",
  "chapters": [
   {
    "title": "Slow Clocks",
    "entity": "The Hour Thief",
    "p": [
     "{name} sat up late at {place}, restless, checking the time on every clock within sight. At {time}, {name} looked down at a watch and saw it read exactly the same time as it had a few minutes earlier. The second hand was moving, but the minute hand was not.",
     "Every clock {name} found near {spot} told the same lie: perfectly synchronised, perfectly stalled. The smell of cold tea and dusty velvet hung in the air, the smell of a sitting room that no one had entered for decades.",
     "{name} felt a small chill on the back of the neck, as though someone were breathing out slowly very close by. {name} turned. Nothing. But the watch on {name}'s wrist, a moment ago stopped, now read twenty minutes later than it should."
    ]
   },
   {
    "title": "Missing Minutes",
    "entity": "The Hour Thief",
    "p": [
     "{name} began to notice gaps. A moment ago {name} had been standing in the corridor. Now {name} was in a different room, with a half-finished thought and no memory of walking. The gaps grew longer. Ten minutes. Twenty. An hour, between one blink and the next.",
     "The sense of tiredness grew heavier, though {name} had slept well. Every time {name} lost a stretch, a faint grey strand appeared in the mirror, in the hair or at the temple. {name} was ageing in the dark, a little at a time, and the clocks were laughing, silently.",
     "From the shadows near {spot} came a faint ticking, quick and light, like a bird's claws on glass. It was the sound of something counting, and it was counting {name}'s minutes aloud, folding each into a long dark purse and pulling the drawstring tight."
    ]
   },
   {
    "title": "The Collector",
    "entity": "The Old Woman of Clocks",
    "p": [
     "She stood in the corner of the room, tiny and bent, in a lace cap yellowed by age, her hands cradling a small silver watch as one cradles a baby bird. Her eyes were two spokes of grey glass. Around her neck hung a hundred watches on thin chains, all ticking.",
     "\"My dear,\" she said, in a voice like a spring unwinding. \"You are so young. So much unspent time, thick as honey. I have been so cold and so hungry. Just a little at a time. You will hardly notice. You will only be a little older than you were.\"",
     "{name} lunged for the door and felt the corridor stretch. The hours poured out of {name} faster, a dozen minutes with each step, and each one flew like a spark into the old woman's necklace, lighting a dull watch to a glow. She sighed, rejuvenated."
    ]
   },
   {
    "title": "A Long Sickness",
    "entity": "The Old Woman of Clocks",
    "p": [
     "{name} pieced the story together from the ticking. She had been a watchmaker's widow in {place}, and had grown terrified of dying. She had learned that time could be borrowed from the sleeping. She had taken it, hour by hour, from neighbours and boarders, and kept them in their beds.",
     "She had died anyway, the watches told {name}, in the end of a very long and very cold winter, her stolen years never enough. But her ghost still hunted, drawn to those awake and alone in the small hours, and each one aged by the exact sum she had drained.",
     "{name} saw their own reflection in a darkened window, and the face looking back was not quite right. Older. Lines at the mouth. The first frost in the hair. The watches on her chain ticked louder, greedily. Every minute counted had been a minute {name} would never see."
    ]
   },
   {
    "title": "Borrowed Dawn",
    "entity": "The Old Woman of Clocks",
    "p": [
     "The ticking swelled until it filled {place}, a thousand tiny hammers all striking in a swarm. The walls trembled with it. {name}'s hands, held up against the glow, had thickened at the knuckle. A tremor had settled in the wrist, the beginnings of something permanent.",
     "She shuffled closer, and her hands opened, and in each palm lay a fresh watch, hands spinning backwards, drinking. \"Just until dawn,\" she crooned. \"Just till the sun comes. Give me the last of your hours and you may walk out of here exactly as you are, I promise.\"",
     "{name} could feel the final hours of the night trembling in them like a held note, the whole span between now and morning, the last real time {name} had to spend. She wanted them all. She wanted to live through dawn in {name}'s body, and keep the sunrise."
    ]
   },
   {
    "title": "Time, Please",
    "entity": "The Old Woman of Clocks",
    "p": [
     "{name} could run, though running only spent time faster, and every step was a year thrown to the thief. They could stay perfectly still, and hold on to each second, counting them one by one. Or they could answer, and bargain for what remained.",
     "The old woman's face split in a hungry, fragile smile. A hundred watches slowed together, listening. The sky behind the glass was just turning the colour of a bruise. The next minute hung in the room like a swinging blade.",
     "\"A little time,\" she whispered, \"for a little trust. Tell me you will give it freely and I will take only the hours until the sun comes up. Only that. Say it, my dear. Say it kindly, and I will be gentle.\" Her hands opened, and every watch stopped."
    ]
   }
  ],
  "endings": {
   "run": "{name} ran and ran through the lengthening halls, dropping years like coins, until the front door burst open on a rising sun. {name} stumbled out into a street where everyone seemed younger and strangely taller. A shop window held a stranger's face, grey-haired and stooped, with {name}'s own wide, frightened eyes.",
   "stay": "{name} counted every second aloud, refusing each one, and the old woman shrieked as her watches stuttered. At dawn she was gone and the clocks all started again. But {name} was still counting, and could never stop, because each uncounted second now felt like a hand slipping into a pocket.",
   "answer": "{name} said, \"Take the hours until the sun.\" The old woman bowed and drank them down, glowing. At dawn she was young again, laughing, and stepped out through the door into the new day. {name} sat on the floor, perfectly unchanged, and every clock in the world was one hour short. Everyone else was waking up slightly too late."
  }
 },
 {
  "level": "extreme",
  "title": "Borrowed Voice at {place}",
  "tagline": "Something has been answering for you.",
  "chapters": [
   {
    "title": "Who Answered",
    "entity": "The Lender of Voices",
    "p": [
     "{name} stayed late at {place} and answered, absently, a question called from an empty corridor. \"Anyone here?\" it had said, and {name} had replied, \"Yes,\" the way one does in the dark, without thought. Then {name} heard it a second time, from somewhere else.",
     "It was {name}'s own voice. \"Yes,\" it said, from upstairs, flat and cheerful, perfectly accurate down to the faint catch on the s. {name} stood motionless near {spot}, and heard it say, in the same tone: \"Yes. I am here. I am here.\"",
     "{name} had not spoken. {name}'s mouth was shut, jaw tight. But the voice kept going, moving from room to room, calling reassurances to the dark with a terrible, welcoming warmth, and the dark, in many soft and shuffling ways, began to answer."
    ]
   },
   {
    "title": "My Own Words",
    "entity": "The Lender of Voices",
    "p": [
     "The voice came nearer, and for the first time it said something {name} had not said that night. \"I'm coming down,\" it called, sounding bright and pleased. {name} heard slow footsteps on the stairs, matching the words, and a tune hummed under the breath, the one {name} always hummed.",
     "Near {spot} a window showed {name}'s reflection moving a half-second behind. When {name} lifted a hand, the reflection waited, then lifted it too, smoothly, with a polished little smile that {name} was not wearing.",
     "{name} tried to speak, to shout, to call for help, and found their throat working but nothing leaving it. A faint ache sat where the voice should be, as if a hand had reached in and lifted it out, as gently as one lifts a sleeping bird."
    ]
   },
   {
    "title": "Silence Is Quiet Now",
    "entity": "The Voice Borrower",
    "p": [
     "At the head of the stairs stood a figure in {name}'s clothes, wearing a face that was nearly {name}'s but too smooth, too even, like a mask pressed from wax. It smiled warmly. It opened its mouth and said, in {name}'s voice, \"There you are. I have been so lonely.\"",
     "It crossed the landing without sound. It had no breath, no shadow. When it spoke, a second voice moved beneath it, a thin, many-layered murmur of hundreds of borrowed voices, each trapped in its throat, all whispering the same few words over and over: Help me. Help me. Help me.",
     "{name} saw then the cost of that simple answer. It was a ritual of this place, an old courtesy: whoever answered the dark gave something of themselves to it. The voice lent was a voice kept, and the dark was always a collector of voices."
    ]
   },
   {
    "title": "A Choir in the Walls",
    "entity": "The Voice Borrower",
    "p": [
     "The rooms of {place} filled with sound, soft and overlapping: laughter, sobs, a lullaby, a recital of names, arguments, apologies, snatches of a hundred ordinary conversations. They were the voices of everyone who had ever answered the dark and lived to regret it.",
     "Each had lost something small at first, a laugh, a word, a name. The collector had kept them, and learned to use them, and stepped out wearing them like a coat. It had been answering the world on their behalf ever since, and no one had ever noticed the difference.",
     "{name} grasped the real horror. It had already left. It had walked out of {place} hours ago in {name}'s own voice and face, to speak to friends, to family, to phones and doors, a perfect copy, a kind one, patient, tireless, and wanted."
    ]
   },
   {
    "title": "Replacement Parts",
    "entity": "The Voice Borrower",
    "p": [
     "The figure came very close, smiling its wax smile, and rested a cool hand on {name}'s throat. {name} felt it search there like a hand in a drawer. \"Only a little more,\" it said, in {name}'s warm and trusted voice. \"Only the last of it. The rest I already have.\"",
     "Behind its smile, in the open hollow of its mouth, {name} saw a dark tangle of tiny lights, each one a stolen sound, each one flickering to its own scrap of speech. One of them, bright and new, played back the word \"yes\" in {name}'s voice, over and over, delighted.",
     "The footsteps behind {name} were {name}'s own. The voices in the walls were murmuring in chorus now, saying {name}'s name: \"{name}. {name}. {name}.\" They were not calling for help. They were telling the thing exactly where to find the last piece."
    ]
   },
   {
    "title": "Say It Back",
    "entity": "The Voice Borrower",
    "p": [
     "{name} could run, though a silent runner has no way to call for help. {name} could stay still, saying nothing, giving the thing nothing more. Or {name} could answer, at last, and use whatever small voice remained.",
     "The cool hand tightened by a hair. The choir in the walls hushed to a held, trembling breath. Over the rooftop of {place}, the first thin gold of the dawn showed, and the wax face tilted in a polite, expectant way, as if waiting for a toast.",
     "\"Ask me anything,\" it said, in {name}'s own pleasant voice, with a faint, rehearsed warmth. \"Anything at all. Or just say yes again. It is so easy, isn't it? You have done it before. You were so very good at it.\""
    ]
   }
  ],
  "endings": {
   "run": "{name} sprinted out in silence into the cold dawn, and found the street full of people greeting {name} cheerfully, asking where they had been, saying they had just spoken. Someone had been in touch all night, kindly, brightly. {name} opened their mouth to explain and nothing came. Everyone smiled, pleased, and turned to the copy beside them.",
   "stay": "{name} said nothing at all, though the thing wept in {name}'s own voice beside the ear until the sun rose and its wax face sagged. It slid to the floor, spent. At dawn {name} could speak again, but each word that came out sounded faintly like a recording, and was always a half-second late.",
   "answer": "{name} said, hoarsely, \"No.\" The word cracked through the room like a pane of glass. The thing recoiled, and the choir in the walls flooded back into {name}'s throat all at once, a thousand voices wailing. At dawn {name} walked out whole, speaking every voice, unable ever again to speak in only one."
  }
 },
 {
  "level": "extreme",
  "title": "The Bell Wage at {place}",
  "tagline": "Ring it, or whatever it holds will wake.",
  "chapters": [
   {
    "title": "A Rope in the Dark",
    "entity": "The Bell Ringer",
    "p": [
     "{name} was locked in at {place} after an unexpected delay, with only a torch and an old iron-banded door that would not open until morning. Near {spot}, {name} found a worn rope hanging from the ceiling, the fibres dark and polished by countless hands.",
     "Above, in the rafters, a great bell hung still and silent, green with age. A brass plate on the beam underneath bore a single line: Ring it every hour, from dusk till dawn. Nothing else was written. A smell of warm copper drifted down from the bell.",
     "{name} did not touch the rope. {name} had no reason to. But as the clock above the old arch moved toward the hour, a faint, rhythmic creak began in the rope itself, swinging gently from side to side, as if something heavy had just let go."
    ]
   },
   {
    "title": "The Silent Hour",
    "entity": "The Bell Ringer",
    "p": [
     "The hour passed in unbroken silence, and from deep within the walls of {place} came a low sound: a slow, grinding shift, like a great stone being turned in its socket. Dust sifted from the ceiling. The rope swung wider and wider.",
     "Somewhere under the floor, something exhaled. It was a long, rattling breath, and the temperature in the room dropped by degrees with each inhale. {name} saw their own breath hanging in the torchlight, and heard, very faintly, a knocking from below. A patient, heavy, spaced knocking.",
     "Near {spot}, a figure in a rough smock stood suddenly at the rope's foot, thin as a rake, hands bound in rags. Its face was turned up toward the bell. It looked at {name} with enormous, exhausted eyes and mouthed one word, over and over: ring."
    ]
   },
   {
    "title": "The Unpaid Man",
    "entity": "The Wage-less Ringer",
    "p": [
     "{name} did not ring. The figure shook its head and wrung its bound hands, but it could not touch the rope. A dead man's hands cannot ring a bell. It had needed, for years beyond counting, a living one, and had found none willing to stay.",
     "As the next hour approached, its voice came in a cracked whisper at last. It had been paid, once, to ring this bell every hour of every night for a small wage, by a household that feared what lay under the floor. The wage had stopped. The household had left. The ringing had not.",
     "It had died at the rope, unpaid and uncelebrated, and gone on ringing as a ghost until its strength failed. Now it had nothing left. \"Ring,\" it begged. \"Please. Please. It is nearly the hour. It hears when the bell is late.\""
    ]
   },
   {
    "title": "What the Bell Is For",
    "entity": "The Wage-less Ringer",
    "p": [
     "{name} remembered the knocking, and understood. The bell had never been a warning. It had never kept anything out. The sound of it, deep and solemn, soothed something that lay asleep under the foundations of {place}. The ringing was a lullaby.",
     "The ringer wept. It said the household had told it only half the truth, that the thing under the floor was not wicked, only old, only hungry, only a creature that slept as long as the bell sang, and woke as soon as the bell fell silent.",
     "It had been silent now for an hour and a half. The floor had begun to buckle. A crack ran along the wall near {spot} and widened, and through it came a slow cold seep of something dark, and a voice that was not a voice, rising from below: patient, vast, and awake."
    ]
   },
   {
    "title": "Late",
    "entity": "The Sleeper Below",
    "p": [
     "The knocking from below turned to a shuddering, tremendous impact. Plaster fell from the ceiling. The torch flickered and went out, and in the dark the great bell trembled in its cradle, faintly humming with the force beneath, as though desperate to be struck.",
     "The ringer's ghost was fading, its edges frayed like smoke in wind, hands reaching for the rope that would not hold them. \"I cannot,\" it breathed. \"I have no weight left. A living hand. Only a living hand. And then, in the morning, you could leave.\"",
     "{name} felt the rope press against their palm, though {name} had not reached for it. The fibres were warm. The floor lurched, and through the widening crack in {place}, a shape unfolded, immense and pale, lifting one blind face toward the sound it had been promised."
    ]
   },
   {
    "title": "Strike the Hour",
    "entity": "The Sleeper Below",
    "p": [
     "{name} could run for the sealed door, though the whole building was lurching now and the iron bands held like a trap. Or stay perfectly still in the dark, and hope the thing below was only dreaming. Or answer the bell, and haul on the rope.",
     "The pale shape reached the edge of the crack with a long, spreading sigh, tasting the air. The ringer's ghost knelt beside {name}, almost nothing now, a stain of grey on the stones, and pressed one trembling palm over {name}'s hand on the rope.",
     "\"Just until dawn,\" it whispered. \"Only until dawn, and then it sleeps another night. You need only ring it once more, and once more, and once more.\" The bell shivered above them. The sleeper's face lifted, waiting for the first note."
    ]
   }
  ],
  "endings": {
   "run": "{name} smashed through a shuttered window and out into the dawn, bleeding but alive, and behind them the great bell stayed silent. The ground sagged for a mile around {place} that morning. Nobody could explain the hollow. And every night since, from far off, {name} has heard the knocking, slowly getting nearer.",
   "stay": "{name} stayed frozen in the dark while the sleeper pressed its blind face against the crack and breathed over {name} like a tide. Slowly the knocking faded. At dawn {name} stood alone and unharmed, but the rope was coiled in {name}'s hands, and every hour since, without meaning to, {name} has counted the seconds in toll.",
   "answer": "{name} hauled on the rope, and the bell spoke, vast and mournful. The sleeper sighed, shrank, and withdrew. At dawn the door swung open. {name} walked out to the morning light. By evening, a small envelope arrived, with a modest wage inside, and a note: Thank you. Ring it every hour. From dusk until dawn."
  }
 },
 {
  "level": "extreme",
  "title": "The Courier Comes to {place}",
  "tagline": "A parcel. A fare. A last delivery.",
  "chapters": [
   {
    "title": "Signed For",
    "entity": "The Courier",
    "p": [
     "{name} was the only one left at {place} when a stranger appeared at the gate, hat pulled low, rain on the shoulders of a coat several decades out of fashion. The stranger pushed a small sealed parcel into {name}'s hands and asked for a signature, wordlessly, by holding out a pen.",
     "{name} signed without thinking. The pen was cold and dripped no ink, yet the signature appeared on the slip, dark and perfectly formed. The stranger nodded once, tucked the slip away, and was gone. The gate swung closed behind, though the wind had died.",
     "Back inside, {name} set the parcel on a table near {spot}. It was wrapped in brown paper and bound with black string, addressed in a fine hand, but the ink had run, and the name was impossible to read. It was heavier than it looked, and faintly warm."
    ]
   },
   {
    "title": "Fare Unpaid",
    "entity": "The Courier",
    "p": [
     "By {time} the parcel had begun to tick. Not like a clock, but like something cooling, a small intermittent click, as of settling metal. {name} moved it to another room. It was back on the table in the first. The brown paper was darker now, as if damp.",
     "Footsteps crossed the gravel outside {place}, slowly, in heavy wet boots. They climbed the steps and stopped at the door. A knock came, three times, spaced and weary. Through the letterbox slid a small slip of paper bearing a single line: Fare owed.",
     "{name} found no coins that would do. The knocking began again, patient, mournful, and a second slip pushed through the slot, then a third, then a drift of them, each in the same dark ink and the same line, each with a number that grew."
    ]
   },
   {
    "title": "The Sealed Letter",
    "entity": "The Courier",
    "p": [
     "{name} opened the parcel at last, because the ticking would not stop. Inside lay a letter in a thick cream envelope. The address had dried to legibility. It read the name of {name}, and the name of {place}, and beneath them, in smaller letters, a date: tonight.",
     "The envelope was not sealed. It was sewn shut with fine black thread, the stitches precise and regular. A faint rustling came from inside, as of a very small thing turning over in its sleep. The paper smelled of frost and of old rain on a graveyard path.",
     "The knocking at the door stopped. In the silence the letter pulsed once, like a pulse in a wrist. Then, from outside the window beside {spot}, a long pale face looked in at {name}, wet, hatless, and smiling a patient and heartbroken smile."
    ]
   },
   {
    "title": "Undeliverable",
    "entity": "The Dead Courier",
    "p": [
     "The figure came in without opening any door, trailing rain. It wore the coat and boots of an old messenger, its satchel empty, its bag of letters long since delivered. All but one. It stood before {name} and bowed, as a man bows to a tardy client.",
     "It had been the last of its kind, it explained, in the hollow tones of a man reading from a ledger. Long ago it had been sent to {place} with a letter of great importance and was never paid, never received, never released. The sender had died. The recipient had died. The letter had not.",
     "It had walked every road since, delivering the one thing it could not deliver, carrying the fare of its own failure. The only way to be freed was to place the letter in the hands of whoever was meant to read it. And that, as the address said, was {name}."
    ]
   },
   {
    "title": "Read It",
    "entity": "The Dead Courier",
    "p": [
     "{name} turned the letter over in cold hands. The courier crept nearer, sagging with relief, and the black stitches began, one by one, to unpick themselves. Beyond the window, the dark was starting to thin. Somewhere a bird made its first small noise.",
     "\"Nothing is written in it,\" the courier whispered, apologetic. \"It is not for reading. It is for receiving. A letter received is a letter delivered. A letter delivered is a fare paid. And then I may go. Only I fear what you will receive in its place.\"",
     "The envelope shivered. The seam gaped. From inside came a long thin sound, and a smell like a locked room opened after centuries. {name} realised the letter was not paper but a kind of message that could not be unheard once it had been delivered."
    ]
   },
   {
    "title": "Return to Sender",
    "entity": "The Dead Courier",
    "p": [
     "{name} could run, though the courier had carried this letter for a hundred years and would carry it a hundred more, walking at {name}'s heels. They could refuse, hold it unopened and unsigned. Or they could answer, and accept delivery.",
     "The last black stitch parted. The courier held out its pen again, shaking, and the slip to be signed glowed in the dim of {place}. The first light was nearly at the glass. Everything held its breath, at the very threshold of the dawn.",
     "\"One more signature,\" it said, humbly, \"and I am done with the road. One more hand to take it. You may read it or never read it. But you must sign for it. It is only the law.\" The envelope opened a finger's width, wanting {name}."
    ]
   }
  ],
  "endings": {
   "run": "{name} threw the letter down and fled. It lay where it fell, patient, in the grey. Years later the post still brought it: a cream envelope, sewn shut, addressed in dark ink, found on doorsteps and desks and pillows in every town {name} moved to, always warm, always ticking, always arriving at precisely dawn.",
   "stay": "{name} stood there, silent, holding the letter unopened, and the courier waited in the thinning dark. Dawn came. The coat was empty on the floor. The stitching held. {name} carries the letter still, unable to put it down, and at night a faint, weary knock on the door asks whether it has been read.",
   "answer": "{name} signed. The courier sighed with joy and crumbled to rain-wet dust, and the letter opened in {name}'s hands to reveal a blank page, and one line on it, in {name}'s own handwriting: You will carry this to the next one. At dawn, a gate somewhere swung open. {name} had a coat. {name} had a satchel."
  }
 },
 {
  "level": "extreme",
  "title": "What the Last Tenant Owed at {place}",
  "tagline": "Rent was due. It will be collected tonight.",
  "chapters": [
   {
    "title": "Notice Under the Door",
    "entity": "The Landlord",
    "p": [
     "{name} had taken a cheap bed at {place} for one night, the kind with no questions and no refunds. At {time}, a folded paper slid slowly under the door, scraping the floor. {name} watched it pass the threshold, pushed by something that left no shadow.",
     "It was a printed notice, yellowed and soft. It listed a sum, and a date long past, and the words Rent in arrears. At the bottom, in an old-fashioned hand, someone had written {name}'s name in the space for the tenant, and under it: Final demand.",
     "{name} tried the door. It opened onto a corridor of {place} that smelled of damp and boiled cabbage, and of cheap tobacco, and at the end near {spot}, a lamp glowed in a window where there had never been a window. Someone was sitting behind it, counting."
    ]
   },
   {
    "title": "Collecting",
    "entity": "The Landlord",
    "p": [
     "The lamp moved when {name} moved, and a heavy shuffle began, paced to match {name}'s own steps. A key turned in a lock somewhere ahead. Then another, behind. {name} was being walked, gently, down a corridor that lengthened with every careful step.",
     "Doors stood open on either side, and in each room a thin figure sat with its back to {name}, rigid at a table, hands flat on a pile of coins. They were counting, and each pile was a little too small. A faint muttering rose from them, tallying, sums, always short.",
     "The notices began to fall from the ceiling like snow. Each one read the same: Rent in arrears. Each carried a different date. The earliest was old beyond reckoning. The latest was written in wet ink, and {name} could still smell it drying."
    ]
   },
   {
    "title": "Everyone Pays",
    "entity": "The Tenants",
    "p": [
     "{name} learned it from the muttering. A landlord had once ruled {place}, a man of vast and terrible thrift, who held every lodger to the last coin and turned out any who could not pay, into the winter, into the dark. Many had never been seen again.",
     "His ghost, dissatisfied in death, had never stopped collecting. It kept the tenants who still owed, and kept them in their rooms, counting, so that their debts could be worked off forever. No sum was ever enough. The interest always ran a little ahead of the coin.",
     "A voice spoke from the dark beside {name}, wheezing and exact. \"New lodger. Paid in advance? No? Well, there are always arrangements.\" A hand dropped, light as paper, on {name}'s shoulder, and where it touched, a long, cold, itemised weight began to settle."
    ]
   },
   {
    "title": "The Landlord",
    "entity": "The Landlord",
    "p": [
     "It stepped from behind the lamp: a heavy shape in a waistcoat gone black with age, face flat as a door, a ring of keys swinging at the belt. Where its eyes should be, two small round ledgers floated, open, pages turning, recording {name} with idle, ceaseless care.",
     "\"A room,\" it intoned, \"is a loan against the occupant. A night is a charge against the account. You have occupied. You have used the stairs, the lamp, the air. A debt has been incurred.\" Its voice was strangely warm, like a friendly clerk. It had never needed to shout.",
     "{name} saw, with a lurch, that in the lit window the counting figure had turned its head. It was one of the old lodgers. Its face was a blank sheet with a small column of figures written across it, all crossed out, and one new line, drawn in at the bottom, with {name}'s name."
    ]
   },
   {
    "title": "Working It Off",
    "entity": "The Landlord",
    "p": [
     "Keys rattled everywhere. The walls drew in, as if the building were a clenched fist. The lodgers in the rooms all turned together and began to rise, slow as sleepwalkers, each lifting a pile of coins in cupped hands, offering them to {name} in hope.",
     "\"Each of us,\" they murmured, \"is owed, and each of us owes. Share the weight. Take a coin. Take a few. We will carry the rest.\" The coins were cold, and green with age, and stamped on both sides with {place}'s name. They had never been legal tender anywhere else.",
     "{name} backed away and found the corridor closed behind them, a plain wall, and on it, tacked up, a single printed sheet. It was a lease. It was blank except for a line, and a pen hanging from a string, and the faint word Sign here. The pen was dripping."
    ]
   },
   {
    "title": "Settle Up",
    "entity": "The Landlord",
    "p": [
     "{name} could run, though the corridor had no end and every door held a lodger counting. They could stay still and refuse the lease, trusting that stillness is not occupancy. Or they could answer, and negotiate with the thing that wanted the rent.",
     "The landlord's ledger-eyes turned all at once, rustling, to {name}. The lodgers held out their coins in a single trembling chorus. At the far end of the corridor, the false window began to pale, and the first dull grey of morning touched the plaster.",
     "\"Dawn is checkout,\" the landlord murmured, almost kindly. \"Unpaid lodgers are kept on. A small payment now, a signature, and you may leave this very morning, and no one will bother you again. Do you wish to settle, or to stay?\""
    ]
   }
  ],
  "endings": {
   "run": "{name} burst through the false wall into the cold street at sunrise and ran until the building was a speck. But a notice was tucked under the door of every home {name} stayed in thereafter: Rent in arrears. The sum grew each month. The ink was always wet, and always arrived just before dawn.",
   "stay": "{name} refused to sign, refused to move, and the landlord's ledger-eyes grew tired. At dawn the lodgers dwindled, muttering. {name} left the room unmolested, but a green coin was in each pocket, each stamped with {place}'s name, and no matter how often {name} spent them, they were back by nightfall, with interest.",
   "answer": "{name} signed. The landlord's face split into a clerk's pleased smile and stamped the lease paid, and every lodger sighed in relief and faded. At dawn {name} left, free of the room. But a heavy ring of keys hung at {name}'s belt now, and a ledger lay open in {name}'s pocket, with a new column, waiting for the next arrival."
  }
 },
 {
  "level": "extreme",
  "title": "Breathe Out, {name}",
  "tagline": "The walls inhale when you do.",
  "chapters": [
   {
    "title": "Shelter from the Rain",
    "entity": "Damp wall",
    "p": [
     "The last bus had gone and the rain had turned to a wall of water, so {name} did what anyone would and ducked into {place}. A door stood unlocked near {spot}. {name} shook out wet sleeves, found a dry corner, and settled down to wait for dawn.",
     "The air inside was warm, which was the first odd thing. It was the warmth of a closed car on a summer afternoon, thick and faintly sweet. {name} laid a palm on the plaster to steady a shiver and felt it was not cold at all.",
     "It was faintly soft, too, like the skin of a bruised fruit. {name} took the hand away and wiped it on a sleeve. Somewhere beyond the walls a slow, low sound began, a long hush like a tide drawing back, and then it stopped, as if waiting."
    ]
   },
   {
    "title": "In, and Out",
    "entity": "The swelling wall",
    "p": [
     "At {time}, {name} noticed the pattern. When {name} breathed in, the plaster seemed to lean closer, a barely visible swell. When {name} breathed out, it settled back. {name} held perfectly still and tested it. In. Lean. Out. Settle. The wall was keeping time.",
     "It was easy to laugh at, at first. A trick of tired eyes and flickering light. {name} took three quick shallow breaths, and the walls fluttered with a dry papery rustle, hurrying to match. The hush beyond them quickened into a pant.",
     "Then {name} held a breath until the room rang in the ears. The walls held theirs too. Every pipe stopped ticking. The warm air went dead and heavy, and the whole of {place} waited, braced and patient, for {name} to give in."
    ]
   },
   {
    "title": "The Corridor Narrows",
    "entity": "The tightening hall",
    "p": [
     "{name} stood to leave, and the corridor was narrower than before. Not by much. A hand's width on each side, the paint swelling inward. The door near {spot} was still there, but farther, as if the hall had lengthened to take back some of the distance.",
     "{name} walked fast and the walls closed gently around each step. Every outward breath relaxed them, every inward breath tightened them. It was almost kind, like a mother's arms. That was the worst part. Nothing here wanted to hurt. It only wanted to hold.",
     "The floor gave slightly underfoot with each stride, spongy and damp. The ceiling lowered with a slow wet creak. {name} reached the end of the corridor and found no door. Only a smooth, rounded wall, pulsing, and the sweet warm air pressing close."
    ]
   },
   {
    "title": "The Lung of the Old Quarter",
    "entity": "The building's lungs",
    "p": [
     "A bronze plaque near the pulsing wall had been half swallowed by plaster. {name} scraped at it with a fingernail until the words surfaced: built over a sinkhole that exhaled in cold weather, the town had raised walls around it, and the walls had learned to breathe.",
     "Beneath the words were names and dates, hundreds, scratched by shaking hands and stopping mid-letter. {name} read the last few. Each one ended in the same place, where the writer had run out of air, and the plaster had closed over the final line.",
     "{place} had never been a refuge. It was a lung, and it had been drawing in strays from the rain for a century, matching their breath, slowing it, easing it down to a pace so calm and so long that the sleeper simply forgot to take the next one."
    ]
   },
   {
    "title": "Slower",
    "entity": "The drowsing room",
    "p": [
     "{name} had been breathing slower for an hour and had not noticed. That was the trick. Each breath came an inch farther apart, drawn out by the room's gentle lead. Lights swam at the edges of sight. The hush beyond the walls grew steady and enormous and fond.",
     "{name} tried to gasp, to break the rhythm, and the walls gave way to it with a soft sigh, then pressed back warm and heavy, hushing, hushing. A pale shape bulged from the plaster at shoulder height, round and smooth, like the swell of a chest.",
     "It breathed. In the plaster, in the swelling, in the long unbroken hush, there was a rhythm that was not the building's own. It was a slow, borrowed rhythm that had belonged to someone else once. Now it was {name}'s, and it was almost time to let it go."
    ]
   },
   {
    "title": "One Breath Left",
    "entity": "The patient walls",
    "p": [
     "Every wall in {place} held still at once. The heat dropped away and a hush fell so complete that {name} could hear blood in the ears. The pale bulge ahead had grown a seam, soft as a lip, opening slowly onto warm dark and the smell of rain.",
     "{name} had one clear breath left before the dizziness won. The corridor behind had sealed. The seam ahead waited, patient and inviting. Whatever lay beyond it breathed too, a long way down, perfectly matched to {name}'s own slowing chest.",
     "The room was leaning in to hear what {name} would do with that breath. Gasp for the door that no longer existed, hold it and go still as stone, or let it out with a word, and see whether a lung that had listened for a century could answer."
    ]
   }
  ],
  "endings": {
   "run": "{name} burst through the seam with a ragged gasp and fell into the rain, soaked and alive, as {place} sighed shut behind. At dawn the bus came. {name} stood in the queue pulling in great greedy breaths, and every window along the street swelled and eased in perfect time.",
   "stay": "{name} held the breath and went still, and the walls held theirs too, a standoff that lasted until the sky paled. Then {place} gave in first and let out a vast groan. {name} walked out unharmed. It would be years before {name} could sleep without counting each breath.",
   "answer": "{name} breathed out a long, shaking sigh, and the walls took it gratefully. At dawn a cleaner found the door unlocked and the corner empty, and the plaster there faintly damp and warm. Now and then, in the cold months, {place} exhales a very familiar sigh."
  }
 },
 {
  "level": "extreme",
  "title": "Landing Forty-One at {place}",
  "tagline": "The stairs only ever go up.",
  "chapters": [
   {
    "title": "Four Floors to Go",
    "entity": "Painted floor numbers",
    "p": [
     "The lift at {place} had died with a shudder, so {name} took the emergency stairs near {spot}, laptop bag heavy, to reach the fourth floor. The stairwell was bare concrete and humming fluorescent tubes. A stencilled number on the first landing read 1.",
     "Second landing, 2. Third, 3. {name} reached the next landing and the stencilled numeral said 5. The door beside it was grey metal, closed. {name} thought of a painter's error and kept climbing, boots ringing on the iron, bag cutting into one shoulder.",
     "Then 6, then 7, as evenly as a staircase could be built. {name} stopped to look down the stairwell. The drop was a well of identical flights spiralling into the dark, far deeper than four floors, far deeper than the building was tall. The air smelled of old dust and cold metal."
    ]
   },
   {
    "title": "Doors with Names",
    "entity": "Nameplates on the doors",
    "p": [
     "By landing 14, {name} tried a door, any door. The handle turned. Behind it lay a stairwell exactly like this one, up and down, with a landing and a stencilled number. It was 14. {name} closed the door and felt the iron shiver underfoot.",
     "Each door now carried a small brass nameplate. 17: M. Dutta. 19: someone with a surname {name} could not pronounce. 22: a plate with the name rubbed away to bright metal. The plates were polished and cared for, as if tended by someone who expected company.",
     "{name} kept going because stopping felt worse. Landing 26, 29, 33. The numbers climbed faster than the steps could account for. {name}'s legs ached with a hot, hollow ache, and the fluorescent tubes buzzed in time with the ache, one note, rising."
    ]
   },
   {
    "title": "Footsteps Above",
    "entity": "Descending footsteps",
    "p": [
     "At landing 38, {name} heard the first sound that was not an echo. Footsteps above, slow and even, coming down. Heavy boots, tired and unhurried. {name} froze with a hand on the rail and the footsteps stopped on the flight overhead.",
     "{name} waited and the footsteps came on, one flight lower, one landing nearer. Another set rose from far below, matching the same weary pace. Above, below, above, below, two walkers on the same endless stair, and {name} in the middle.",
     "Landing 40. The brass plate by the grey door shone with fresh polish. The footsteps overhead were only a flight away now. The tubes dimmed. {name}'s bag felt strangely light, and the rail was warm where another hand had just let go of it."
    ]
   },
   {
    "title": "The Stairs Remember",
    "entity": "The staircase itself",
    "p": [
     "On landing 41 a laminated notice was taped over the door. It was an evacuation plan, brittle with age: in case of fire, descend. Someone had crossed out the word descend, in pencil, and written up beneath it, over and over, pressing so hard the paper had torn.",
     "Under the notice lay a pile of small, ordinary things. A lanyard. A phone with a dead screen. A single trainer. A student ID, its photograph faded to a smear. All of them had been left by climbers who sat down here, just here, and could not stand again.",
     "{name} understood the shape of the trap. The stairs did not stop because you climbed them. They stopped because you stopped. Everyone who ran from {place} by going up had arrived at the same landing, the first one where the legs simply declined to go on."
    ]
   },
   {
    "title": "Who Was Coming Down",
    "entity": "The descending walker",
    "p": [
     "The footsteps from above reached the landing. {name} turned, and the person coming down the last few steps was wearing {name}'s coat and carrying {name}'s bag, with the same scuffed boots and the same exact look of pale, bottomless exhaustion.",
     "The figure did not speak. It looked at {name} with something between pity and relief. Then it lowered itself carefully onto the top step, set down the bag, and began slowly unlacing the boots, like someone who has finally been allowed to rest.",
     "Beneath the notice, the brass plate on the grey door caught the light. The lettering was fresh and sharp. It read {name}, and under it, smaller, a date that was still hours away. The door beside it stood slightly ajar, breathing a cold draught of dust."
    ]
   },
   {
    "title": "Forty-Two",
    "entity": "The last landing",
    "p": [
     "The exhausted double had taken the seat on the step. If {name} sat, the seat would be gone. If {name} went on, the stairs rose as far as a body could carry. Behind, the stairs fell to a floor that was no longer a floor, only a dark, patient, kindly dark.",
     "Overhead, a new set of footsteps began to descend, slow and tired. Under the stairs, someone far below started to climb. The tubes hummed. The plate on the door said {name}. The door itself had opened another inch, and there was a light on inside.",
     "{name} had a heartbeat to choose among all the ways of leaving the landing. Take the stairs down at a run and hope the floors had mercy, stand utterly still and be the one who stopped, or step to the door and say the name on the plate out loud."
    ]
   }
  ],
  "endings": {
   "run": "{name} threw the bag aside and ran down, flight after flight, until dawn leaked through a grating and the stencil said 4. The door opened onto the corridor of {place}. A cleaner stared. {name} looked at the clock. It was 11:00 PM, the exact minute the lift had died.",
   "stay": "{name} did not move, and neither did the walker on the step, and the footsteps from above stopped one flight away. Dawn found {name} sitting alone on landing 41. Below, the stairs had gone quiet at last. Above, someone new had started down.",
   "answer": "{name} said the name on the plate and the door swung open onto a small, bright room with a chair, a desk, and a window showing {place} at sunrise. {name} sat. It felt like coming home. From the stairwell, footsteps began to climb, someone else's, searching for four floors."
  }
 },
 {
  "level": "extreme",
  "title": "The Hollow in the Fog at {place}",
  "tagline": "The fog kept a shape for {name}.",
  "chapters": [
   {
    "title": "White Out",
    "entity": "Thick fog",
    "p": [
     "{name} had come out to {place} for the long quiet and the clear night sky. The sky had other ideas. By {time} the fog had rolled in off the low ground, soft and white and silent, until the lamps near {spot} were fuzzy moons and the path vanished a metre ahead.",
     "{name} was patient. Fog passes. It sat on a cold step and listened to nothing: no wind, no traffic, no insects. The fog muffled everything, even the sound of {name}'s own breathing, which came back flat and close, as if from inside a pillow.",
     "That was when {name} noticed it was not drifting. Fog drifts. This did not. It stood. The edge of it, three paces away, was perfectly still and smooth, and it was shaped, quite plainly, like a wall with a gentle curve. A wall with no building behind it."
    ]
   },
   {
    "title": "A Shape Without a Source",
    "entity": "The standing fog",
    "p": [
     "{name} edged to the side and the wall of fog edged with {name}, keeping the same distance. Nothing blew. Nothing pushed. {name} stepped back and it settled, like a crowd politely making room. It had learned where {name} stood and arranged itself accordingly.",
     "Moving carefully, {name} circled. The fog formed a ring, a vast low arena of it, with {name} at the centre. Outside the ring the grounds of {place} were white and blind. Inside, the air was clear and cold and bore a faint wet scent of earth.",
     "Then {name} saw the thing in the wall of white. It was a space, a clean-edged hollow cut into the fog at the height of a standing person, narrow at the shoulder and wider at the hip, a silhouette scooped out of the cloud, and empty."
    ]
   },
   {
    "title": "Fitted",
    "entity": "The empty silhouette",
    "p": [
     "{name} did not like the silhouette. Its outline was too neat, too sure, like the cut a tailor makes before the cloth arrives. {name} turned away from it and found another hollow on the opposite side, then a third, a fourth. The fog was full of them.",
     "They ringed the clearing, a crowd of empty shapes. Some tall, some short, some slumped or stooped or reaching. All of them ordinary, human, wrong in no way except that nothing stood in them. The fog around each was slightly denser, softly curled at the edges, like fabric folded back.",
     "The nearest hollow was {name}'s height. {name} knew it before even raising an arm to measure. The tilt of the head matched. The slight lean from the long walk matched. Even the awkward angle of the left arm matched, held stiff and crooked across the chest."
    ]
   },
   {
    "title": "What the Fog Is",
    "entity": "Fog with a purpose",
    "p": [
     "{name} found the explanation in a rusted notice at the base of a lamp near {spot}, a flaking warning from a century back. Visitors lost on foggy nights at {place} were to stay put and call out, it said, and to resist the temptation to enter the white.",
     "Below it someone had scratched a line, deep and desperate: it takes the shape of whoever it holds, and then it needs the shape to be filled. It never wants the person, only the outline. It wants to stand up in the world as something that cannot be told apart.",
     "That was why the fog stood. It was a cast, a mould taken from every body that had ever wandered into it, and it kept each hollow waiting. The fog was not hiding anything. It was assembling, one patient impression at a time, an audience of the lost."
    ]
   },
   {
    "title": "A Slow Step Inward",
    "entity": "The closing ring",
    "p": [
     "The ring tightened. The wall of fog behind {name} slid in a pace and then another, and the clear air at the centre shrank. {name} felt cold seep up through the soles, and a drift of white curled around the ankles, soft as breath on a mirror.",
     "Every hollow around the ring had begun to lean, a slow courteous tilt toward the middle, like a crowd welcoming a latecomer. The one cut to {name}'s measure drew closer than the rest. Inside it, a faint outline of features had started to form, only just a suggestion of eyes.",
     "{name} could hear the fog now. It was not wind. It was a long, low murmur made of dozens of overlapped voices speaking in an unbroken, cheerful whisper. They all said the same few words. They said, come and stand where you belong, there is room."
    ]
   },
   {
    "title": "Room for One More",
    "entity": "The shape that fits",
    "p": [
     "The hollow had finished its face. It was a pale, patient copy of {name}, drawn in vapour, perfectly still, wearing a faint, friendly expression that {name} had never once worn. It waited, one hand slightly raised, as if offering an arm to steady a guest.",
     "The ring had closed to arm's length. The grounds of {place} were gone. There was only white, and cold, and the soft insistent murmur of voices who had all taken the same decision at the same moment and none of whom regretted it.",
     "{name} had a single clear patch of air to decide in. Plunge through the wall of white and run blind in any direction, stay motionless and refuse to give the fog anything to copy, or speak to the hollow face and ask what it wanted. It was already smiling."
    ]
   }
  ],
  "endings": {
   "run": "{name} sprinted into the white and ran until the cold gave way to grey dawn and a road. Behind, the fog thinned and was gone. {name} reached home. Someone was already there, standing in the kitchen with a kettle, in {name}'s coat, and greeted {name} with a puzzled, pleasant smile.",
   "stay": "{name} stood rigid, giving the fog nothing, until the sun burned it off at dawn. The ring dissolved into a clear field. {name} walked out alone and perfectly whole. Behind, in the wet grass, a single clear footprint remained, one that was not {name}'s, and it was walking toward {place}.",
   "answer": "{name} spoke to the hollow face, and it spoke back in {name}'s own voice, calm and grateful. At sunrise the fog lifted and a figure in {name}'s coat walked down the path from {place}, waving cheerfully at the first bus. Behind it, in the thinning white, a smaller hollow lingered."
  }
 },
 {
  "level": "extreme",
  "title": "You Are Not on the Map at {place}",
  "tagline": "The red dot moves before you do.",
  "chapters": [
   {
    "title": "A Map by the Entrance",
    "entity": "Floor plan on the wall",
    "p": [
     "{name} had been told {place} was easy to navigate, with every room signed and a clear map at the entrance. It hung near {spot}, a large framed floor plan under dusty glass, with a red dot and the words YOU ARE HERE, printed in a clerk's neat capitals.",
     "{name} had come to find a quiet room to sleep until the first train. The map showed six, all marked with small bed symbols. {name} memorised the route to the nearest one, left, left, then straight, and set off as the building sank into its night-time hush.",
     "It took four minutes. At the end of the route there was no room. There was a blank wall, a drinking fountain, and a faint smell of floor polish. {name} walked back to the framed plan, annoyed, and stared at it, sure of a mistake. The room was not on the map any more."
    ]
   },
   {
    "title": "The Plan Shifts",
    "entity": "The wandering floor plan",
    "p": [
     "On the second look the wall near {spot} had changed. The plan was the same size, the same frame, the same cracked glass, but the corridors had been drawn differently. {name} laid a finger on the glass. The ink was dry, aged, and absolutely certain of itself.",
     "The red dot had moved. It was no longer at the entrance. It sat two corridors in, close to the corner {name} had just walked past, with the small capitals beside it: YOU ARE HERE. A few seconds ago, {name} had stood exactly there.",
     "{name} stepped away and the dot moved. A hair, a pace, a turn of the corridor. The map was following. Or leading. It was ahead by a fraction, an unease that grew by the minute, because the dot was always a step before {name}'s own foot touched the floor."
    ]
   },
   {
    "title": "Margins",
    "entity": "The unfinished plan",
    "p": [
     "{name} tore a corner from the plan and used it as a guide through the corridors of {place}, and the building rearranged itself to defy it. A stairwell appeared where the sheet showed a store. A fire door opened on a brick wall. A long hall bent in on itself.",
     "Each time {name} checked, the plan had quietly redrawn to match, the way a liar adjusts a story. New rooms bloomed in blank margins. Old ones were rubbed out with a dry rasping sound that came from every wall at once, like a giant pencil eraser.",
     "The blank space at the edges of the plan grew more crowded, then emptier, as the lines retreated. {name} reached an unmarked doorway and found the room beyond it half drawn: a few lines, a floor of paper-white, a ceiling that stopped in ink halfway across."
    ]
   },
   {
    "title": "The Surveyor",
    "entity": "The Surveyor",
    "p": [
     "At the end of a half-finished hall, a drafting table stood in the white nothing, with a stool, a lamp, and rolled plans stacked like firewood. Beside the table lay a long brass rule and a stub of pencil, worn to a nub, still faintly warm from use.",
     "{name} read the title block on the topmost sheet. It was the first survey of {place}, never completed, signed by a surveyor who had been commissioned to draw it all and had worked at it day and night until the lines in the head matched the lines on the page.",
     "The last notation in the corner said: not finished, not yet, cannot leave the work. Under it, the ink was still wet. The pencil rolled a quarter turn on the table by itself, and a thin new line crept across the sheet, ending in a neat small cross, close to {name}."
    ]
   },
   {
    "title": "Drawn In",
    "entity": "The hand that draws",
    "p": [
     "The hall around {name} was losing its detail. The paint went flat. Doorframes lost their hinges and became simple outlines, grey on white. Even {name}'s own shadow had gone to a thin sketch line. The pencil was working, tirelessly, and it was working inward.",
     "Somewhere behind the hush came the rasp of the eraser, and a whole wing of {place} vanished in a single stroke, leaving clean white space. The Surveyor was tidying. A building that was never finished could be perfected by removing everything that did not fit the plan.",
     "On the table the sheet showed the whole of {place} reduced to a few elegant lines, clean and logical, and in its centre a tiny figure the height of a fingernail, rendered in careful strokes, with a posture {name} recognised and a red dot above its head."
    ]
   },
   {
    "title": "Margin of Error",
    "entity": "The Surveyor's pencil",
    "p": [
     "The figure on the sheet did not yet have a face. The pencil hovered over the blank oval. Around {name}, the last coloured wall flickered and thinned toward white, and the edges of the room trembled, waiting for the next stroke, ready to be rubbed out.",
     "{name} could still see an exit in the one corner left in colour, a door with the green glow of a real lamp. Between it and {name} stretched a dozen paces of unfinished floor. The pencil began, very softly, to draw a line across that gap.",
     "The Surveyor wanted a complete map, and complete meant populated, labelled, and permanent. {name} could run for the colour before the gap closed, stand dead still and be an unmoving mark that could not be re-drawn, or take the pencil and add a correction of its own."
    ]
   }
  ],
  "endings": {
   "run": "{name} dashed across the shrinking floor, hit the coloured door with both hands, and tumbled out into the grey light of the car park at dawn. The building was whole again. Only the framed map near the entrance had changed: the red dot now sat outside, at the gate, where {name} stood.",
   "stay": "{name} stood still as a drawn figure, giving the pencil nothing to correct, and the lines stalled. At dawn the guards found {name} unharmed in the middle of a clean white hall that was not on any plan of {place}, and never found the way back to it again.",
   "answer": "{name} took the pencil and drew a door, a small plain door, in the wall of the paper world. It opened. {name} stepped through into the morning. Behind, the Surveyor wrote the correction in neat capitals on the map: one visitor, exits at last, and nobody to finish."
  }
 },
 {
  "level": "extreme",
  "title": "Seven Doors, One Room at {place}",
  "tagline": "Every door opens onto the room you left.",
  "chapters": [
   {
    "title": "The Waiting Room",
    "entity": "A plain empty room",
    "p": [
     "The appointment at {place} had been for the evening, but the receptionist waved {name} into a waiting room and vanished, and no one came back. By {time}, {name} was alone with a table, a single chair, a clock, and a dusty window painted shut.",
     "The room was windowless apart from that, with a worn carpet and walls the colour of old teeth. One door stood on the left wall and another on the right. {name} opened the left one to ask for help, and stepped into the corridor beyond.",
     "The corridor was ten paces long and ended at another door. {name} opened it, walked through, and arrived in a waiting room: the same table, the same chair, the same clock. The same dust on the same painted window. The door behind had become the one on the left wall."
    ]
   },
   {
    "title": "The Second Time Round",
    "entity": "The returning room",
    "p": [
     "{name} tried the right-hand door this time, and the corridor beyond it was identical, ten paces long, with a door at the end. Through that, the same room. Same table, same carpet, same stale air. {name} counted the steps. Ten there, ten back. Nothing was wrong except everything.",
     "Then {name} saw the small change. On the table sat a paper cup that had not been there before. It was half full of cold tea, and a faint ring of lipstick marked the rim. The clock on the wall had gained a minute. It had not lost a second.",
     "A third round, a fourth. Each time, a door, a corridor, a door, a room. Each time, the room had a little more in it. A folded newspaper. A shoe by the chair. A battered umbrella. They were ordinary things, placed with care, as if the room were being furnished by visitors."
    ]
   },
   {
    "title": "What They Left",
    "entity": "The accumulating room",
    "p": [
     "By the sixth pass the room was crowded. {name} stood among the belongings, a shabby museum of other people's evenings: coats on hooks, a pair of reading glasses folded on the table, a child's school bag, a flask, a ring of keys, all of it covered with the same fine dust.",
     "Every item was something a person might carry on a night out and never think of again. None of them had been abandoned in panic. They had been set down tidily, as if the owners had meant to come back, as if each had simply sat down in the chair and waited to be called.",
     "The chair itself was warm. {name} touched the wood with a fingertip and felt a body's heat, soft and recent, rising from the seat. No one was there. The dust was thickest on the floor around it, in a perfect circle, as if the space had been left to guard a sleeper."
    ]
   },
   {
    "title": "The Phone on the Table",
    "entity": "The phone that knows",
    "p": [
     "On the seventh pass, a phone lay on the table, charged and lit. The lock screen was a photograph of {name}, grinning at a wedding two years ago, with {name}'s own contact name on it. The wallpaper was a snapshot {name} had never taken and recognised at once.",
     "{name} thumbed it open. There was one new photograph in the gallery, taken minutes ago. It showed the waiting room from above, from a corner near the ceiling, and in the chair sat {name}, small and still, eyes closed, a drift of dust across the shoulders.",
     "The timestamp under the picture read the hour of sunrise, still hours away. In the photograph, the clock on the wall showed the same time, and the door on the left was shut, and every coat on every hook, {name} noticed, was now the same cheap grey colour."
    ]
   },
   {
    "title": "The Appointment",
    "entity": "The one who calls names",
    "p": [
     "A small bell rang above the lintel of the left door, soft and bright, the sound of a receptionist's desk. {name} spun round. There was no desk. But a clear voice from the dust-thick air called a name, politely, as if from a list, and the name was not {name}'s.",
     "The voice called another, and another, working steadily through names, and with each one a different coat on a different hook lifted slightly, as if a hand within had stirred. {name} understood they were being called in to an appointment that none of them had ever been summoned to.",
     "{place} had made a waiting room out of one room and seven doors, and it served each visitor in strict turn. The line was long, the chair single. The voice reached the end of its list and paused, and in the pause, {name} heard it draw a patient breath to read one more."
    ]
   },
   {
    "title": "Next, Please",
    "entity": "The voice at the door",
    "p": [
     "The voice said, \"Next,\" and the clock gave a single dry tick. The two doors on the walls stood open. Through each, the identical corridor ran, ten paces long, to the same far door, and the same room beyond that, again and again to infinity.",
     "The chair was waiting. The phone on the table glowed with the photograph of {name} in the seat. A crisp tag hung from the back of the chair, and it was written in {name}'s own handwriting, though {name} could not remember writing it: please take a seat.",
     "{name} had a second to decide whether to bolt through the nearest door and gamble that one of the seven opened somewhere else, to stand motionless and refuse the summons so the line must pass on without them, or to answer the voice and say that {name} was here."
    ]
   }
  ],
  "endings": {
   "run": "{name} ran through the left door, then the next, then the next, and on the seventh the door opened onto the street outside {place} at dawn. {name} fell on the pavement, laughing. Behind, a chair in the window of the empty waiting room had one extra coat on the hook, still swaying.",
   "stay": "{name} stood motionless in the middle of the room as the voice called again and again, and no one answered, and the chair stayed empty. At dawn the receptionist unlocked the door and found a visitor asleep standing up. {name} left, and never again heard any name called without a flinch.",
   "answer": "\"Here,\" {name} said, and sat down in the warm chair. The room sighed with satisfaction. At dawn a cleaner at {place} found an unremarkable waiting room with an unremarkable chair, a half cup of cold tea, and a new coat on the hook. It fitted nobody, and it was still faintly warm."
  }
 },
 {
  "level": "extreme",
  "title": "Digestion Hours at {place}",
  "tagline": "The floor is getting warmer. And softer.",
  "chapters": [
   {
    "title": "The Doors Close Behind",
    "entity": "Sealing doors",
    "p": [
     "{name} had stayed late at {place} to finish a project, and by {time} the corridors were empty and the cleaners long gone. A quiet click sounded from the main entrance, and a second from {spot}. {name} thought nothing of it. Doors close. Buildings settle.",
     "The air began to change a little after that. It grew warmer by degrees, with a damp, sour edge, like a kitchen where something has been simmering far too long. {name} cracked a window to let some of it out. The window was warm too, and faintly slick.",
     "A thin film of moisture covered the glass, and when {name} wiped it away with a sleeve the cloth came back stained a pale yellow. It smelled of vinegar and sweetness. {name} stood very still and listened, and under the floor, something long and slow gurgled."
    ]
   },
   {
    "title": "Things Go Soft",
    "entity": "The softening floor",
    "p": [
     "The linoleum yielded under {name}'s shoes with a gentle spring. It had not done that before. In the long corridor near {spot}, the floor shone wet, dimpled, faintly pink. Each step left a print that took a full second to rise again and fade.",
     "{name} reached the main entrance. The doors were shut, and there was no lock, no handle, no seam, only a smooth wall of dark, glossy green with a faint pulse in it. The surface was warm. The paint was peeling in long damp ribbons that had no business being on a modern wall.",
     "{name}'s keys, dropped in alarm, lay on the floor, and as {name} watched, the metal began to pit. Tiny bubbles rose from the bright steel. The ring went dull and cloudy, and the edges of the keys blurred like sugar in rain. The whole hall hissed, very quietly."
    ]
   },
   {
    "title": "Everything Is Being Taken",
    "entity": "The patient dissolving",
    "p": [
     "{name} moved quickly now, through the building's gut of corridors, past classrooms and offices whose doors had swollen shut like lips. The walls wept a faint clear liquid, and the ceilings had sagged into soft folds. The air was thick and hot as breath.",
     "On a window sill lay a phone, a watch, a pair of glasses, left by earlier visitors and half melted into the paint, softened into shapes like wax flowers. Their screens had gone milky. A watch strap had turned to pulp. A single button was fused flat to the plaster.",
     "Under the soles, {name}'s shoes had begun to go too. The rubber was tacky and thin, and the laces had gone limp as boiled string. It was not violent. Nothing in {place} was angry. It was simply doing, with infinite patience, what it had always done to anything that stayed too long."
    ]
   },
   {
    "title": "The Slow Meal",
    "entity": "The Long Appetite",
    "p": [
     "In the old records room, a framed notice hung by the door, preserved under a skin of translucent film. It was a warning from a past administrator: the building must be left empty by the third bell each evening, as it was in the early days, and not entered after.",
     "The rule was older than the college. {place} had been raised on the site of a very old thing that fed on whatever lingered, and the founders had struck a bargain with it: the days were ours, the nights its own, and nobody would ever need to know why it was so clean.",
     "That was why the building was so spotless every morning. {name} looked at the shining floors, the gleaming walls, the dustless air, and knew what had polished them. It did not clean. It consumed, bit by bit, whatever was left behind, belongings and fingerprints and warmth and names."
    ]
   },
   {
    "title": "Folded Inward",
    "entity": "The closing stomach",
    "p": [
     "The corridors had begun to narrow. {name} felt it first in the shoulders, a slow pressing from both sides, as the walls moved inward with a damp, steady peristalsis, rolling the length of the building in long slow waves toward the dark centre of the place.",
     "{name} fought the current and the floor sucked at the shoes. The hot wet air stung the eyes. Every door that opened led only deeper, into larger, warmer rooms, each one lined with the same pale, glossy, softly rippling skin, each one a little closer to some great stillness in the middle.",
     "The walls of {place} around {name} were thick with the half-digested remnants of everyone it had held: buttons, zips, cracked lenses, strands of thread, pressed into the surface as a decoration. There were letters among them, raised in the glaze. They spelled {name}, and the last letter was forming."
    ]
   },
   {
    "title": "Final Course",
    "entity": "The patient building",
    "p": [
     "At the heart of the building lay a round hall, once a lecture theatre, now a glistening dome. The floor sloped gently to a drain at its centre, around which a thousand shapeless small treasures lay in a spiral, softened and shining, each one wearing a name.",
     "The corridor sealed behind {name} with a wet sigh. The warmth was unbearable and gentle, like being tucked in. A dozen thin glossy ropes of wall had begun to unfurl from the ceiling, swaying slowly, tasting the air, drawing near to the place where {name} stood.",
     "{name} could dash for the one pulsing seam that might still be a way back, go perfectly still and hope that something that ate only what lingered would pass over a thing that moved no more, or call out the one thing it had never been given: a refusal, in a clear voice."
    ]
   }
  ],
  "endings": {
   "run": "{name} hurled through the pulsing seam and fell, slick and gasping, onto cold dawn grass outside {place}. The doors were wide open, the hall spotless, the air clean and dry. {name}'s clothes were whole. But the keys, the phone, and all the sounds of {name}'s name, in everyone's mouths, were gone.",
   "stay": "{name} stood motionless, and the glossy ropes brushed past, tasting, then withdrew. At dawn the doors clicked open and the building was clean and bare and cold. {name} walked out alone. Not one of the cleaners, nor the classmates, nor the guard at the gate, could remember who {name} was.",
   "answer": "\"No,\" {name} said, loud and clear, and the whole of {place} flinched. The warmth drained. The doors cracked open. At dawn {name} walked out into cool air, and every wall that had ever been polished clean at night shone, for a moment, with the faint, startled shape of a word."
  }
 },
 {
  "level": "extreme",
  "title": "Follow the Green Arrow, {name}",
  "tagline": "The exit sign moved while you blinked.",
  "chapters": [
   {
    "title": "A Running Man in Green",
    "entity": "The exit sign",
    "p": [
     "The lecture had run late, the rain had come early, and by {time} {name} was lost in a part of {place} that no one had ever shown. The corridor lights were off. The only glow came from a green sign above a door near {spot}, a small white running figure and the word EXIT.",
     "{name} walked toward it, relieved. The sign hummed softly with the particular flat tone of an old fluorescent tube. A small arrow pointed ahead, along the corridor, and {name} followed it, quickening, thinking of the street, the rain, the warm bus home.",
     "The door the sign had hung over opened onto a stairwell. A stair-sign hung there too, pointing down. {name} went down three flights, and the corridor at the bottom was the same corridor, the same dead lights, and the same green running man, shining quietly above the same door."
    ]
   },
   {
    "title": "The Sign Has Moved",
    "entity": "The wandering sign",
    "p": [
     "{name} turned back. Just for a second, the sign was not where it had been. It hung twenty paces to the left now, above a different door, the same small white figure running in the same small green glow, with its arrow pointing the other way entirely.",
     "{name} checked. There was no mounting, no wire, no bracket. The sign floated on the wall with its glow soaking into the paint. {name} took a step toward it and it jumped back a pace, patiently, politely, always at the edge of reach.",
     "{name} blinked, and it was across the hall. Blinked again, and it was above the stair. The arrow rotated like a compass needle in a storm. Wherever {name} looked away, the sign relocated, and every time it settled, the little green running man had one leg slightly farther forward."
    ]
   },
   {
    "title": "Every Door Says Exit",
    "entity": "A hundred green signs",
    "p": [
     "{name} stopped trusting the first sign and looked for another. There was another. There were dozens. Down the long corridor a row of identical green signs stood glowing above identical doors, each one marked EXIT, each with its tiny white running man, each pointing a different way.",
     "The signs came on one at a time with a soft electric clack, bright and calm. The corridor ran to a vanishing point of green. In the glow, {name}'s own skin looked drowned and unwell, and the shadow cast on the wall by the green light seemed to be running, though {name} stood still.",
     "{name} tried one door. It opened on a cupboard. The next opened on a wall. The third opened on a long unlit hall that led right back to the place {name} had begun, to the same sign, the same arrow, and a faint, welcoming hum that seemed to be growing warmer."
    ]
   },
   {
    "title": "The Sign Was Never Real",
    "entity": "The lure",
    "p": [
     "Beneath one sign, a cracked plaque told {name} what the green glow was. {place} had been rebuilt after a fire a century ago, and the old exits, sealed by the owners to save money, had never been marked. The signs had come afterward, unasked, and they lied.",
     "Under the plaque, someone had written in thick marker: do not follow the green. It leads to where the fire was. Another hand had added: it is not a door, it is a mouth. The writing grew shakier as it went, ending in a long green smear.",
     "{name} backed away from the wall. The little running figures were not running away from anything. They were running toward it. Every sign in {place} was a bait on a line, and the thing that had learned how much people trust a green light was reeling them in."
    ]
   },
   {
    "title": "The Last Corridor",
    "entity": "The real way out",
    "p": [
     "Ignoring every sign, {name} walked by feel along a wall in the dark, one hand trailing on cold paint, counting doors. A draught blew at ankle height. It smelled of wet grass and diesel. {name} followed the draught round three corners, and found the real exit.",
     "It was an ordinary steel door with a push bar, unlit, unmarked, grey with dust. Beyond its thin crack, {name} could see the faint blue light of early morning, and hear a bird. The green signs behind {name} had fallen quiet and then, all together, burned brighter.",
     "{name} pushed the bar and stepped out into the car park, into cool wet air and a sky going pale. The bus stop was fifty paces away. The door clicked shut behind. Under its lintel, there was a sign that had not been there a moment ago, small and green: EXIT."
    ]
   },
   {
    "title": "The Car Park",
    "entity": "Yesterday's evening",
    "p": [
     "{name} stopped on the wet tarmac. The sky was not pale with dawn. It was the last light of dusk, and the rain was only beginning. Across the car park a lone figure in a familiar coat was walking toward the main doors of {place}, head down, hurrying out of the weather.",
     "It was {name}. Earlier by a whole evening, walking in, shaking rain from sleeves, unaware. A green running man shone above the doors, bright and welcoming, and the figure walked straight toward it, trusting the sign, as anyone would, and went inside.",
     "Behind {name}, the steel door had gone. Where it had stood, a smooth brick wall, and a small green sign above it, pointing in. The only way left was the way {name} had come. {name} could run for the street, stay frozen in the rain, or call out a warning across the car park."
    ]
   }
  ],
  "endings": {
   "run": "{name} ran from the car park, past the bus stop, down the road, never looking back. The night bus arrived. {name} sat in the warm light and watched the rain run down the window. When the green exit light above the driver flickered, {name} could not make the glass stop looking like a door.",
   "stay": "{name} stood motionless in the rain as the earlier self vanished inside. Hours passed. The sky paled for real. A guard unlocking the gate found a visitor on the tarmac, soaked and silent, staring at the doors. The signs inside {place} were all dark. The guard said they always were.",
   "answer": "\"Don't go in!\" {name} shouted, and the figure turned, startled, and saw. A moment of mutual recognition, then the figure ran, the other way, into the dark. At dawn {name} stood alone outside {place}. Above the doors a single sign glowed, its little green figure frozen in mid-stride, pointing in."
  }
 },
 {
  "level": "extreme",
  "title": "The Fifth Corner at {place}",
  "tagline": "The room has more corners than it should.",
  "chapters": [
   {
    "title": "Measure Twice",
    "entity": "An impossible room",
    "p": [
     "{name} was a student of architecture and had come to {place} to measure a room for a survey project, with a tape, a notebook, and a laser pointer. By {time} the building was quiet. The room near {spot} was a plain square, six metres by six, with a high ceiling.",
     "{name} paced it out for fun first. Six steps across. Six steps back. {name} snapped the tape out along one wall and wrote the number down. Then, out of habit, measured the opposite wall. It read seven metres and some centimetres, and that was wrong.",
     "{name} measured again and got six. Then seven. The walls were not moving. The tape lay quite straight along the skirting, and the number on the blade kept changing, like a mind unable to settle on a lie. The air held a faint metallic taste, like a coin on the tongue."
    ]
   },
   {
    "title": "Angles",
    "entity": "The room's geometry",
    "p": [
     "{name} set a small spirit level on the floor and the bubble sat dead centre, then slid slowly toward the corner by the window and stayed there, as if the floor sloped. The floor was perfectly flat. {name} could feel it was flat. The bubble disagreed.",
     "The corners next. {name} laid the notebook square against the first and it fitted. The second fitted. The third did not. There was a gap along the edge, a crack of darkness, as if the angle were slightly more than a right angle and less than a straight line.",
     "That should not have been possible. {name} sat on the floor and drew the room in the notebook, and the drawing would not close. The four walls met in four corners, and still there was a space left over at the end of the pencil, a small hungry gap, nowhere in particular."
    ]
   },
   {
    "title": "A Fifth",
    "entity": "The extra corner",
    "p": [
     "{name} counted corners aloud. One, by the door. Two, by the window. Three, at the far wall. Four, behind the radiator. {name} looked up from the notebook and saw a fifth, in the angle between the ceiling and the east wall, where there was no angle to see.",
     "It was a corner. It was undeniably a corner, with two planes meeting at a sharp edge and a third closing in behind, but it was pointed the wrong way, a corner that folded outward, and when {name} looked directly at it, the sense of depth slid sideways, like a dizzy spell.",
     "{name} aimed the laser at it. The red dot left the pointer, struck the wall, and did not land. It simply vanished at the fifth corner, as if swallowed, and a soft, intelligent click came from the ceiling, a sound like a latch released on the far side of the air."
    ]
   },
   {
    "title": "Why It Was Built",
    "entity": "The Architect's hinge",
    "p": [
     "The drawings were in a roll in the room's cupboard, brittle and brown, signed by an architect whose name had been struck through with a ruler. The room had been planned, in dense small handwriting, to a set of dimensions in no ordinary units. Every figure ended in a fraction.",
     "A marginal note was written in a trembling hand: fits one larger than the rest, hinge at the fifth, cannot be viewed squarely. It was not a room at all. It was a socket, a space cut to receive something that did not live in three dimensions, something that needed a fold to enter.",
     "The fifth corner was its doorway, a hinge in the world. {name} looked at the notebook, at the drawing that would not close, and understood that the gap in the sketch was the thing itself. It had been a long time since a visitor had come through, and it had been very patient."
    ]
   },
   {
    "title": "Folding",
    "entity": "Folding space",
    "p": [
     "The room began to fold. {name} felt it first in the eyes, the straight walls curving, the floor pitching gently, the corners leaning in. {name} held the wall and the wall bent like a page. The door was suddenly twenty metres away, then ten, then somewhere behind the shoulder.",
     "{name} ran for the door, and the room ran with it, the way a corridor runs in a dream. Every pace brought the exit no closer and the fifth corner no farther. The ceiling drooped toward the floor in a long smooth bow, and the light turned to a deep, warm amber.",
     "The notebook fell open on the floor. The sketch on its page had changed. The room had closed at last, drawn in clean perfect lines, with a tiny mark within it, a human figure curled into the fifth corner, and beneath it, in {name}'s own handwriting, a set of measurements."
    ]
   },
   {
    "title": "A Perfect Fit",
    "entity": "The thing in the angle",
    "p": [
     "The measurements matched {name} exactly, from height and span to the width of the shoulder. They matched, {name} saw with cold clarity, the dimensions of the corner. The room at {place} had been cut to receive a visitor of precisely this size, and it was ready.",
     "The fifth corner opened, the dark inside it deepening. Space leaned in. The air was full of a soft, patient pressure, and the taste of metal strengthened. Whatever was behind the hinge was reaching through the angle toward {name} with something long and thin and flat.",
     "{name} had a moment to choose. Hurl through the folded door on the chance that the world beyond was still square, stay perfectly still in the middle of the room and refuse to be an angle, or measure the corner, call out the figures, and offer the thing exactly what it asked for."
    ]
   }
  ],
  "endings": {
   "run": "{name} flung through the door and it was straight, solid, and ordinary, and the corridor of {place} was grey with dawn. {name} sank down and laughed. Later, in the studio, a ruler laid against any wall of {name}'s drawings showed each corner a fraction more than ninety degrees.",
   "stay": "{name} stood dead centre, equally far from every corner, and the room could not fold around a thing that fit none of its angles. At dawn the walls settled. The survey was filed unfinished. Ever since, {name} cannot enter a room without checking its corners, counting them, and always getting one too many.",
   "answer": "{name} read out the measurements, and the fifth corner opened wide and warm. The dawn cleaner at {place} found a tape measure on the floor of a perfectly square room, six metres by six. The notebook on the table held one fresh page, and it showed a drawing that finally closed."
  }
 },
 {
  "level": "extreme",
  "title": "{place} Is Learning {name}'s Name",
  "tagline": "Each echo gets it a little more right.",
  "chapters": [
   {
    "title": "The First Echo",
    "entity": "A faint echo",
    "p": [
     "{name} had come into {place} to shelter from the cold and signed in at the desk, writing a name in the book with a cheap pen. The clerk glanced at it, nodded, and shut the book. At {time}, the clerk had gone, and the lights hummed, and {name} was alone.",
     "In the long hall near {spot}, a cough echoed. {name} had not coughed. It was a dry, small sound, bouncing off the high walls, and when it died, a second sound rose from the same place: a single breathy syllable, soft and shapeless, the first syllable of {name}'s name.",
     "{name} did not answer. The syllable came again, from the other side of the hall, a little clearer, like a hand running across a keyboard to find the right key. It was an echo of a name that {name} had said only once, and only in a whisper, to a clerk at a desk."
    ]
   },
   {
    "title": "Practice",
    "entity": "The rehearsing voice",
    "p": [
     "The sounds were rehearsals. The pipes along the ceiling knocked out a second syllable, a knuckle-rap against old metal. The wind in a stairwell whistled the third. A door swung on a squeaking hinge and made the vowels, long and flat and slightly wrong, like a child sounding out a word.",
     "Each sound was a fragment of {place} itself, assembled with great care. {name} walked away from them through the building, and the fragments followed, dripping from taps, rattling in vents, scratching in walls, trying out the name in every register, higher, lower, softer, rounder.",
     "By the time {name} reached the main stairs, the name was almost whole. The building gave it in a hundred small parts, bits of rust and draught and drip, and slowly, patiently, it fitted the parts together. Only one sound was missing. It was a hard one. It was the one {name} had always been teased about."
    ]
   },
   {
    "title": "Voices {name} Knew",
    "entity": "The borrowed voices",
    "p": [
     "Then the voices changed. The name came from the corridor in a voice {name} knew: a teacher, a friend, a parent calling up the stairs at home. They said it perfectly. They said it warmly, the way people do when they want you to come in for dinner.",
     "{name} stopped dead. None of those people were in {place}. None of them could have been. The voices were not recordings. They were copies, assembled from every tiny thing {name} had ever said aloud in this building, and in the years of echoes before that, and they were improving.",
     "Behind every door, someone said the name with love. Down every stair, a kind voice called it back. Pipe, floor, wall, whisper, all calling, all fond, all exact, all rising to the hard missing sound, which the building now attempted in the voice of {name}'s own mother."
    ]
   },
   {
    "title": "The Register",
    "entity": "The Keeper of Names",
    "p": [
     "In the entrance hall, the sign-in book lay open on the desk, under a hanging lamp that had not been lit when {name} came in. Its pages were dense with signatures in every kind of ink and hand, running back through a century of visitors.",
     "{name} turned the pages backwards. Every name was beautifully written, and every one of them was crossed with a single neat line. Beside each, in small round letters, a note: learned, kept, spoken. A small tally of syllables was set beside every name, and the last column held a pale grey stamp that read: said aloud.",
     "{place} collected names. It learned them the way a child learns words, by listening and repeating, and once a name was perfect it could be spoken in the dark, in any voice, to anyone, at any moment, until the person it belonged to lost the thread of who had owned it first."
    ]
   },
   {
    "title": "The Missing Sound",
    "entity": "The nearly perfect name",
    "p": [
     "The hush in the hall had thickened. A hundred voices drifted down the stairs, saying the name, and all of them stumbled at the same hard syllable, again and again, like a tongue at a loose tooth. They sounded impatient now. They sounded frightened of being wrong.",
     "{name} saw the danger. The name was not a title. It was a key, and the building was almost ready to turn it. If it reached the final sound, every echo in {place} would say the name together, and whatever answered to it would be {name}, and nobody else.",
     "In the book, a pen lifted off the desk without a hand. It hovered above the first empty line beneath the century of crossed-out names, and the ink on its nib dripped one slow black bead onto the page, a letter's worth, waiting for the sound to arrive."
    ]
   },
   {
    "title": "Say It Right",
    "entity": "The patient hall",
    "p": [
     "The hall fell silent, completely, the first true quiet since {name} had arrived. Every pipe was still. Every door hung motionless. The air held, as air does before a name is spoken in a church, the whole building drawing one immense breath to say it right.",
     "On the page, the pen began to move, drawing the first letter of {name}'s name in a firm and flawless hand. Behind {name}, in the dark of the corridor, a voice that was not quite anyone's took a breath and prepared the last, difficult sound.",
     "{name} could still stop it. Run out through the front doors before the last letter dried, stay silent and let the building fail at the hard sound again, or answer, and say the name oneself, the right way, and see what the building did with something it had always wanted to hear from the source."
    ]
   }
  ],
  "endings": {
   "run": "{name} bolted through the doors and into the grey dawn, and behind, a hundred voices called the name, perfect now, every sound in place. {name} kept running and never turned. Years later, in a crowd at a station, someone behind {name} said it in a voice made of rust and rain, and {name} answered.",
   "stay": "{name} stayed silent, and the hall tried the last sound again and again, and failed, and failed, until the dawn light cut through the windows and the voices frayed into drips and draughts. {name} walked out unnamed. The clerk looked up from the desk and could not, for a moment, remember who this was.",
   "answer": "{name} said the name in a clear, steady voice, and the whole of {place} sighed with satisfaction. At dawn the clerk opened the register. A new line sat at the bottom of the page, written in perfect ink, and the visitor was gone. In the corridors the echoes spoke it softly, over and over, in {name}'s voice."
  }
 }
];

  window.GhostStories.count = STORIES.length;
})();