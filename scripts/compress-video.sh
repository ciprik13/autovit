#!/usr/bin/env bash
# Usage: scripts/compress-video.sh path/to/autovit-faruri-video.mp4
set -euo pipefail
IN="$1"
OUT=public/video
mkdir -p "$OUT"

# H.264, no audio, 720x1280, fast start for streaming
ffmpeg -y -i "$IN" -an -vf "scale=720:1280" -c:v libx264 -preset veryfast -crf 24 \
  -pix_fmt yuv420p -movflags +faststart "$OUT/headlights.mp4"

# VP9 WebM, no audio
ffmpeg -y -i "$IN" -an -vf "scale=720:1280" -c:v libvpx-vp9 -crf 34 -b:v 0 -row-mt 1 \
  "$OUT/headlights.webm"

# Poster = last frame (headlights on)
ffmpeg -y -sseof -0.1 -i "$IN" -frames:v 1 -vf "scale=720:1280" -c:v libwebp -quality 82 \
  "$OUT/headlights-poster.webp"

ls -lh "$OUT"
