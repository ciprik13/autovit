#!/usr/bin/env python3
"""Merge the positioned <svg> pieces of Auto VIT .dc.html files into clean SVG files.

Usage: python3 -I scripts/extract-logos.py SRC_DIR OUT_DIR
"""
import html as htmllib
import re
import sys
from pathlib import Path

SVG_RE = re.compile(r"<svg\b([^>]*)>(.*?)</svg>", re.S)
# Solid shapes drawn as HTML divs (e.g. the red bar in the square profile logos)
RECT_RE = re.compile(
    r'<div style="position: absolute; left: (-?[\d.]+)px; top: (-?[\d.]+)px; '
    r'width: ([\d.]+)px; height: ([\d.]+)px; background: (#[0-9A-Fa-f]{3,8})">'
)
BOARD_RE = re.compile(
    r'<div style="position: relative; width: ([\d.]+)px; height: ([\d.]+)px; background: ([^;"]+)'
)


def attr(attrs: str, name: str):
    m = re.search(rf'\b{name}="([^"]*)"', attrs)
    return m.group(1) if m else None


def px(style: str, prop: str) -> float:
    m = re.search(rf"(?<![-\w]){prop}:\s*(-?[\d.]+)px", style)
    if not m:
        raise ValueError(f"missing {prop} in style: {style}")
    return float(m.group(1))


def fmt(n: float) -> str:
    return f"{n:.2f}".rstrip("0").rstrip(".")


def prefix_ids(svg_inner: str, pre: str) -> str:
    """Prefix every id and every reference to it, in one pass (safe when one id is a prefix of another)."""
    ids = set(re.findall(r'(?<![\w-])id="([^"]+)"', svg_inner))
    if not ids:
        return svg_inner
    names = "|".join(re.escape(i) for i in sorted(ids, key=len, reverse=True))
    pattern = re.compile(
        rf'((?<![\w-])id="|url\(\s*[\'"]?#|href="#)({names})(?=["\'\s)])'
    )
    return pattern.sub(lambda m: f"{m.group(1)}{pre}{m.group(2)}", svg_inner)


def read(path: Path):
    html = path.read_text(encoding="utf-8")
    board = BOARD_RE.search(html)
    if not board:
        raise ValueError(f"{path.name}: artboard div not found")
    w, h, bg = float(board.group(1)), float(board.group(2)), board.group(3).strip()
    pieces = []
    for i, m in enumerate(SVG_RE.finditer(html)):
        attrs, inner = m.group(1), m.group(2)
        style = attr(attrs, "style") or ""
        if not attr(attrs, "viewBox"):
            raise ValueError(f"{path.name}: <svg> piece {i} has no viewBox")
        pieces.append(
            {
                "label": attr(attrs, "aria-label") or f"piece-{i}",
                "viewBox": attr(attrs, "viewBox"),
                "fill_rule": attr(attrs, "fill-rule") or "nonzero",
                "x": px(style, "left"),
                "y": px(style, "top"),
                "w": px(style, "width"),
                "h": px(style, "height"),
                "inner": prefix_ids(inner, f"p{i}-"),
            }
        )
    rects = [
        {"x": float(x), "y": float(y), "w": float(rw), "h": float(rh), "fill": fill}
        for x, y, rw, rh, fill in RECT_RE.findall(html)
    ]
    # Every absolutely positioned element must be understood: an svg piece, a solid rect,
    # or a text label (designer annotations in Elemente, intentionally skipped).
    absolute = len(re.findall(r"position:\s*absolute", html))
    labels = len(re.findall(r'<div style="position: absolute;[^"]*font-size', html))
    if absolute != len(pieces) + len(rects) + labels:
        print(
            f"WARNING {path.name}: {absolute} positioned elements, but only "
            f"{len(pieces)} svg + {len(rects)} rects + {labels} labels recognised",
            file=sys.stderr,
        )
    return (w, h, bg), pieces, rects


def build(pieces, box, bg=None, label="Auto VIT", rects=()) -> str:
    x, y, w, h = box
    out = [
        f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
        f'viewBox="{fmt(x)} {fmt(y)} {fmt(w)} {fmt(h)}" role="img" aria-label="{htmllib.escape(label, quote=True)}">'
    ]
    if bg:
        out.append(f'<rect x="{fmt(x)}" y="{fmt(y)}" width="{fmt(w)}" height="{fmt(h)}" fill="{bg}"/>')
    for p in pieces:
        out.append(
            f'<svg x="{fmt(p["x"])}" y="{fmt(p["y"])}" width="{fmt(p["w"])}" height="{fmt(p["h"])}" '
            f'viewBox="{p["viewBox"]}" fill-rule="{p["fill_rule"]}" overflow="visible">{p["inner"]}</svg>'
        )
    for r in rects:
        out.append(
            f'<rect x="{fmt(r["x"])}" y="{fmt(r["y"])}" width="{fmt(r["w"])}" height="{fmt(r["h"])}" fill="{r["fill"]}"/>'
        )
    out.append("</svg>")
    return "\n".join(out) + "\n"


def bbox(pieces, pad=0.0):
    """Tight box around pieces (and rects, which have the same x/y/w/h keys)."""
    x0 = min(p["x"] for p in pieces) - pad
    y0 = min(p["y"] for p in pieces) - pad
    x1 = max(p["x"] + p["w"] for p in pieces) + pad
    y1 = max(p["y"] + p["h"] for p in pieces) + pad
    return (x0, y0, x1 - x0, y1 - y0)


# (source file, output file, mode) — "crop": tight box, transparent; "board": full artboard with background
JOBS = [
    ("PlatInchis.dc.html", "logo-dark.svg", "crop"),
    ("PlatDeschis.dc.html", "logo-light.svg", "crop"),
    ("Main.dc.html", "logo-silver.svg", "crop"),
    ("VitMetalic.dc.html", "logo-silver-vit.svg", "crop"),
    ("LogoFaruri.dc.html", "logo-headlights.svg", "crop"),
    ("PozaProfil.dc.html", "profile.svg", "board"),
    ("PozaProfilFaruri.dc.html", "profile-headlights.svg", "board"),
]

ELEMENT_NAMES = {"Mașină": "car", "AUTO": "word-auto", "VIT": "word-vit",
                 "Linie roșie": "red-line", "IMPORT AUTO": "tagline"}


def main(src: Path, dst: Path) -> None:
    dst.mkdir(parents=True, exist_ok=True)
    for name, out, mode in JOBS:
        (w, h, bg), pieces, rects = read(src / name)
        if mode == "board":
            svg = build(pieces, (0, 0, w, h), bg=bg, rects=rects)
        else:
            svg = build(pieces, bbox(pieces + rects, pad=4), rects=rects)
        (dst / out).write_text(svg, encoding="utf-8")
        print(f"{name} -> {out} ({len(pieces)} pieces, {len(rects)} rects)")
    _, pieces, _ = read(src / "Elemente.dc.html")
    for p in pieces:
        slug = ELEMENT_NAMES.get(p["label"], p["label"].lower().replace(" ", "-"))
        (dst / f"{slug}.svg").write_text(build([p], bbox([p]), label=p["label"]), encoding="utf-8")
        print(f"Elemente.dc.html [{p['label']}] -> {slug}.svg")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(Path(sys.argv[1]), Path(sys.argv[2]))
