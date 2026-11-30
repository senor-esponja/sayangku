# sayangku

A little photo album, hosted on GitHub Pages.

## Adding photos

1. Put pictures in the `photos/` folder (`.jpg`, `.png`, `.webp`, `.gif`, `.avif`).
2. Commit and push. The site rebuilds itself in about a minute.

**Captions come from filenames:**

| Filename | Shows as |
| --- | --- |
| `2024-02-14 first date.jpg` | "first date", 14 February 2024 |
| `beach_day.jpg` | "beach day" |
| `IMG_1234.jpg` | no caption |

Photos are shown in filename order, so starting names with a date keeps them chronological.

**Albums:** subfolders become separate sections, e.g. `photos/bali trip/…`.
A leading number like `01 bali trip` sets the order and is hidden from the title.

> iPhone `.HEIC` photos don't display in most browsers. Export them as JPG first
> (on iPhone: Settings → Camera → Formats → Most Compatible).

## Customising

Change the title and tagline in `index.html`, and the colours at the top of `style.css`.

## One-time setup

In the repo on GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Preview on your computer

```sh
python .github/scripts/build.py
python -m http.server -d _site
```

Then open http://localhost:8000. Thumbnails are only generated if
[ImageMagick](https://imagemagick.org) is installed. Without it, the originals are used.
