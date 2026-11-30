"""Build the photo album into _site/.

- Copies the page files and everything in photos/.
- Makes smaller thumbnails in thumbs/ (needs ImageMagick; falls back to originals).
- Writes photos.json, which the page reads to know what to show.

Subfolders of photos/ become separate albums. Filenames become captions:
  2024-02-14 first date.jpg  ->  caption "first date", date 14 Feb 2024
  IMG_1234.jpg               ->  no caption
"""

import json
import os
import re
import shutil
import subprocess
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[2]
PHOTOS = ROOT / "photos"
OUT = ROOT / "_site"
PAGE_FILES = ["index.html", "style.css", "script.js"]
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".avif"}
THUMB_SIZE = 900

DATE_PREFIX = re.compile(r"^(\d{4})[-_.]?(\d{2})[-_.]?(\d{2})[\s_.-]*")
CAMERA_NAME = re.compile(r"(?i)(img|dsc[nf]?|pxl|mvimg|photo|image|screenshot)?[\s\d()]*")
ORDER_PREFIX = re.compile(r"^\d{1,2}[\s._-]+")


def find_imagemagick():
    if shutil.which("magick"):
        return ["magick"], ["magick", "identify"]
    # On Windows, "convert" is an unrelated system tool, so never use it there.
    if os.name != "nt" and shutil.which("convert") and shutil.which("identify"):
        return ["convert"], ["identify"]
    return None, None


CONVERT, IDENTIFY = find_imagemagick()


def caption_for(stem):
    date = None
    match = DATE_PREFIX.match(stem)
    if match:
        y, m, d = match.groups()
        if 1 <= int(m) <= 12 and 1 <= int(d) <= 31:
            date = f"{y}-{m}-{d}"
            stem = stem[match.end():]
    text = re.sub(r"[_]+|(?<=\S)-(?=\S)|\s+", " ", stem).strip()
    if CAMERA_NAME.fullmatch(text):
        text = ""
    return text, date


def album_title(folder_name):
    return ORDER_PREFIX.sub("", folder_name).replace("_", " ").strip()


def make_thumb(src, dst):
    if not CONVERT:
        return False
    dst.parent.mkdir(parents=True, exist_ok=True)
    cmd = CONVERT + [
        f"{src}[0]",  # first frame only, for GIFs
        "-auto-orient",
        "-thumbnail", f"{THUMB_SIZE}x{THUMB_SIZE}>",
        "-quality", "82",
        str(dst),
    ]
    return subprocess.run(cmd, capture_output=True).returncode == 0


def dimensions(path):
    if not IDENTIFY:
        return None, None
    result = subprocess.run(
        IDENTIFY + ["-format", "%w %h\n", f"{path}[0]"], capture_output=True, text=True
    )
    try:
        w, h = result.stdout.split()[:2]
        return int(w), int(h)
    except ValueError:
        return None, None


def url(path):
    return quote(path.relative_to(OUT).as_posix())


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()

    for name in PAGE_FILES:
        shutil.copy2(ROOT / name, OUT / name)

    albums = {}
    if PHOTOS.exists():
        shutil.copytree(PHOTOS, OUT / "photos")
        images = sorted(
            (p for p in (OUT / "photos").rglob("*") if p.suffix.lower() in IMAGE_EXTS),
            key=lambda p: p.relative_to(OUT).as_posix().lower(),
        )
        for image in images:
            rel = image.relative_to(OUT / "photos")
            album = rel.parts[0] if len(rel.parts) > 1 else ""
            thumb = OUT / "thumbs" / rel
            has_thumb = make_thumb(image, thumb)
            w, h = dimensions(thumb if has_thumb else image)
            caption, date = caption_for(image.stem)

            albums.setdefault(album, []).append({
                "src": url(image),
                "thumb": url(thumb if has_thumb else image),
                "w": w,
                "h": h,
                "caption": caption,
                "date": date,
            })

    manifest = {
        "albums": [
            {"name": album_title(name), "photos": photos}
            for name, photos in sorted(albums.items(), key=lambda kv: (kv[0] != "", kv[0].lower()))
        ]
    }
    (OUT / "photos.json").write_text(json.dumps(manifest, indent=1), encoding="utf-8")

    total = sum(len(p) for p in albums.values())
    tool = "ImageMagick" if CONVERT else "no ImageMagick (using originals as thumbnails)"
    print(f"Built {total} photo(s) in {len(albums)} album(s) with {tool} -> {OUT}")


if __name__ == "__main__":
    main()
