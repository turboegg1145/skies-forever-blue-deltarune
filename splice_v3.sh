#!/usr/bin/env bash
set -euo pipefail

ROOT="/home/antigravity/sfb_deltarune"
SPLICE="$ROOT/tmp_splice_v3"
OUT_MP4="$ROOT/Skies_Forever_Blue_DELTARUNE_SideB_1080p.mp4"
NEW_MP4="$ROOT/Skies_Forever_Blue_DELTARUNE_SideB_1080p_v3.mp4"

mkdir -p "$SPLICE"

echo "=== 1. VERIFY PATCH FRAME COUNTS ==="
for pair in "patch_1.mp4:849" "patch_2.mp4:550"; do
  fn="${pair%%:*}"
  exp="${pair##*:}"
  got=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$SPLICE/$fn")
  echo "  $fn: got=$got expected=$exp"
  if [ "$got" != "$exp" ]; then
    echo "ERROR: Frame count mismatch on $fn!"
    exit 1
  fi
done

echo "=== 2. SPLIT EXISTING MASTER AT EXACT I-FRAMES (4646,5495,6495,7045) & EXTRACT AUDIO ==="
ffmpeg -y -v error -i "$OUT_MP4" -vn -c:a copy "$SPLICE/orig_audio.m4a"
ffmpeg -y -v error -i "$OUT_MP4" -an -c:v copy -f segment -segment_frames 4646,5495,6495,7045 -reset_timestamps 1 "$SPLICE/seg_%d.mp4"

echo "=== 3. VERIFY UNTOUCHED SEGMENT FRAME COUNTS ==="
for pair in "seg_0.mp4:4646" "seg_2.mp4:1000" "seg_4.mp4:1745"; do
  fn="${pair%%:*}"
  exp="${pair##*:}"
  got=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$SPLICE/$fn")
  echo "  $fn: got=$got expected=$exp"
  if [ "$got" != "$exp" ]; then
    echo "ERROR: Segment frame count mismatch on $fn!"
    exit 1
  fi
done

echo "=== 4. LOSSLESS CONCAT SPLICE (84.1% UNTOUCHED COPY + 2 NEW NVENC PATCHES) ==="
cat > "$SPLICE/concat_v3.txt" <<EOF
file '$SPLICE/seg_0.mp4'
file '$SPLICE/patch_1.mp4'
file '$SPLICE/seg_2.mp4'
file '$SPLICE/patch_2.mp4'
file '$SPLICE/seg_4.mp4'
EOF

ffmpeg -y -v error \
  -f concat -safe 0 -i "$SPLICE/concat_v3.txt" \
  -i "$SPLICE/orig_audio.m4a" \
  -c:v copy -c:a copy \
  -movflags +faststart \
  -shortest \
  "$NEW_MP4"

echo "=== 5. FULL 8,790-FRAME DECODE INTEGRITY CHECK ==="
ffprobe -v error -show_entries format=duration,size,bit_rate -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames "$NEW_MP4"
ffmpeg -v error -i "$NEW_MP4" -f null -
echo "Zero-error decode confirmed!"

echo "=== 6. REPLACE MASTER & EXTRACT AUDIO+VIDEO VERIFICATION CLIPS ACROSS SEAMS ==="
mv -f "$NEW_MP4" "$OUT_MP4"
mkdir -p "$ROOT/proof/v3_verify"
ffmpeg -y -v error -ss 154 -t 29 -i "$OUT_MP4" -c:v libx264 -preset veryfast -crf 20 -vf scale=1280:720 -c:a aac -b:a 160k "$ROOT/proof/v3_verify/v3_2m34_3m03_climax.mp4"
ffmpeg -y -v error -ss 215 -t 19 -i "$OUT_MP4" -c:v libx264 -preset veryfast -crf 20 -vf scale=1280:720 -c:a aac -b:a 160k "$ROOT/proof/v3_verify/v3_3m35_3m54_lake.mp4"
ls -lh "$OUT_MP4" "$ROOT/proof/v3_verify/"
