#!/usr/bin/env python3
"""Render the S.O.V.E.R.E.I.G.N. singularity icon as PNG files."""

import math
import struct
import zlib
from pathlib import Path

OUT = Path("/workspace/public/icons")


def chunk(tag: bytes, data: bytes) -> bytes:
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)


def write_png(path: Path, size: int) -> None:
    rows = []
    cx = cy = (size - 1) / 2
    for y in range(size):
        row = bytearray([0])
        for x in range(size):
            dx = (x - cx) / size
            dy = (y - cy) / size
            r = math.hypot(dx, dy)
            angle = math.atan2(dy, dx)
            red, green, blue = 3, 3, 3

            # Soft crimson field
            if r < 0.46:
                glow = max(0.0, 1 - abs(r - 0.22) / 0.24)
                red = min(255, int(3 + glow * 90))
                green = int(glow * 8)
                blue = int(glow * 12)

            # Event horizon
            horizon = abs(r - 0.20)
            if horizon < 0.028:
                heat = 1 - horizon / 0.028
                red = min(255, int(139 + heat * 116))
                green = int(heat * 18)
                blue = int(16 + heat * 30)

            # Void
            if r < 0.155:
                red, green, blue = 3, 3, 3

            # Gold orbital accents
            orbit = abs((dx * dx) / 0.34 + (dy * dy) / 0.12 - 0.18)
            if orbit < 0.012 and r > 0.16:
                red, green, blue = 184, 134, 11

            orbit2 = abs((dx * dx) / 0.12 + (dy * dy) / 0.34 - 0.18)
            if orbit2 < 0.010 and r > 0.16:
                red, green, blue = 184, 134, 11

            # Thin outer ring
            if abs(r - 0.42) < 0.008:
                red, green, blue = 184, 134, 11

            _ = angle
            row.extend((red, green, blue))
        rows.append(bytes(row))

    raw = b"".join(rows)
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")
    path.write_bytes(png)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, size in {
        "icon-1024.png": 1024,
        "icon-512.png": 512,
        "icon-192.png": 192,
        "apple-touch-icon.png": 180,
    }.items():
        write_png(OUT / name, size)
    write_png(Path("/workspace/public/favicon.ico"), 32)


if __name__ == "__main__":
    main()
