#!/bin/sh
# Final-quality course scenes and the floating pieces.
cd "$(dirname "$0")"
python3 -u bits.py
for scene in automation ugc studio business; do
  RENDER_SCALE=0.92 SAMPLE_SCALE=0.75 python3 -u $scene.py
done
echo SCENES_DONE
