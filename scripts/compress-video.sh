#!/usr/bin/env bash
# Makes the web versions of the hero video: H.264 MP4, VP9 WebM and a poster from the last frame.
# Usage: scripts/compress-video.sh path/to/autovit-faruri-video.mp4   (works from any folder)
set -euo pipefail

if [ $# -ne 1 ] || [ ! -f "$1" ]; then
  echo "Usage: $0 path/to/source-video.mp4" >&2
  exit 1
fi
IN="$1"
OUT="$(cd "$(dirname "$0")/.." && pwd)/public/video"
mkdir -p "$OUT"

# The hero expects a vertical 9:16 clip; refuse anything else instead of stretching it.
IFS=x read -r W H < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$IN")
if [ $((W * 16)) -ne $((H * 9)) ]; then
  echo "Expected a 9:16 video, got ${W}x${H}" >&2
  exit 1
fi
SCALE="scale=720:-2"

# H.264, no audio, fast start for streaming
ffmpeg -y -loglevel error -i "$IN" -an -vf "$SCALE" -c:v libx264 -preset veryfast -crf 24 \
  -pix_fmt yuv420p -movflags +faststart "$OUT/headlights.mp4"

# VP9 WebM, no audio
ffmpeg -y -loglevel error -i "$IN" -an -vf "$SCALE" -c:v libvpx-vp9 -crf 34 -b:v 0 -row-mt 1 \
  "$OUT/headlights.webm"

# Poster = last frame (headlights on)
ffmpeg -y -loglevel error -sseof -0.1 -i "$IN" -frames:v 1 -vf "$SCALE" -c:v libwebp -quality 82 \
  "$OUT/headlights-poster.webp"

ls -lh "$OUT"
