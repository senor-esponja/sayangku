# sayangku

A little photo album, hosted on GitHub Pages.

## Adding photos

1. Put pictures in the `photos/` folder (`.jpg`, `.png`, `.webp`, `.gif`).
2. Remove the location from them (see below).
3. Commit and push. The site rebuilds itself in about a minute.

**Captions come from filenames:**

| Filename | Shows as |
| --- | --- |
| `2024-02-14 first date.jpg` | "first date", 14 Feb 2024 |
| `beach_day.jpg` | "beach day" |
| `IMG_20240214_123456.jpg` | just the date, 14 Feb 2024 |

Photos are shown in filename order, so starting names with a date keeps them chronological.
A time after the date (`2024-02-14_093000 breakfast.jpg`) keeps same-day photos in order and isn't shown.

**Albums:** subfolders become separate sections, e.g. `photos/bali trip/…`.
A leading number like `01 bali trip` sets the order and is hidden from the title.

**The menu:** albums are listed on a menu card under the title. Tapping one switches the page to
that course without reloading: new colours, new border text and floating emoji, and the photos
laid out in that course's own style. Each course has its own link (e.g. `…/#osaka`) and the
browser's back button works.

| Menu | Folder | Photos shown as |
| --- | --- | --- |
| chef's selection (home) | `photos/main/` (and loose photos) | torn-paper collage |
| family malaysia | `photos/family_malaysia/` | polaroids pegged on a washing line |
| osaka | `photos/osaka/` | photo-booth strips |
| jakarta | `photos/jakarta/` | airmail postcards |
| weebie | `photos/weebie/` | a sheet of stickers |
| jija | `photos/jija/` | 35mm film strips |
| mommy+daddy | `photos/mommyndaddy/` | a greeting card that opens |

For the greeting card, name the cover photo `Front` and the inside photo `Inside`; any other photos
in that folder sit below the card.

**Plates:** big albums aren't shown all at once. Each course shows a random handful (a "plate"),
and **🔀 next plate** swaps in the next handful from the same album, working through every photo
before repeating. Opening a photo lets you flick through the whole album.

Everything about the courses (names, folders, emoji, notes, layout, border text, floating emoji,
the card's message) is in `MENU` at the top of `script.js`; colours are at the top of `style.css`.
Courses with no photos yet say "coming soon". A folder that isn't in `MENU` still gets a line at the
bottom of the menu.

> iPhone `.HEIC` photos don't display in most browsers. Export them as JPG first
> (on iPhone: Settings → Camera → Formats → Most Compatible).

## Privacy: remove locations before pushing

Phone photos usually record where they were taken. The website only ever shows
resized copies with that information removed, but the original files in this repo
are public too. Before committing new photos, run:

```sh
python .github/scripts/strip_location.py
```

It removes only the location; the picture itself is untouched.

## Music

Put an `.mp3` (or `.m4a`/`.ogg`) in the `audio/` folder. It starts on the visitor's first tap
(browsers don't allow sound before that), and the spinning record in the corner plays/pauses it.
Several files play one after another. The title comes from the filename,
e.g. `Artist - Song (Lyric Video).mp3` shows as "Artist – Song".

## Fun stuff on the page

- Click any photo to open it.
- 🔀 **next plate** serves a new handful from the course you're on, 🎲 **surprise me** opens a random photo from it.
- Double-click (or double-tap) a photo to heart it. Hearts are saved on that device.
- Click the title letters or any empty space for confetti.

## Customising

Change the title and the paragraph in `index.html`, colours at the top of `style.css`,
and the floating emoji and border text at the top of `script.js`.

## One-time setup

In the repo on GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Preview on your computer

```sh
pip install pillow
python .github/scripts/build.py
python -m http.server -d _site
```

Then open http://localhost:8000.
