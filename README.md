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

- The photos form a collage; hover one to pull it to the front, click to open it.
- 🔀 **shuffle** re-throws the collage, 🎲 **surprise me** opens a random photo.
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
