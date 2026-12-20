#!/usr/bin/env python3
"""Generate 12 original pixel-art Clawd animated GIFs for Discord Rich Presence.

Matches the exact mascot geometry and palette of claude-rpc's Clawd GIFs:
  BG:    #0c0c0c
  BODY:  #de886d (shade #b96951, highlight #eba18a)
  EYE:   #060606
Rendered on a 32x32 pixel grid and scaled nearest-neighbor to 512x512.
"""

from pathlib import Path
from PIL import Image, ImageDraw
import math

OUT_DIR = Path(__file__).resolve().parent.parent / "assets" / "animations"
OUT_DIR.mkdir(parents=True, exist_ok=True)

GRID = 32
SCALE = 16
SIZE = GRID * SCALE

BG = (12, 12, 12)
CLAWD = (222, 136, 109)
CLAWD_DARK = (182, 104, 80)
CLAWD_LIGHT = (240, 166, 142)
SHADOW = (4, 4, 4)
EYE = (8, 8, 8)
WHITE = (245, 245, 245)
GREEN = (74, 222, 128)
GREEN_DARK = (22, 163, 74)
RED = (248, 113, 113)
RED_DARK = (185, 28, 28)
YELLOW = (251, 191, 36)
YELLOW_LIGHT = (254, 240, 138)
ORANGE = (251, 146, 60)
CYAN = (56, 189, 248)
CYAN_DARK = (14, 116, 144)
PURPLE = (192, 132, 252)
PURPLE_DARK = (126, 34, 206)
PINK = (244, 114, 182)
PINK_LIGHT = (251, 207, 232)
SLATE = (100, 116, 139)
SLATE_LIGHT = (148, 163, 184)
SLATE_DARK = (51, 65, 85)
BROWN = (120, 82, 58)
GRAY = (160, 160, 170)
GRAY_DARK = (90, 90, 100)


def new_canvas():
    return Image.new("RGB", (GRID, GRID), BG)


def px(d, x, y, c):
    if 0 <= x < GRID and 0 <= y < GRID:
        d.point((x, y), fill=c)


def rect(d, x, y, w, h, c):
    d.rectangle([x, y, x + w - 1, y + h - 1], fill=c)


def draw_clawd(d, x=11, y=16, arms_up=False, blink=False, happy=False, startled=False, leg_step=0, shadow=True, squash=0):
    """Draw the iconic Clawd pixel crab centered around (x, y) top-left of body."""
    body_h = max(4, 6 - squash)
    body_y = y + squash
    if shadow:
        rect(d, x + 1, y + 8, 8, 1, SHADOW)
    # Legs (4 little legs)
    if leg_step == 0:
        legs = [(x + 1, body_y + body_h), (x + 3, body_y + body_h), (x + 6, body_y + body_h), (x + 8, body_y + body_h)]
    elif leg_step == 1:
        legs = [(x + 1, body_y + body_h), (x + 3, body_y + body_h - 1), (x + 6, body_y + body_h), (x + 8, body_y + body_h - 1)]
    else:
        legs = [(x + 1, body_y + body_h - 1), (x + 3, body_y + body_h), (x + 6, body_y + body_h - 1), (x + 8, body_y + body_h)]
    for lx, ly in legs:
        rect(d, lx, ly, 1, 2 if ly == body_y + body_h else 1, CLAWD)
    # Body
    rect(d, x, body_y, 10, body_h, CLAWD)
    # Subtle top highlight for polish
    rect(d, x + 1, body_y, 8, 1, CLAWD_LIGHT)
    # Arms
    if arms_up:
        rect(d, x - 2, body_y - 1, 2, 2, CLAWD)
        rect(d, x + 10, body_y - 1, 2, 2, CLAWD)
    else:
        rect(d, x - 2, body_y + 2, 2, 2, CLAWD)
        rect(d, x + 10, body_y + 2, 2, 2, CLAWD)
    # Eyes
    ey = body_y + max(1, (body_h - 2) // 2)
    if blink:
        rect(d, x + 2, ey + 1, 2, 1, EYE)
        rect(d, x + 6, ey + 1, 2, 1, EYE)
    elif happy:
        px(d, x + 2, ey + 1, EYE); px(d, x + 3, ey, EYE)
        px(d, x + 6, ey, EYE); px(d, x + 7, ey + 1, EYE)
    elif startled:
        rect(d, x + 2, ey, 1, 2, EYE)
        rect(d, x + 7, ey, 1, 2, EYE)
        rect(d, x + 4, ey + 2, 2, 1, EYE)
    else:
        rect(d, x + 2, ey, 1, 2, EYE)
        rect(d, x + 7, ey, 1, 2, EYE)


def sparkle(d, x, y, c, phase):
    if phase == 0:
        px(d, x, y, c)
    elif phase == 1:
        px(d, x, y, WHITE)
        px(d, x - 1, y, c); px(d, x + 1, y, c)
        px(d, x, y - 1, c); px(d, x, y + 1, c)
    else:
        px(d, x, y, c)
        px(d, x - 1, y - 1, c); px(d, x + 1, y + 1, c)


def save_gif(frames, name, duration=120):
    scaled = [f.resize((SIZE, SIZE), Image.NEAREST) for f in frames]
    out = OUT_DIR / name
    scaled[0].save(
        out,
        save_all=True,
        append_images=scaled[1:],
        duration=duration,
        loop=0,
        optimize=True,
        disposal=2,
    )
    print(f"wrote {out.name}: {len(scaled)} frames, {out.stat().st_size // 1024} KB")


def gen_shipped():
    frames = []
    confetti_colors = [GREEN, YELLOW, CYAN, PINK, ORANGE]
    for i in range(12):
        im = new_canvas()
        d = ImageDraw.Draw(im)
        bounce = int(round(abs(math.sin(i * math.pi / 6)) * 3))
        # Rocket blasting off on the right
        ry = 18 - (i * 2) % 24
        if ry > -4:
            rect(d, 24, ry, 3, 5, WHITE)
            px(d, 25, ry - 1, RED)
            px(d, 24, ry + 4, SLATE); px(d, 26, ry + 4, SLATE)
            px(d, 25, ry + 2, CYAN)
            # Flame
            fc = YELLOW if i % 2 == 0 else ORANGE
            px(d, 25, ry + 5, fc)
            if i % 2 == 0:
                px(d, 25, ry + 6, RED)
        # Confetti falling
        for k in range(10):
            cx = (k * 7 + i * 2) % 30 + 1
            cy = (k * 5 + i * 3) % 26
            px(d, cx, cy, confetti_colors[k % len(confetti_colors)])
        # Green check badge top-left
        rect(d, 4, 4, 7, 7, GREEN_DARK)
        rect(d, 5, 5, 5, 5, GREEN)
        px(d, 5, 7, BG); px(d, 6, 8, BG); px(d, 7, 7, BG); px(d, 8, 6, BG); px(d, 9, 5, BG)
        draw_clawd(d, x=9, y=17 - bounce, arms_up=(bounce > 1), happy=True, leg_step=i % 2, shadow=False)
        rect(d, 10, 25, 8, 1, SHADOW)
        frames.append(im)
    save_gif(frames, "clawd-shipped.gif", 100)


def gen_compacting():
    frames = []
    for i in range(12):
        im = new_canvas()
        d = ImageDraw.Draw(im)
        t = i / 12.0
        squeeze = int(round(math.sin(t * math.pi) * 2))
        gap = max(1, int(round(6 * (1 - abs(math.sin(t * math.pi))))))
        # Two press walls pushing purple/cyan context blocks together
        left_x = 6 + (6 - gap)
        right_x = 25 - (6 - gap)
        rect(d, left_x, 8, 2, 7, SLATE_LIGHT)
        rect(d, right_x, 8, 2, 7, SLATE_LIGHT)
        # Compressed blocks in middle
        bw = max(2, right_x - left_x - 2)
        bc = PURPLE if gap > 2 else CYAN
        rect(d, left_x + 2, 9, bw, 5, bc)
        for bx in range(left_x + 3, left_x + 2 + bw, 2):
            px(d, bx, 10, WHITE if gap <= 2 else PURPLE_DARK)
            px(d, bx, 12, CYAN_DARK if gap <= 2 else YELLOW)
        if gap <= 2:
            sparkle(d, 16, 6, CYAN, i % 3)
            sparkle(d, 12, 5, YELLOW, (i + 1) % 3)
            sparkle(d, 20, 5, PINK, (i + 2) % 3)
        draw_clawd(d, x=11, y=17, squash=squeeze, arms_up=(gap <= 2), blink=(i in (5, 6)))
        frames.append(im)
    save_gif(frames, "clawd-compacting.gif", 110)


def gen_debugging():
    frames = []
    for i in range(12):
        im = new_canvas()
        d = ImageDraw.Draw(im)
        # Scuttling bug on the right
        bx = 22 + (1 if i % 4 < 2 else -1)
        by = 22
        rect(d, bx, by, 3, 2, RED)
        px(d, bx - 1, by, RED_DARK); px(d, bx + 3, by, RED_DARK)
        px(d, bx - 1, by + 2, RED_DARK); px(d, bx + 3, by + 2, RED_DARK)
        px(d, bx + 1, by - 1, YELLOW if i % 2 == 0 else RED_DARK)
        # Magnifying glass bobbing over the bug
        mx = 19 + int(round(math.sin(i * math.pi / 6) * 2))
        my = 16 + int(round(math.cos(i * math.pi / 6) * 1))
        rect(d, mx, my, 5, 5, SLATE_LIGHT)
        rect(d, mx + 1, my + 1, 3, 3, (30, 58, 95))
        px(d, mx + 1, my + 1, CYAN)
        px(d, mx - 1, my + 5, BROWN); px(d, mx - 2, my + 6, BROWN)
        # Sparkle when glass passes over bug
        if i % 6 == 0:
            sparkle(d, bx + 1, by - 3, YELLOW, 1)
        draw_clawd(d, x=6, y=17, leg_step=i % 2, blink=(i == 9))
        frames.append(im)
    save_gif(frames, "clawd-debugging.gif", 120)


def gen_thinking():
    frames = []
    for i in range(12):
        im = new_canvas()
        d = ImageDraw.Draw(im)
        # Thought trail dots rising
        if i % 12 >= 1:
            rect(d, 19, 13, 1, 1, SLATE_LIGHT)
        if i % 12 >= 2:
            rect(d, 20, 10, 2, 2, SLATE_LIGHT)
        # Main thought cloud
        rect(d, 14, 3, 12, 6, WHITE)
        rect(d, 16, 2, 8, 8, WHITE)
        rect(d, 15, 4, 10, 4, (226, 232, 240))
        # Animated thinking dots / lightbulb glow inside cloud
        dot_colors = [SLATE, PURPLE, CYAN]
        for k in range(3):
            active = (i // 2) % 3 == k
            c = dot_colors[k] if active else SLATE_LIGHT
            dy = 5 if not active else 4
            rect(d, 17 + k * 3, dy, 2, 2, c)
        bob = 1 if i % 6 < 3 else 0
        draw_clawd(d, x=9, y=17 + bob, blink=(i == 10))
        frames.append(im)
    save_gif(frames, "clawd-thinking.gif", 140)


def gen_reading():
    frames = []
    for i in range(10):
        im = new_canvas()
        d = ImageDraw.Draw(im)
        draw_clawd(d, x=11, y=15, blink=(i == 7))
        # Open book in front of Clawd
        rect(d, 8, 21, 16, 6, CYAN_DARK)
        rect(d, 9, 20, 6, 6, WHITE)
        rect(d, 17, 20, 6, 6, WHITE)
        rect(d, 15, 21, 2, 5, BROWN)
        # Text lines on pages
        for ly in (21, 23, 24):
            rect(d, 10, ly, 4, 1, SLATE)
            rect(d, 18, ly, 4, 1, SLATE)
        # Flipping page animation
        flip_x = 17 - int((i % 5) * 2)
        if i % 5 < 4:
            rect(d, flip_x, 19, 1, 6, YELLOW_LIGHT)
        # Floating knowledge sparkle
        sparkle(d, 16, 9 - (i % 4), CYAN, i % 3)
        frames.append(im)
    save_gif(frames, "clawd-reading.gif", 130)


def gen_terminal():
    frames = []
    for i in range(12):
        im = new_canvas()
        d = ImageDraw.Draw(im)
        # CRT monitor on right
        rect(d, 15, 6, 15, 13, SLATE_DARK)
        rect(d, 16, 7, 13, 11, (6, 20, 12))
        rect(d, 20, 19, 4, 2, SLATE)
        rect(d, 18, 21, 8, 1, SLATE_LIGHT)
        # Scrolling green code lines
        for row in range(4):
            y = 8 + row * 2
            w = 3 + ((row * 5 + i * 3) % 8)
            c = GREEN if row < 3 else CYAN
            rect(d, 17, y, w, 1, c)
        # Blinking cursor
        if i % 2 == 0:
            rect(d, 17 + ((i * 2) % 7), 16, 2, 1, GREEN)
        # Clawd typing beside terminal
        bob = i % 2
        draw_clawd(d, x=3, y=16 + bob, arms_up=(i % 3 == 0), leg_step=0)
        frames.append(im)
    save_gif(frames, "clawd-terminal.gif", 110)


def gen_coffee():
    frames = []
    for i in range(12):
        im = new_canvas()
        d = ImageDraw.Draw(im)
        draw_clawd(d, x=9, y=17, blink=(i in (4, 5, 10)), happy=(i in (0, 1, 2, 8)))
        # Cozy coffee mug on the right
        rect(d, 22, 20, 5, 5, WHITE)
        rect(d, 27, 21, 1, 3, WHITE)
        px(d, 26, 24, SLATE_LIGHT)
        rect(d, 23, 21, 3, 1, BROWN)
        # Rising steam curls
        for s in range(2):
            sx = 23 + s * 2 + (1 if (i + s) % 4 < 2 else 0)
            sy = 19 - ((i + s * 3) % 6)
            px(d, sx, sy, SLATE_LIGHT)
            px(d, sx, sy - 1, GRAY_DARK)
        # Soft floating Zzz
        if i % 6 < 4:
            zy = 10 - (i % 4)
            px(d, 8, zy, CYAN); px(d, 9, zy, CYAN); px(d, 8, zy + 1, CYAN); px(d, 9, zy + 2, CYAN)
        frames.append(im)
    save_gif(frames, "clawd-coffee.gif", 150)


def gen_celebrating():
    frames = []
    spark_pts = [(6, 7), (25, 8), (9, 4), (22, 5), (4, 15), (27, 14)]
    spark_cols = [YELLOW, PINK, CYAN, GREEN, ORANGE, PURPLE]
    for i in range(12):
        im = new_canvas()
        d = ImageDraw.Draw(im)
        # Gold trophy floating above
        ty = 4 + (1 if i % 4 < 2 else 0)
        rect(d, 13, ty, 6, 4, YELLOW)
        px(d, 12, ty + 1, YELLOW); px(d, 19, ty + 1, YELLOW)
        rect(d, 14, ty + 1, 4, 1, YELLOW_LIGHT)
        rect(d, 15, ty + 4, 2, 2, ORANGE)
        rect(d, 14, ty + 6, 4, 1, YELLOW)
        # Sparkles
        for idx, (sx, sy) in enumerate(spark_pts):
            sparkle(d, sx, sy, spark_cols[idx], (i + idx) % 3)
        # Dancing Clawd
        dx = 11 + (-1 if i % 4 == 1 else 1 if i % 4 == 3 else 0)
        dy = 17 - (1 if i % 2 == 0 else 0)
        draw_clawd(d, x=dx, y=dy, arms_up=(i % 2 == 0), happy=True, leg_step=i % 2)
        frames.append(im)
    save_gif(frames, "clawd-celebrating.gif", 110)


def gen_opus():
    frames = []
    for i in range(12):
        im = new_canvas()
        d = ImageDraw.Draw(im)
        # Cosmic purple aura ring behind Clawd
        for k in range(8):
            ang = k * (math.pi / 4) + i * (math.pi / 6)
            ax = int(round(16 + math.cos(ang) * 11))
            ay = int(round(17 + math.sin(ang) * 9))
            c = PURPLE if k % 2 == 0 else YELLOW
            sparkle(d, ax, ay, c, (i + k) % 3)
        # Subtle purple glow under feet
        rect(d, 9, 25, 14, 1, PURPLE_DARK)
        bob = 1 if i % 6 < 3 else 0
        draw_clawd(d, x=11, y=16 + bob, blink=(i == 8))
        # Golden crown
        cy = 12 + bob
        rect(d, 12, cy + 2, 8, 2, YELLOW)
        px(d, 12, cy + 1, YELLOW); px(d, 15, cy, YELLOW_LIGHT); px(d, 16, cy, YELLOW_LIGHT); px(d, 19, cy + 1, YELLOW)
        px(d, 14, cy + 3, PURPLE); px(d, 17, cy + 3, CYAN)
        frames.append(im)
    save_gif(frames, "clawd-opus.gif", 130)


def gen_sonnet():
    frames = []
    for i in range(12):
        im = new_canvas()
        d = ImageDraw.Draw(im)
        bob = 1 if i % 2 == 0 else 0
        # Floating cyan/pink music/code notes
        for n in range(3):
            nx = 5 + n * 10 + (1 if i % 4 < 2 else 0)
            ny = 12 - ((i + n * 4) % 9)
            nc = CYAN if n % 2 == 0 else PINK
            rect(d, nx, ny, 2, 2, nc)
            rect(d, nx + 1, ny - 3, 1, 3, nc)
            px(d, nx + 2, ny - 3, nc)
        draw_clawd(d, x=11, y=16 + bob, happy=(i % 4 == 0), leg_step=i % 2)
        # Cyan headphones
        hy = 15 + bob
        rect(d, 11, hy - 1, 10, 1, CYAN)
        rect(d, 9, hy + 1, 2, 4, CYAN)
        rect(d, 21, hy + 1, 2, 4, CYAN)
        px(d, 9, hy + 2, WHITE); px(d, 22, hy + 2, WHITE)
        frames.append(im)
    save_gif(frames, "clawd-sonnet.gif", 120)


def gen_haiku():
    frames = []
    for i in range(10):
        im = new_canvas()
        d = ImageDraw.Draw(im)
        # Speed lines sweeping left
        for s in range(5):
            sy = 14 + s * 3
            sx = (28 - (i * 5 + s * 7)) % 28
            rect(d, sx, sy, 4, 1, CYAN if s % 2 == 0 else WHITE)
        # Cherry blossom petals fluttering
        for p in range(6):
            px_x = (30 - (i * 3 + p * 6)) % 31
            px_y = (4 + p * 4 + (i % 3)) % 24
            rect(d, px_x, px_y, 2, 1, PINK if p % 2 == 0 else PINK_LIGHT)
        # Fast zooming Clawd
        dy = 17 + (0 if i % 2 == 0 else -1)
        draw_clawd(d, x=13, y=dy, arms_up=True, leg_step=i % 2, shadow=False)
        rect(d, 14, 25, 8, 1, SHADOW)
        frames.append(im)
    save_gif(frames, "clawd-haiku.gif", 80)


def gen_error():
    frames = []
    for i in range(10):
        im = new_canvas()
        d = ImageDraw.Draw(im)
        # Slight horizontal shake
        shake = -1 if i % 2 == 0 and i < 6 else 1 if i % 2 == 1 and i < 6 else 0
        # Red alert badge blinking above
        if i % 2 == 0 or i >= 6:
            rect(d, 13, 4, 6, 8, RED_DARK)
            rect(d, 14, 5, 4, 6, RED)
            rect(d, 15, 6, 2, 3, WHITE)
            px(d, 15, 10, WHITE); px(d, 16, 10, WHITE)
        # Rising smoke puffs
        for s in range(3):
            sx = 22 + s + (i % 2)
            sy = 16 - ((i + s * 2) % 6)
            rect(d, sx, sy, 2, 2, GRAY if s == 0 else GRAY_DARK)
        draw_clawd(d, x=11 + shake, y=17, startled=True, arms_up=True)
        frames.append(im)
    save_gif(frames, "clawd-error.gif", 110)


if __name__ == "__main__":
    gen_shipped()
    gen_compacting()
    gen_debugging()
    gen_thinking()
    gen_reading()
    gen_terminal()
    gen_coffee()
    gen_celebrating()
    gen_opus()
    gen_sonnet()
    gen_haiku()
    gen_error()
    print("Done: 12 new animated Clawd GIFs generated.")
