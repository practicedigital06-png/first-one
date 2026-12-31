#!/bin/sh
# Full-quality artworks, then the textures that are built from them.
cd "$(dirname "$0")"
RENDER_SCALE=0.9 SAMPLE_SCALE=0.6 python3 -u gallery.py serum
RENDER_SCALE=0.75 SAMPLE_SCALE=0.6 python3 -u gallery.py bloom dunes arches glass
python3 -u textures.py art
echo ART_DONE
