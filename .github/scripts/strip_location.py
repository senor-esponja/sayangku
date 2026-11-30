"""Remove GPS location from the JPEGs in photos/ before committing them.

The picture itself is not re-compressed - only the location tag is removed.

    python .github/scripts/strip_location.py
"""

import hashlib
import struct
from io import BytesIO
from pathlib import Path

from PIL import Image

PHOTOS = Path(__file__).resolve().parents[2] / "photos"
GPS_TAG = 0x8825


def pixels(path):
    with Image.open(path) as img:
        return hashlib.md5(img.tobytes()).hexdigest()


def strip(path):
    data = path.read_bytes()
    exif = Image.open(BytesIO(data)).getexif()
    if GPS_TAG not in exif:
        return False
    del exif[GPS_TAG]
    payload = b"Exif\x00\x00" + exif.tobytes()

    out, i, replaced = [data[:2]], 2, False
    while i < len(data):
        marker = data[i:i + 2]
        if marker[1] == 0xDA:  # start of image data - copy the rest untouched
            out.append(data[i:])
            break
        length = struct.unpack(">H", data[i + 2:i + 4])[0]
        segment = data[i:i + 2 + length]
        if not replaced and marker == b"\xff\xe1" and segment[4:10] == b"Exif\x00\x00":
            segment = b"\xff\xe1" + struct.pack(">H", len(payload) + 2) + payload
            replaced = True
        out.append(segment)
        i += 2 + length

    before = pixels(path)
    path.write_bytes(b"".join(out))
    if pixels(path) != before:
        path.write_bytes(data)
        raise RuntimeError("image changed unexpectedly - left as it was")
    return True


def main():
    files = sorted(p for p in PHOTOS.rglob("*") if p.suffix.lower() in {".jpg", ".jpeg"})
    cleaned = 0
    for path in files:
        try:
            if strip(path):
                cleaned += 1
                print(f"removed location: {path.relative_to(PHOTOS)}")
        except Exception as error:
            print(f"skipped {path.relative_to(PHOTOS)}: {error}")
    print(f"Done. {cleaned} of {len(files)} photo(s) had a location.")


if __name__ == "__main__":
    main()
