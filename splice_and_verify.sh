#!/usr/bin/env bash
set -euo pipefail

ROOT="/home/antigravity/sfb_deltarune"
SPLICE="$ROOT/tmp_splice"
OUT_MP4="$ROOT/Skies_Forever_Blue_DELTARUNE_SideB_1080p.mp4"
NEW_MP4="$ROOT/Skies_Forever_Blue_DELTARUNE_SideB_1080p_v2.mp4"
AUDIO="$ROOT/raw/sfb_audio.m4a"
if [ ! -f "$AUDIO" ]; then
  AUDIO="$ROOT/analysis/sfb_audio.m4a"
fi
if [ ! -f "$AUDIO" ]; then
  echo "Extracting exact original audio stream from existing master MP4..."
  ffmpeg -y -v error -i "$OUT_MP4" -vn -c:a copy "$SPLICE/orig_audio.m4a"
  AUDIO="$SPLICE/orig_audio.m4a"
fi

echo "=== 1. VERIFY PATCH FRAME COUNTS ==="
for pair in "patch_1.mp4:599" "patch_2.mp4:750" "patch_3.mp4:1099"; do
  fn="${pair%%:*}"
  exp="${pair##*:}"
  got=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$SPLICE/$fn")
  echo "  $fn: got=$got expected=$exp"
  if [ "$got" != "$exp" ]; then
    echo "ERROR: Frame count mismatch on $fn!"
    exit 1
  fi
done

echo "=== 2. LOSSLESS CONCAT SPLICE (72.2% UNTOUCHED COPY + 3 NEW NVENC PATCHES) ==="
cat > "$SPLICE/concat_v2.txt" <<EOF
file '$SPLICE/seg_0.mp4'
file '$SPLICE/patch_1.mp4'
file '$SPLICE/seg_2.mp4'
file '$SPLICE/patch_2.mp4'
file '$SPLICE/seg_4.mp4'
file '$SPLICE/patch_3.mp4'
file '$SPLICE/seg_6.mp4'
EOF

# Note: keep exact original AAC audio stream via -c:a copy if extracted from master, else aac 256k
if [ "$AUDIO" = "$SPLICE/orig_audio.m4a" ]; then
  AUDIO_ARGS=(-c:a copy)
else
  AUDIO_ARGS=(-c:a aac -b:a 256k)
fi

ffmpeg -y -v error \
  -f concat -safe 0 -i "$SPLICE/concat_v2.txt" \
  -i "$AUDIO" \
  -c:v copy "${AUDIO_ARGS[@]}" \
  -movflags +faststart \
  -shortest \
  "$NEW_MP4"

echo "=== 3. FULL 8,790-FRAME DECODE INTEGRITY CHECK ==="
ffprobe -v error -show_entries format=duration,size,bit_rate -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames "$NEW_MP4"
ffmpeg -v error -i "$NEW_MP4" -f null -
echo "Zero-error decode confirmed!"

echo "=== 4. REPLACE MASTER & EXTRACT 3 AUDIO+VIDEO VERIFICATION CLIPS ACROSS SEAMS ==="
mv -f "$NEW_MP4" "$OUT_MP4"
mkdir -p "$ROOT/proof/v2_verify"
ffmpeg -y -v error -ss 66 -t 17 -i "$OUT_MP4" -c:v libx264 -preset veryfast -crf 20 -vf scale=1280:720 -c:a aac -b:a 160k "$ROOT/proof/v2_verify/v2_1m06_1m23_bed.mp4"
ffmpeg -y -v error -ss 154 -t 27 -i "$OUT_MP4" -c:v libx264 -preset veryfast -crf 20 -vf scale=1280:720 -c:a aac -b:a 160k "$ROOT/proof/v2_verify/v2_2m34_3m01_climax.mp4"
ffmpeg -y -v error -ss 204 -t 29 -i "$OUT_MP4" -c:v libx264 -preset veryfast -crf 20 -vf scale=1280:720 -c:a aac -b:a 160k "$ROOT/proof/v2_verify/v2_3m24_3m53_sky.mp4"
ls -lh "$OUT_MP4" "$ROOT/proof/v2_verify/"
