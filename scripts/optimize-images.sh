#!/usr/bin/env bash
# Make web-sized copies of photos for the site.
# Usage: scripts/optimize-images.sh <source-dir> <dest-dir>
#   For every .jpg/.jpeg/.png in <source-dir>, writes <name>-800.jpg and
#   <name>-1600.jpg into <dest-dir>: rotated per EXIF, metadata stripped
#   (this also removes GPS location), longest side capped at 800/1600 px.
# Requires ImageMagick 7 (`magick`).
set -euo pipefail
src=${1:?source dir}; dest=${2:?dest dir}
mkdir -p "$dest"
shopt -s nullglob nocaseglob
for f in "$src"/*.jpg "$src"/*.jpeg "$src"/*.png; do
  name=$(basename "${f%.*}")
  for size in 800 1600; do
    magick "$f" -auto-orient -resize "${size}x${size}>" -strip \
      -sampling-factor 4:2:0 -interlace Plane -quality 78 "$dest/$name-$size.jpg"
  done
  echo "$name: $(magick identify -format '%wx%h' "$dest/$name-1600.jpg")"
done
