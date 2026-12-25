# Cleanup candidates

Nothing here has been deleted. Review this list once the art direction is settled, then decide what goes.

## Superseded reference folders (made during round 3)

- `sprites/reference-colt-56/`: export of Colt's current animation sheets. Still the only PNG copy of that set outside the page, so keep until Colt is redrawn.
- `sprites/reference-characters/`: first attempt at a character reference folder. Replaced by `sprites/art-reference/`.

## Art packs with rejected or replaced content

- `sprites/Tex-Mechs-Cast/` and `Tex-Mechs-Cast.zip`, `Tex-Mechs-Cast.html`: 35 px humans are rejected. The Rail Crawler sheet is still useful as a motion reference.
- `sprites/Tex-Mechs-Sprites/animation/`: the rejected 3D-style animated set. One folder in it is named after a real tractor brand and must be renamed or removed before any commit.
- `sprites/Tex-Mechs-Viewer.html`, `sprites/Tex-Mechs-Motion.mp4`: previews of that rejected set.
- `sprites/Tex-Mechs-Environment.zip`, `sprites/Tex-Mechs-Sprites.zip`: zips of folders that are already unpacked.
- `sprites/Tex-Mechs-Environment/mockups/Tex-Mechs-Mockup-standalone.html`: identical to `sprites/Tex-Mechs-Frontier.html`.

## Older mockup files

- `texmechs.html`, `texart.js`, `build-texart.py`: the version before the scenery and lighting. `texmechs-lit.html` replaced it.
- `Tex-Mechs-Mockup-standalone.html`: single-file copy of that older version.
- `prompts-texmechs.md`: the first prompt set, replaced by `handoff-art-round-3.md`.

## Keep

- `sprites/Tex-Mechs-Frontier.html`: `build-texlit.py` builds the artifact from it.
- `sprites/Tex-Mechs-Sprites/units/`: source of the approved painted poses.
- `sprites/Tex-Mechs-Environment/`: scenery and props in use.
- `sprites/art-reference/` and `sprites/art-reference.zip`: the current reference pack.
- Everything for the dinosaur concept, until Chris says whether it is shelved.

## Validation tools (added 2026-12-22, throwaway)

- `validation/` — motion viewer for checking delivered sheets: `build-colt-viewer.py`, `viewer-template.html`, generated `colt-viewer.html`, and `colt-viewer-two-up-test.html` (the reference set loaded twice, only to test the side-by-side layout). Remove once the character sheets are accepted.
- `checklist-colt-sheets.md` — validation checklist for Colt's twelve sheets.
- `validation/delivered/colt-v2/` — unpacked copy of the Colt v2 delivery (source zip is in Downloads). Provisional, under review.
- `validation/review-colt-v2/` — contact sheets and the side-by-side viewer for that delivery.
- `validation/delivered/colt-v3/` — unpacked copy of the Colt revision 3 delivery (source zip is in Downloads). Provisional, under review.
- `validation/review-colt-v3/` — comparison sheets, two side-by-side viewers and playback filmstrips for revision 3.
- `validation/delivered/colt-v4/` — unpacked copy of the Colt revision 4 delivery (source zip is in Downloads). Provisional, under review.
- `validation/review-colt-v4/` — comparison sheets, two side-by-side viewers and playback filmstrips for revision 4.

## Added 2026-12-22 (evening): environment direction and gun proposal

Keep while under review:

- `handoff-art-round-4.md`: current handoff. It adds to `handoff-art-round-3.md`, which is left unchanged.
- `direction-2p5d/`: the Mercy's Rest 2.5D look test (`mercys-rest-2p5d.html`, its `src/`, `build.py`, `shoot.sh`, `sprites-used/` copies and `shots/`).
- `proposal-colt-gun/`: the gun size proposal image and the script that draws it.

Must not be committed or published:

- `colt-gun-reference-prop.png`, `colt-gun-reference-anime.png`, `colt-gun-reference-revolver.png`: third-party pictures saved from chat as silhouette references. One shows another work's prop and one carries a shop's logo.

Now stale, not deleted:

- `sprites/art-reference/HANDOFF.md` and `sprites/art-reference.zip` still hold the round 3 text.
- The retro background layers in `sprites/Tex-Mechs-Environment/` are superseded as a look target but still feed the current battle concept.

## Moved out 2026-12-22

The earlier dinosaur RPG concept (its handoff, six mood reference images, mockup page, build scripts, sprite sheets and screenshots) was moved to `C:\Dev\Colton-Game-dinosaur-archive`. Nothing was deleted. Lines above that mention it are out of date.
