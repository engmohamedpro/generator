# Talent Loom

A static website that turns a players file (market value, position, age, height, foot) into tactical attributes.
Your file is processed in the browser and is never uploaded.

## Use
1. Open the website and choose a season.
2. Search and inspect players.
3. Pick a file type and press Preview to read its contents (10 players per page, following your search and filters).
4. Download the columnar game file, a CSV, or the full JSON.

## Add a new season
Upload the new file to the `data` folder with this exact name pattern: `players-2027.json.gz`
(on GitHub: open `data`, then **Add file > Upload files > Commit changes**).
The website finds it and adds it to the top of the Season list.

Command line (writes the Brotli `.br` file plus a CSV):

    node tools/generate.mjs data/players-2026.json.gz out

## Icons
The **Icons** tab reads `data/icons.json`: the original list plus added real players, with name, nationality, era, positions, height and foot,
compiled from general knowledge (check them before release). Ratings and playing styles are editorial estimates.
Detailed attributes and weak foot are generated. A few original entries that could not be identified keep their old names.
The original entries were matched to real players by judgement (position, era, nationality, ratings), so check them.

## Photos
Season players show the photo links in the season file. No icon photos are included: to add one you have the right to use,
upload it as `photos/<id>.jpg` (for example `photos/30000100.jpg`), or put its address in the `img` column.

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

## The game file
- One array per field, with one extra column per attribute.
- `potDelta` is 0 for everyone, because no potential is generated.
- The command line tool writes the Brotli `.br` version.
- Real names and photos may need a licence before release.
