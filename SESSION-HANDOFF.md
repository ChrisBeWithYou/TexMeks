# Session handoff (written 2026-12-23)

For the next Claude Code session. Read `CLAUDE.md` first (rules and layout), then `TEX-MECHS-HANDOFF.md` (project state, written for Colton). This file only holds what those two do not.

## Do first

1. **Folder rename is not done.** Chris wants `C:\Dev\Colton-Game` renamed to `C:\Dev\TexMeks`. It failed from inside the session ("Device or resource busy"). Chris has to close everything open in the folder and run `Rename-Item C:\Dev\Colton-Game TexMeks` in PowerShell. If this session is running in `C:\Dev\TexMeks`, it is done.
   - After the rename, one doc still names the old path: `mockups/cleanup-candidates.md` (the line about the archive). The archive folder itself keeps its name, `C:\Dev\Colton-Game-dinosaur-archive`.
   - The two screenshot scripts no longer hard-code the folder, so they work from either name.
2. **Uncommitted work, waiting on Chris's say-so to commit and push** (remote `texmeks`, branch `main`):
   - `CLAUDE.md` (rewritten to cover Tex-Mechs only)
   - `TEX-MECHS-HANDOFF.md`
   - `mockups/cleanup-candidates.md`
   - `mockups/shootlit.sh`, `mockups/direction-2p5d/shoot.sh` (folder path fix)
   - `SESSION-HANDOFF.md` (this file)

## Git

- Two commits on `main`, both pushed to `texmeks` (https://github.com/ChrisBeWithYou/TexMeks, public): `ce9253b`, `5e14a73`.
- Remote `origin` still points at the old, empty repository. It can be removed once Chris agrees.
- Commit and push only when asked. Before any commit, scan new text and file names for commercial game names (the hard rule in `CLAUDE.md`).

## Published artifact

- Tex-Mechs battle concept: https://claude.ai/artifact/C7MpUqW3bX7zuwiCbd1iaF
  - slug `59f7d15b-ffc0-49e4-a845-ba810399dd0c`, shared publicly, title "Tex-Mechs battle concept".
  - It shows the older look. Nothing from the 2.5D test, Colt's revision 4 sheets or the gun proposal is in it. Do not change it until Chris asks.
- The earlier dinosaur concept artifact still exists online (slug `d99376e1-29df-4074-9008-6d2f0cba227a`). Its local files are in the archive folder, outside the repository.

## Waiting on review, not integrated anywhere

| Item | Where | Waiting for |
|---|---|---|
| 2.5D environment test for Mercy's Rest | `mockups/direction-2p5d/mercys-rest-2p5d.html` | Go or no-go, and which camera |
| Colt's oversized revolver, three sizes | `mockups/proposal-colt-gun/colt-gun-proposal.png` | A size; the two larger ones do not fit the 64 px frame |
| Colt revision 4 sheets | `mockups/validation/delivered/colt-v4`, report in `mockups/validation/review-colt-v4` | Sign-off; three small open points are in the report |
| Effects art brief | `mockups/handoff-effects-supplement.md` | Held until characters and mechs are settled |

The environment test was checked from still screenshots only. Nobody has watched it run for frame rate, and the Wide and Low cameras were not looked at.

## Facts that are easy to lose

- "The approved thicker design" was identified by measurement as the second standing row plus Colt's revision 4. Colton has not confirmed that reading.
- The 3:1 mech-to-character ratio came from an earlier comparison picture. It is a rough on-screen impression, not a measurement rule. Mech frame sizes stay open until one new mech is tested beside Longhorn.
- The design document is at `C:\Users\chris\Downloads\Tex-Mechs-GDD.md`. It names other games, so it cannot go into the repository until reworded.
- `mockups/colt-gun-reference-*.png` are other people's pictures, kept locally as shape references only. They are excluded by `.gitignore` and must stay out of the repository.
- A rejected animated sprite set under `mockups/sprites/Tex-Mechs-Sprites/` uses a real tractor brand name in its file names. It is excluded by `.gitignore`; do not commit it.

## Tooling notes for this machine

- A shell hook rewrites common commands for shorter output. Use `rtk proxy grep ...` when exact grep output is needed.
- Very long heredocs fail in the Windows shell. Write the file with the editor tool, then run it.
- Headless Chrome renders the WebGL pages through software rendering; see the two `shoot` scripts for the exact flags.
