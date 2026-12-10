#!/usr/bin/env python3
"""Original pixel sprites for Love Belgrade. Not traced from the concept boards."""
import struct
import zlib
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / "arcades" / "assets" / "sprites"
COLORS = {
    ".": None,
    "o": (69, 75, 71, 255),
    "s": (228, 196, 168, 255),
    "d": (58, 42, 36, 255),
    "w": (236, 232, 220, 255),
    "g": (126, 187, 137, 255),
    "n": (141, 159, 120, 255),
    "u": (119, 141, 158, 255),
    "p": (194, 161, 154, 255),
    "v": (161, 139, 165, 255),
    "y": (195, 160, 93, 255),
    "k": (98, 104, 98, 255),
    "e": (69, 75, 71, 255),
    "r": (82, 125, 93, 255),
    "c": (55, 62, 64, 255),
    "b": (184, 189, 181, 255),
    "m": (215, 240, 212, 255),
    "a": (194, 168, 120, 255),
}


def blank(w, h):
    return [["."] * w for _ in range(h)]


def pix(grid, x, y, color):
    if color == ".":
        return
    if 0 <= x < len(grid[0]) and 0 <= y < len(grid):
        grid[y][x] = color


def rect(grid, x, y, w, h, color):
    for yy in range(y, y + h):
        for xx in range(x, x + w):
            pix(grid, xx, yy, color)


def person(coat, hair, prop, step):
    grid = blank(16, 24)
    rect(grid, 5, 1, 6, 2, hair)
    rect(grid, 4, 2, 8, 6, "o")
    rect(grid, 5, 3, 6, 4, "s")
    pix(grid, 6, 4, "o")
    pix(grid, 9, 4, "o")
    pix(grid, 7, 6, "o")
    rect(grid, 4, 8, 8, 8, "o")
    rect(grid, 5, 9, 6, 6, coat)
    if step == 0:
        rect(grid, 5, 16, 2, 6, "k")
        rect(grid, 9, 16, 2, 6, "k")
        rect(grid, 5, 21, 2, 2, "e")
        rect(grid, 9, 21, 2, 2, "e")
    else:
        rect(grid, 4, 16, 2, 5, "k")
        rect(grid, 10, 16, 2, 6, "k")
        rect(grid, 4, 20, 2, 2, "e")
        rect(grid, 10, 21, 2, 2, "e")
    if prop == "radio":
        rect(grid, 12, 11, 3, 4, "o")
        rect(grid, 13, 12, 1, 2, "m")
    elif prop == "camera":
        rect(grid, 12, 11, 3, 3, "c")
        pix(grid, 13, 12, "b")
    elif prop == "keys":
        pix(grid, 12, 12, "a")
        pix(grid, 13, 13, "a")
    elif prop == "bag":
        rect(grid, 12, 12, 3, 4, "y")
    return grid


def tile_wall():
    grid = blank(16, 16)
    rect(grid, 0, 0, 16, 16, "b")
    rect(grid, 0, 0, 16, 1, "o")
    rect(grid, 0, 15, 16, 1, "o")
    for x in (0, 8):
        rect(grid, x, 0, 1, 16, "o")
    return grid


def tile_window():
    grid = tile_wall()
    rect(grid, 3, 3, 4, 6, "a")
    rect(grid, 9, 3, 4, 6, "a")
    rect(grid, 3, 3, 4, 1, "o")
    rect(grid, 9, 3, 4, 1, "o")
    return grid


def tile_water():
    grid = blank(16, 16)
    rect(grid, 0, 0, 16, 16, (120, 156, 158, 255) and "u")
    for y in (4, 10):
        for x in range(0, 16, 4):
            pix(grid, x, y, "m")
            pix(grid, x + 1, y, "m")
    return grid


def tile_door():
    grid = tile_wall()
    rect(grid, 5, 4, 6, 12, "o")
    rect(grid, 6, 5, 4, 10, "k")
    pix(grid, 9, 10, "a")
    return grid


def tile_lamp():
    grid = blank(16, 16)
    rect(grid, 7, 4, 2, 12, "o")
    rect(grid, 4, 1, 8, 4, "a")
    rect(grid, 5, 2, 6, 2, "y")
    return grid


def tile_glass():
    grid = blank(16, 16)
    rect(grid, 6, 2, 4, 2, "o")
    rect(grid, 5, 4, 6, 8, "a")
    rect(grid, 6, 5, 4, 6, "y")
    rect(grid, 6, 12, 4, 2, "o")
    return grid


def tile_heart():
    grid = blank(16, 16)
    rect(grid, 3, 4, 4, 4, "p")
    rect(grid, 9, 4, 4, 4, "p")
    rect(grid, 4, 8, 8, 3, "p")
    rect(grid, 6, 11, 4, 2, "p")
    pix(grid, 7, 13, "p")
    pix(grid, 8, 13, "p")
    return grid


def upscale(grid, scale):
    h = len(grid) * scale
    w = len(grid[0]) * scale
    out = [[None] * w for _ in range(h)]
    for y, row in enumerate(grid):
        for x, color in enumerate(row):
            rgba = COLORS[color] if isinstance(color, str) else color
            for dy in range(scale):
                for dx in range(scale):
                    out[y * scale + dy][x * scale + dx] = rgba
    return out


def png(rows):
    h = len(rows)
    w = len(rows[0])
    raw = bytearray()
    for row in rows:
        raw.append(0)
        for pixel in row:
            raw.extend(pixel or (0, 0, 0, 0))

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b"")


def sheet(frames, scale):
    scaled = [upscale(frame, scale) for frame in frames]
    h = len(scaled[0])
    w = sum(len(frame[0]) for frame in scaled)
    rows = [[None] * w for _ in range(h)]
    x = 0
    for frame in scaled:
        fw = len(frame[0])
        for y, row in enumerate(frame):
            rows[y][x:x + fw] = row
        x += fw
    return rows


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    cast = [
        person("g", "d", "radio", 0),
        person("g", "d", "radio", 1),
        person("u", "d", "camera", 0),
        person("u", "d", "camera", 1),
        person("p", "d", "bag", 0),
        person("v", "w", "keys", 0),
        person("y", "d", "bag", 0),
        person("g", "d", "none", 0),
        person("k", "d", "none", 0),
        person("v", "w", "none", 0),
        person("u", "w", "none", 0),
        person("y", "d", "keys", 0),
    ]
    props = [tile_wall(), tile_window(), tile_water(), tile_door(), tile_lamp(), tile_glass(), tile_heart()]
    (OUT / "cast.png").write_bytes(png(sheet(cast, 2)))
    (OUT / "props.png").write_bytes(png(sheet(props, 1)))
    print(OUT)


if __name__ == "__main__":
    main()
