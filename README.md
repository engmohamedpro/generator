# Plus90 Attribute Generator

A static website that turns a players file (market value, position, age, height, foot) into tactical attributes.
Your file is processed in the browser and is never uploaded.

## Use
1. Open the website and choose `players-teams.json.gz`.
2. Search and inspect players.
3. Pick a file type and press Preview to read its contents (10 players per page, following your search and filters).
4. Download the plus90-layout file, a CSV, or the full JSON.

Command line (writes the Brotli `.br` file plus a CSV):

    node tools/generate.mjs players-teams.json.gz out

## What is generated
- **Overall**: market value on a log curve, corrected for age (veterans are worth less than they can play; young players are priced for their future). No potential rating.
- **Team ratings**: attack, support, defence, goalkeeping.
- **Technical**: finishing, long shots, passing, vision, crossing, dribbling, first touch, heading, set pieces, penalties.
- **Defending**: marking, tackling, interceptions, positioning.
- **Mental**: off the ball, decisions, composure, work rate, teamwork, aggression, leadership.
- **Physical**: pace, acceleration, agility, stamina, strength, jumping.
- **Goalkeeping**: reflexes, handling, one on ones, aerial command, positioning, distribution, sweeping.
- Also: other positions, playing style and weak foot (1-5).

## Accuracy
- No match statistics are used. Attributes come from market value, position, age, height and foot, plus a stable per-player variation.
- Well-known players have hand-written profiles in `js/profiles.js` (editorial judgement; edit them freely).
- Other positions are inferred unless a profile lists them. Missing value, age, height or foot is estimated and flagged.

## Using it in plus90
- The export keeps the columns the current loader reads and adds one column per new attribute. The game ignores the new columns until its loader and match engine read them.
- `potDelta` is 0 for everyone. The current game limits merge upgrades to potential minus overall, so that rule needs changing before shipping this data.
- The game loads `.br`; use the command line tool for that. Bump `tmBundleVersion` so installs re-import.
- Player ids come from the source photo ids, so they differ from the ids in the current bundle.
- Real names and photos may need a licence before release.
