import subprocess, json
import numpy as np

fps = 30
cmd = [
    'ffmpeg', '-v', 'error',
    '-i', '/home/antigravity/sfb_deltarune/raw/skies_forever_blue.mp4',
    '-vf', 'scale=160:90',
    '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'
]
raw = subprocess.check_output(cmd)
frames = np.frombuffer(raw, dtype=np.uint8).reshape(-1, 90, 160, 3).astype(np.float32)
n = len(frames)

# Compute center box (1:1 area: x in 35..125) mean brightness, border brightness, and frame diff
center = frames[:, :, 35:125, :]
border = np.concatenate([frames[:, :, :28, :], frames[:, :, 132:, :]], axis=2)

c_luma = center.mean(axis=(1,2,3))
b_luma = border.mean(axis=(1,2,3))
c_diff = np.mean(np.abs(center[1:] - center[:-1]), axis=(1,2,3))
f_diff = np.mean(np.abs(frames[1:] - frames[:-1]), axis=(1,2,3))

# Print every white peak, black span, and high-diff peak
events = []
# Find white flashes (c_luma > 245)
in_white = False
w_start = 0
for i in range(n):
    if c_luma[i] > 245 and not in_white:
        in_white = True; w_start = i
    elif c_luma[i] <= 245 and in_white:
        in_white = False
        events.append((w_start/fps, i/fps, f"WHITE_FLASH ({w_start}-{i}) peak_luma={c_luma[w_start:i].max():.0f}"))

# Find black spans (c_luma < 3)
in_black = False
b_start = 0
for i in range(n):
    if c_luma[i] < 3.0 and not in_black:
        in_black = True; b_start = i
    elif c_luma[i] >= 3.0 and in_black:
        in_black = False
        if i - b_start >= 3:
            events.append((b_start/fps, i/fps, f"BLACK ({b_start}-{i})"))
if in_black:
    events.append((b_start/fps, n/fps, f"BLACK ({b_start}-{n})"))

# Find sudden changes in center (c_diff > 15)
for i in range(1, n):
    if c_diff[i-1] > 18:
        events.append((i/fps, i/fps, f"CUT_C diff={c_diff[i-1]:.1f} wide={b_luma[i]>10}"))

events.sort(key=lambda x: x[0])
print("=== EXACT TIMELINE EVENTS ===")
last_t = -10
for s, e, desc in events:
    if desc.startswith("CUT_C") and s - last_t < 0.8:
        continue
    print(f"{int(s//60):02d}:{s%60:05.2f} -> {int(e//60):02d}:{e%60:05.2f} ({s:6.2f}s)  {desc}")
    if desc.startswith("CUT_C"):
        last_t = s

# Also inspect color palette & border mode per second around every key transition
print("\n=== SECOND-BY-SECOND ASPECT & LUMA SUMMARY (transitions only) ===")
prev_state = None
for sec in range(0, 293):
    f = min(sec*30 + 15, n-1)
    wide = b_luma[f] > 10
    blk = c_luma[f] < 4
    wht = c_luma[f] > 240
    r, g, b = center[f].mean(axis=(0,1))
    state = (wide, blk, wht)
    if state != prev_state or sec in [0,5,31,32,55,56,67,68,80,81,92,93,102,103,128,129,144,149,154,155,157,173,179,181,182,191,192,204,205,216,217,221,229,241,254,256,283]:
        print(f"{sec//60:02d}:{sec%60:02d} ({sec:3d}s) wide={str(wide):5s} blk={str(blk):5s} wht={str(wht):5s} RGB=({r:5.1f},{g:5.1f},{b:5.1f})")
    prev_state = state
