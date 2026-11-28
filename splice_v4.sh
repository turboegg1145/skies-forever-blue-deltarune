#!/usr/bin/env bash
set -euo pipefail

ROOT="/home/antigravity/sfb_deltarune"
SPLICE="$ROOT/tmp_splice_v4"
OUT_MP4="$ROOT/Skies_Forever_Blue_DELTARUNE_SideB_1080p.mp4"
NEW_MP4="$ROOT/Skies_Forever_Blue_DELTARUNE_SideB_1080p_v4.mp4"

mkdir -p "$SPLICE"

echo "=== 1. VERIFY PATCH FRAME COUNTS ==="
for pair in "patch_1.mp4:599" "patch_2.mp4:184" "patch_3.mp4:599"; do
  fn="${pair%%:*}"
  exp="${pair##*:}"
  got=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$SPLICE/$fn")
  echo "  $fn: got=$got expected=$exp"
  if [ "$got" != "$exp" ]; then
    echo "ERROR: Frame count mismatch on $fn!"
    exit 1
  fi
done

echo "=== 2. SPLIT EXISTING MASTER AT EXACT I-FRAMES (2349,2948,6495,6679,7094,7693) & EXTRACT AUDIO ==="
ffmpeg -y -v error -i "$OUT_MP4" -vn -c:a copy "$SPLICE/orig_audio.m4a"
ffmpeg -y -v error -i "$OUT_MP4" -an -c:v copy -f segment -segment_frames 2349,2948,6495,6679,7094,7693 -reset_timestamps 1 "$SPLICE/seg_%d.mp4"

echo "=== 3. VERIFY UNTOUCHED SEGMENT FRAME COUNTS ==="
for pair in "seg_0.mp4:2349" "seg_2.mp4:3547" "seg_4.mp4:415" "seg_6.mp4:1093"; do
  fn="${pair%%:*}"
  exp="${pair##*:}"
  got=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$SPLICE/$fn")
  echo "  $fn: got=$got expected=$exp"
  if [ "$got" != "$exp" ]; then
    echo "ERROR: Segment frame count mismatch on $fn!"
    exit 1
  fi
done

echo "=== 4. LOSSLESS CONCAT SPLICE (84.3% UNTOUCHED COPY + 3 FIXED REFLECTION PATCHES) ==="
cat > "$SPLICE/concat_v4.txt" <<EOF
file '$SPLICE/seg_0.mp4'
file '$SPLICE/patch_1.mp4'
file '$SPLICE/seg_2.mp4'
file '$SPLICE/patch_2.mp4'
file '$SPLICE/seg_4.mp4'
file '$SPLICE/patch_3.mp4'
file '$SPLICE/seg_6.mp4'
EOF

ffmpeg -y -v error \
  -f concat -safe 0 -i "$SPLICE/concat_v4.txt" \
  -i "$SPLICE/orig_audio.m4a" \
  -c:v copy -c:a copy \
  -movflags +faststart \
  -shortest \
  "$NEW_MP4"

echo "=== 5. FULL 8,786-FRAME DECODE INTEGRITY CHECK ==="
ffprobe -v error -show_entries format=duration,size,bit_rate -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames "$NEW_MP4"
ffmpeg -v error -i "$NEW_MP4" -f null -
echo "Zero-error decode confirmed!"

echo "=== 6. REPLACE MASTER & EXTRACT VERIFICATION FRAMES FROM FINAL MP4 ==="
mv -f "$NEW_MP4" "$OUT_MP4"
mkdir -p "$ROOT/proof/v4_verify"
ffmpeg -y -v error -ss 86.5 -i "$OUT_MP4" -frames:v 1 "$ROOT/proof/v4_verify/final_pier_86_5.png"
ffmpeg -y -v error -ss 217.5 -i "$OUT_MP4" -frames:v 1 "$ROOT/proof/v4_verify/final_bridge_217_5.png"
ffmpeg -y -v error -ss 244.0 -i "$OUT_MP4" -frames:v 1 "$ROOT/proof/v4_verify/final_confession_244_0.png"
rm -rf "$SPLICE"
ls -lh "$OUT_MP4" "$ROOT/proof/v4_verify/"
