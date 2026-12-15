# Twelve Nights of Christmas

A family countdown to Christmas: one new game or activity each evening from
Dec 13 to Dec 24 (Christmas Eve). You click a door on a drawing of a
house to open that night's game. It's made to be played
together on a desktop browser at least 1280px wide.

The names, house, photos and card drawings in this repo are all made-up
samples. Swap in your own: see [Make it yours](#make-it-yours).

Try it: https://antlam.github.io/twelve-nights/ (press **Test mode** to open
every day)

## The twelve nights

| Day | Date | Title | What it is | Folder |
| --- | --- | --- | --- | --- |
| 1 | Sun Dec 13 | Make an elf | Dress up an elf for each of us and the pet | `day06` |
| 2 | Mon Dec 14 | Snowball fight! | Snowball toss with the Day 1 elves | `snowball` |
| 3 | Tue Dec 15 | Build a snowman | Stack and decorate a snowman | `day02` |
| 4 | Wed Dec 16 | Carrot catch | Retro arcade: catch carrots, dodge coal | `day03` |
| 5 | Thu Dec 17 | Gingerbread house | Ice a gingerbread house | `day04` |
| 6 | Fri Dec 18 | Jingle keys | Play carols on falling notes | `day08` |
| 7 | Sat Dec 19 | Aurora lights | Paint the northern lights | `day07` |
| 8 | Sun Dec 20 | Dash to Santa's | Retro platformer to Santa's house, starring your Day 1 elf | `day05` |
| 9 | Mon Dec 21 | Snowflake design! | Draw a snowflake: each stroke repeats around the centre | `day09` |
| 10 | Tue Dec 22 | Spelling bee | Spelling presents (ages 7–10) | `day11` |
| 11 | Wed Dec 23 | Photo scrapbook | Three groups of photos taped onto a page | `day10` |
| 12 | Thu Dec 24 | Christmas cards pack! | Open a pack of full-art cards | `day12` |

The folder names don't match the day numbers: `src/days/registry.ts` says
which folder opens on which day. String the Lights (`day01`) is set aside
and isn't on any day.

## Make it yours

1. **Dates**: set `START_DATE` in `src/config.ts`.
2. **Names and words**: edit `src/data/content.json`. The three names are two
   grown-ups and a kid (a shorter elf), plus a pet.
3. **Photos** (Day 11): replace the sample pictures in
   `src/days/day10/photos/`, and the labels in `src/data/house.json`.
4. **Card drawings** (Day 12): replace `public/assets/day12-card-*.svg`, and
   the card words in `content.json`.
5. **House**: replace `public/assets/house.svg` and move things in
   `src/data/house.json` to match. The roof lights and the porch tinsel are
   `ROOF` and `RAIL` in `src/lib/pixelHouse.ts`.
6. **Elves**: skin and hair are `SKINS`, `HAIR` and `LONG_HAIR` in
   `src/days/day06/elf.ts`.

## Privacy

If you add your own family's things, think about who can see your repo and
your site:

- Anything you commit stays in the git history, even after you delete it.
  Keep your personalised copy in a private repo, and put the site behind a
  sign-in if it has photos.
- Use first names only, and leave out house numbers, street signs and school
  names.
- Run each photo through `scripts/prep-photo.swift` first (needs a Mac): it
  removes the GPS location, the camera details and the date.
- The site has `noindex, nofollow` and a `robots.txt` that blocks all
  crawling. Remove them if you want it to be found.
- Everything players make (elves, snowman, scores, pictures) is saved only in
  their own browser, in localStorage (keys starting with `twelve-nights:`)
  and the IndexedDB database `twelve-nights`. Nothing is uploaded.

## Run locally

Needs Node 20.19+ (Node 22 or 24 is fine).

```bash
npm install
```

```bash
npm run dev
```

Open the address Vite prints (usually http://localhost:5173/).

## Test a day before it opens

Day N unlocks at local midnight on `START_DATE + (N - 1)`, set in
`src/config.ts` (`START_DATE = "2026-12-13"`). Doors are locked by date
everywhere, including on the dev server. To test early:

- **Test mode**, at the top of the home page, opens every door in that browser
  until you switch it off. Set `SHOW_TEST_MODE` in `src/config.ts` to `false`
  to hide it before your countdown starts, so nobody can peek.
- `?preview=all` opens every door, just for that visit:
  http://localhost:5173/?preview=all
- `?date=2026-12-20` pretends today is that date:
  http://localhost:5173/?date=2026-12-20
- Add a hash to jump straight to a day: `?preview=all#/day/3`

Both also work on the live site.

`UNLOCK_ALL` in `src/config.ts` opens every day for everyone. Set it back to
`false` before your countdown starts, or the surprise is spoiled.

To reset a browser after testing, clear the site's data in that browser's
settings or dev tools: localStorage keys starting with `twelve-nights:` and the
IndexedDB database `twelve-nights`. A private window always starts fresh.

## Edit the words

All text is in `src/data/content.json`:

| Key | What it is |
| --- | --- |
| `family.names`, `family.pet` | First names and the pet's, for Day 1 (Make an elf) |
| `home` | The home-screen title |
| `days."1"` … `days."12"` | Each day's `title`, shown at the top of the day and on its door |
| `snowmanLines` | Silly things the Day 3 snowman says |
| `reindeerNames`, `reindeerCheers` | Day 4 (Carrot catch) reindeer names and end-of-game cheers |
| `roomMoments`, `photoNotes` | Day 11 captions: one per group of photos, and optional ones for single photos |
| `spelling` | Day 10 word lists, see below |
| `holoCards`, `secretCard` | Day 12 cards: `name`, `title`, `type`, `hp`, two `moves` (name and power) and `flavor`. The secret card shows ★★★ instead of HP |

`spelling` holds word lists under `christmas` and `everyday`:

- `easy`: 5–7 letters, ages 7–8. The first letter is shown.
- `tricky`: 6–11 letters with silent letters and tricky endings, ages 9–10.

It also has `roundSize`, `cheers`, `tryAgain` and the `done` line. Each word
needs a picture in `src/days/day11/sprites.ts`, or it shows a present.

The card types `Sky`, `Snow`, `Sea` and `Star` have icons in `TYPE_ICON` in
`src/days/day12/index.ts`. Add one there for a new type.

## Add art

Images load from paths in `src/data/assets.json`, and files live in
`public/assets/`. A missing file falls back to a simple placeholder shape,
so art can be dropped in whenever it's ready:

1. Save it with the file name below.
2. Put it in `public/assets/`.
3. Commit and push.

To use a different name or format (the Day 12 cards are `.svg`), change its
path in `assets.json`.

Drawings for the retro games (Days 4 and 8) are shrunk to a small pixel size
and drawn with crisp pixels, so bold, chunky drawings work best. Draw
characters **facing right**.

| File | Used for |
| --- | --- |
| `house.svg` | The house on the home screen and Day 7. Keep it 1600×1000, and move things in `src/data/house.json` to match (see below) |
| `day03-reindeer.png` | Day 4 hero. Its nose should be near the top right; otherwise adjust `NOSE` in `src/days/day03/index.ts` |
| `day03-carrot.png`, `day03-golden-carrot.png`, `day03-coal.png` | Day 4 falling things |
| `day04-gingerbread-house.png` | Day 5 gingerbread house |
| `day05-snowman.png`, `day05-ice.png`, `day05-snowball.png`, `day05-presents.png`, `day05-candy-cane-fence.png` | Day 8 obstacles |
| `day05-cookie.png`, `day05-santa-house.png` | Day 8 collectible and finish line |
| `day12-pack.png` | Day 12 pack (optional; it's drawn in CSS without it) |
| `day12-card-1.svg`, `day12-card-2.svg`, `day12-card-3.svg` | Day 12 card drawings, in the same order as `holoCards` |
| `day12-card-secret.svg` | Day 12 secret card drawing |

The Day 12 drawings have a transparent background, so they sit over each
card's painted scene. Cut-out photos of kids' drawings work well.

### Moving doors, lights and rooms (`src/data/house.json`)

All positions are in the house picture's own pixels (1600×1000):

- `doors`: the 12 clickable doors on the home screen (`x`, `y`, `w`, `h`), in
  day order.
- `rooms`: Day 11's photo groups, in order, named by `label`, and the windows
  that glow on the home screen once a group has been looked through (`hit`
  and `windows`). Photos go in `src/days/day10/photos/<room id>/`, prepared
  with
  `swift scripts/prep-photo.swift <iPhone photo> <group folder>/1.jpg`. They
  show in file-name order.
- `lightPoints`: dots for String the Lights (set aside). Keep the `id`s
  stable, or saved strands lose those points.
- `chimney`: the top of the chimney (not used right now).

## How it's built

- Vite + TypeScript, no UI framework. `npm run build` type-checks and builds
  to `dist/`.
- `src/main.ts`: the hash router (`#/` home, `#/day/N`).
- `src/home.ts`: the house, doors, snowfall, and saved lights, rooms and
  snowflakes.
- `src/shell.ts`: the page around each day: title, Back button, and the
  music and sound buttons. Sound is off by default.
- `src/days/dayNN/index.ts`: each day exports `mount(container, ctx)` and
  `unmount()`.
- `src/engine/`: a shared retro arcade engine for Days 4 and 8 (game loop,
  arrow/WASD/Space input, sprites, collisions, HUD, start and end screens,
  arcade cabinet frame). The pixel font is Press Start 2P (OFL).
- `src/lib/flat.ts`: flat pixel-art helpers. The Day 3 snowman and the Day 1
  elves are drawn in code, so they have no image files.
- `src/lib/music.ts`: background carols as chiptune (all public domain). It
  pauses on Day 6, which makes its own music.
- `src/lib/ui.ts`: shared helpers, including the pop-up messages. A new
  message replaces the one showing.
- `src/lib/storage.ts` and `src/lib/gallery.ts`: localStorage and IndexedDB
  access, each wrapped so a full or disabled store never breaks the app.

## Deploy

Every push to `main` builds and deploys to GitHub Pages
(`.github/workflows/deploy.yml`). In your own copy, turn it on once under
**Settings > Pages > Source: GitHub Actions**. A GitHub Pages site is public,
so use a host with a sign-in if you add photos.

It's a static site, so any other host works too: run `npm run build` (Node 24
works) and serve `dist/`.
