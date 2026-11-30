"""Build the photo album into _site/.

- Copies the page files.
- Makes web-sized copies of everything in photos/ (a thumbnail and a large view).
  These are re-saved without metadata, so camera info and GPS never reach the site.
- Copies any songs in audio/ (the page plays them).
- Writes photos.json, which the page reads to know what to show.

Subfolders of photos/ become separate albums. Filenames become captions:
  2024-02-14 first date.jpg  ->  caption "first date", date 14 Feb 2024
  IMG_20240214_123456.jpg    ->  no caption, date 14 Feb 2024
Photos without a date in the name use the date the camera recorded.

Needs Pillow:  pip install pillow
"""

import json
import re
import shutil
from datetime import date as Date
from pathlib import Path
from urllib.parse import quote

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[2]
PHOTOS = ROOT / "photos"
AUDIO = ROOT / "audio"
AUDIO_EXTS = {".mp3", ".m4a", ".ogg", ".wav"}
OUT = ROOT / "_site"
PAGE_FILES = ["index.html", "style.css", "script.js"]
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".gif", ".webp"}
SIZES = {"thumbs": 800, "large": 2000}

CAMERA_PREFIX = re.compile(
    r"(?i)^(img|vid|pxl|mvimg|dsc[nf]?|photo|image|screenshot|snapchat|signal|whatsapp image|received)"
    r"(?=[\s_-]*\d)[\s_-]*"
)
DATE = re.compile(r"^((?:19|20)\d{2})[-_.]?(\d{2})[-_.]?(\d{2})")
TIME = re.compile(r"^[\s_.-]*(?:at[\s_.-]*)?\d{2}[.:_-]?\d{2}[.:_-]?\d{2}\d{0,3}")
LEFTOVER_JUNK = re.compile(
    r"(?i)[\s\d()_.~-]*(collage|edit(ed)?|burst\w*|portrait|cover|original|copy)?[\s\d()_.~-]*"
)
ORDER_PREFIX = re.compile(r"^\d{1,2}[\s._-]+")


def parse_date(y, m, d):
    try:
        return Date(int(y), int(m), int(d)).isoformat()
    except ValueError:
        return None


def caption_for(stem):
    """Split a filename into (caption, iso date). Camera-style names give no caption."""
    text = CAMERA_PREFIX.sub("", stem, count=1)
    found = None
    match = DATE.match(text)
    if match and (found := parse_date(*match.groups())):
        text = TIME.sub("", text[match.end():], count=1)
    if LEFTOVER_JUNK.fullmatch(text):
        return "", found
    # "beach-day" -> "beach day", but keep hyphens in names that already have spaces ("t-rex").
    separators = r"[_\s]+" if " " in text.strip() else r"[_\s-]+"
    text = re.sub(separators, " ", text).strip(" -_.")
    return text, found


def camera_date(img):
    exif = img.getexif()
    raw = exif.get_ifd(0x8769).get(0x9003) or exif.get(0x0132)  # DateTimeOriginal, DateTime
    if isinstance(raw, str) and len(raw) >= 10:
        return parse_date(raw[0:4], raw[5:7], raw[8:10])
    return None


def song_title(stem):
    """'Ciarán - Houston (Lyric Video)' -> 'Ciarán – Houston'"""
    junk = r"(?i)\s*[\(\[][^\)\]]*(lyric|official|video|audio|visuali[sz]er|hd|4k|remaster)[^\)\]]*[\)\]]"
    title = re.sub(junk, "", stem)
    return re.sub(r"\s+-\s+", " – ", title.replace("_", " ")).strip()


def collect_music():
    if not AUDIO.exists():
        return []
    tracks = []
    for src in sorted(p for p in AUDIO.rglob("*") if p.suffix.lower() in AUDIO_EXTS):
        dst = OUT / "audio" / src.relative_to(AUDIO)
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)
        tracks.append({"src": url(dst), "title": song_title(src.stem)})
    return tracks


def album_title(folder_name):
    return ORDER_PREFIX.sub("", folder_name).replace("_", " ").strip()


def web_copy(img, size, dst):
    copy = img.copy()
    copy.thumbnail((size, size), Image.LANCZOS)
    dst.parent.mkdir(parents=True, exist_ok=True)
    if dst.suffix.lower() in {".jpg", ".jpeg"}:
        copy.convert("RGB").save(dst, quality=84, optimize=True, progressive=True)
    else:
        copy.save(dst, optimize=True)  # no exif passed -> metadata dropped


def url(path):
    return quote(path.relative_to(OUT).as_posix())


def process(src, rel):
    caption, found_date = caption_for(src.stem)

    if src.suffix.lower() == ".gif":
        # Keep GIFs as they are so they stay animated.
        dst = OUT / "large" / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)
        with Image.open(src) as img:
            w, h = img.size
        return {"src": url(dst), "thumb": url(dst), "w": w, "h": h,
                "caption": caption, "date": found_date}

    with Image.open(src) as img:
        found_date = found_date or camera_date(img)
        img = ImageOps.exif_transpose(img)  # apply phone rotation before dropping metadata
        out = {}
        for folder, size in SIZES.items():
            dst = OUT / folder / rel
            web_copy(img, size, dst)
            out[folder] = dst
        w, h = img.size

    return {"src": url(out["large"]), "thumb": url(out["thumbs"]), "w": w, "h": h,
            "caption": caption, "date": found_date}


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()

    for name in PAGE_FILES:
        shutil.copy2(ROOT / name, OUT / name)

    albums = {}
    images = sorted(
        (p for p in PHOTOS.rglob("*") if p.is_file() and p.suffix.lower() in IMAGE_EXTS),
        key=lambda p: p.relative_to(PHOTOS).as_posix().lower(),
    ) if PHOTOS.exists() else []

    for src in images:
        rel = src.relative_to(PHOTOS)
        album = rel.parts[0] if len(rel.parts) > 1 else ""
        try:
            albums.setdefault(album, []).append(process(src, rel))
        except Exception as error:  # one bad file shouldn't break the whole album
            print(f"Skipped {rel}: {error}")

    manifest = {
        "albums": [
            {"name": album_title(name), "photos": photos}
            for name, photos in sorted(albums.items(), key=lambda kv: (kv[0] != "", kv[0].lower()))
        ],
        "music": collect_music(),
    }
    (OUT / "photos.json").write_text(json.dumps(manifest, indent=1), encoding="utf-8")

    total = sum(len(p) for p in albums.values())
    print(f"Built {total} photo(s) in {len(albums)} album(s), {len(manifest['music'])} song(s) -> {OUT}")


if __name__ == "__main__":
    main()
