# Tex-Mechs: handoff for Colton

Written 2026-12-22. Read this first, then point Claude Code at it (see "First session" at the bottom). Paths are relative to the project folder.

## What Tex-Mechs is

A western posse RPG with turn-based grid battles. A gunslinger, Colt Mercer, is shot by his best friend and left for dead, then recruits a new posse. Flavour in order: western first, mechs second, a little steampunk. Tone is cool and fun with humour from the characters, not silly.

Battle rules agreed so far:

- A field of 4 rows by 8 columns, grid lines hidden. The posse holds the left four columns, enemies the right four.
- Four characters on the player's side.
- Skills are called Cowboy Arts and cost Grit points.
- Cover you can stand behind and shoot from. Terrain both sides can change (fire bottles, powder kegs, a rail switch and ore cart).
- Mechs are rare and powerful, called in on a Steam Gauge. A mech reads as roughly three times a person's height on the field.

"Tex-Mechs" is a working title with no trademark check. Engine is Godot 4; GDScript or C# is not decided. No game code exists yet. Everything so far is look-and-feel mockups that run in a browser.

## The one hard rule

No commercially released game is ever named in anything in this project: code, comments, file names, asset names, docs, commit messages. The same goes for their characters, studios and franchises. Talk about influences in chat as much as you like; before anything is written to a file it gets described neutrally ("grid tactics with shoving enemies between tiles"). All shipped art, code and music must be our own. `CLAUDE.md` has the full wording and Claude Code will follow it.

## Where things stand

| Area | State |
|---|---|
| Character build | **Approved by you:** the thicker build. Seven standing figures exist; only Colt has full animation. |
| Colt's animation | Revision 4 passes every technical check. Two open points below. |
| Other characters | Ruby, Gus, Mateo, Silas, Tinman, Dust Devil: one standing pose each. No animation yet. |
| Mechs | Longhorn's pose is the approved target. Scarlet Rose, The Motherlode and El Toro need redrawing to match it. |
| Backgrounds | **New direction:** a built, lit 2.5D set in place of the flat pixel backdrop. One test scene exists (Mercy's Rest). Not rolled out. |
| Colt's gun | **New direction:** a much bigger revolver. A size proposal exists. No sheets changed. |
| Battle concept page | Playable-looking mockup with the old backdrop and the older, leaner Colt. Not yet updated with any of the above. |

## Decisions waiting on you

1. **Is the thicker build I recorded the one you approved?** I took it to be the stockier Colt (revision 4, about 50 px tall) and the matching seven-figure standing row, as opposed to the older lean 56 px Colt. Look at `mockups/direction-2p5d/sprites-used/standing-row.png` and confirm.
2. **Does the 2.5D background direction go ahead, and at which camera?** Open `mockups/direction-2p5d/mercys-rest-2p5d.html` and try the four cameras and three times of day.
3. **How big is Colt's gun?** `mockups/proposal-colt-gun/colt-gun-proposal.png` shows 16, 21 and 26 px against today's 10 px. The 21 and 26 px guns stick out past the 64 px box every sprite frame lives in, so they mean either tighter firing poses or wider frames for Colt.
4. **Cover and hazards on the field: 3D objects or sprites?** The test uses 3D.
5. **Colt's idle looks more detailed than his other animations.** Either accept it, or redraw the idle to match the rest.
6. **Mech size.** Nothing is fixed beyond "about three times a person". It gets settled when the first new mech is tested beside Longhorn.

## Things to look at, in order

Open the `.html` files by double-clicking them. They need nothing installed.

| File | What it is |
|---|---|
| `mockups/direction-2p5d/mercys-rest-2p5d.html` | The new background look test. Has switches under the picture. |
| `mockups/direction-2p5d/shots/before-and-after.png` | Current backdrop above, new test below. |
| `mockups/proposal-colt-gun/colt-gun-proposal.png` | Gun size options. |
| `mockups/texmechs-lit.html` | The current battle concept: a fight that plays itself, both locations. |
| `mockups/validation/review-colt-v4/viewer-old-vs-v4.html` | Colt's old animation beside revision 4, playing in sync. |
| `mockups/handoff-art-round-4.md` | What the art should be, written for whoever generates it. Round 3 sits beside it and still applies where round 4 is silent. |
| `mockups/handoff-effects-supplement.md` | Battle effects still needed, for later. |
| `mockups/checklist-colt-sheets.md` | The checks every character sheet has to pass. |

## How the art has been made

Chris relays between Claude Code and an image-generating chat thread. The thread draws sprite sheets from the handoff files; Claude Code measures and checks each delivery (frame sizes, feet on the baseline, mirrors, timing, muzzle positions) and builds side-by-side viewers. Nothing goes into the battle concept until someone has looked at it and said yes.

All art so far is AI-generated for look tests. None of it is cleared to ship. If any AI-made content ever reaches players, the store requires that to be disclosed.

Sprite sheet format, so you can read the checklists: one PNG per action, 64 x 64 frames, feet at pixel (32, 60), one row per facing direction, timing in an `atlas.json` beside the sheets. Colt has twelve actions and 186 frames.

## What is in the folder

- `CLAUDE.md`: the project rules Claude Code reads on its own at the start of every session.
- `HANDOFF.md`: notes from the first concept (a dinosaur fantasy RPG). Whether that concept is shelved has not been decided, so nothing of it has been deleted.
- `reference image 1.png` to `6.png`: your mood references for the dinosaur concept.
- `mockups/`: everything else. `mockups/cleanup-candidates.md` lists what is superseded. Nothing has been deleted; that waits until the direction is settled.

## What is not in the folder, or not safe to share yet

- **Nothing has been committed or pushed.** The GitHub repository is empty. You only have these files if Chris sent you the folder.
- **Before the first commit, three things need fixing:**
  - `mockups/sprites/Tex-Mechs-Sprites/animation/` contains a folder named after a real tractor brand. Rename or remove it.
  - `mockups/colt-gun-reference-*.png` are third-party pictures (another work's prop, a shop logo). Keep them out of the repository.
  - The folder is about 195 MB, mostly zips and generated HTML. Decide what is worth tracking.
- **The design document** (`Tex-Mechs-GDD.md`) is on Chris's machine, not here. It names other games as influences, so it needs those lines reworded before it can go in the repository.
- **The shared battle-concept artifact** is at https://claude.ai/artifact/C7MpUqW3bX7zuwiCbd1iaF. It shows the older version.

## First session with Claude Code

1. Install Claude Code and sign in. The current instructions are at https://code.claude.com/docs.
2. Open a terminal in the project folder and run `claude`.
3. It reads `CLAUDE.md` automatically. Then say:

   > Read TEX-MECHS-HANDOFF.md and mockups/handoff-art-round-4.md, then tell me in a few lines where the project stands and what is waiting on me.

Things worth knowing on day one:

- It asks before it edits files or runs commands. Read what it is asking; you can say no.
- Ask it to show you something rather than describe it: "open the environment test and screenshot it at night".
- It only knows what is in the folder and what you tell it. It has no memory of Chris's sessions beyond these files.
- Say "don't change anything yet, just report" when you want an opinion first. It will hold to that.
- Commits and pushes only happen when you ask for them.

Good first requests:

- "Show me the three gun sizes on Colt's Six-Shooter frame as well."
- "In the environment test, move the camera lower and closer and show me a screenshot."
- "List what art is still missing before the battle concept can use the thicker characters."
