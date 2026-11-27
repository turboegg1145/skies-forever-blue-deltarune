import subprocess, json, wave, struct
import numpy as np
from scipy.signal import find_peaks, butter, filtfilt

# 1. Audio analysis
wav_path = '/home/antigravity/sfb_deltarune/analysis/sfb_audio.wav'
with wave.open(wav_path, 'rb') as wf:
    sr = wf.getframerate()
    n_ch = wf.getnchannels()
    n_frames = wf.getnframes()
    raw = wf.readframes(n_frames)

audio = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
if n_ch == 2:
    audio = audio.reshape(-1, 2).mean(axis=1)

dur = len(audio) / sr
print(f"Audio duration: {dur:.3f}s, sr={sr}")

# Compute 30fps aligned RMS energy + low/mid/high band energy
fps = 30
hop = int(sr / fps)
n_video_frames = int(dur * fps)

# Bandpass filters
def band_energy(sig, lo, hi, sr):
    b, a = butter(3, [lo/(sr/2), hi/(sr/2)], btype='band')
    f = filtfilt(b, a, sig)
    return f

low = band_energy(audio, 40, 220, sr)
mid = band_energy(audio, 220, 2500, sr)
high = band_energy(audio, 2500, 12000, sr)

rms_arr = []
low_arr = []
mid_arr = []
high_arr = []
for i in range(n_video_frames):
    s = i * hop
    e = min(len(audio), s + hop)
    seg = audio[s:e]
    rms_arr.append(float(np.sqrt(np.mean(seg**2) + 1e-12)))
    low_arr.append(float(np.sqrt(np.mean(low[s:e]**2) + 1e-12)))
    mid_arr.append(float(np.sqrt(np.mean(mid[s:e]**2) + 1e-12)))
    high_arr.append(float(np.sqrt(np.mean(high[s:e]**2) + 1e-12)))

rms_arr = np.array(rms_arr)
# Onset strength (positive diff of log rms)
onset = np.maximum(0, np.diff(np.log1p(rms_arr * 50), prepend=0))

# Estimate tempo in main pop section (56s to 118s) and climax section (157s to 228s)
for label, t0, t1 in [('Verse1_Pop', 56, 118), ('Climax_Full', 157, 228)]:
    seg_onset = onset[t0*fps:t1*fps]
    seg_onset = seg_onset - seg_onset.mean()
    ac = np.correlate(seg_onset, seg_onset, mode='full')[len(seg_onset)-1:]
    # search BPM 70..180 -> lag in frames = 60*fps/bpm -> 10..26 frames
    lags = np.arange(int(60*fps/180), int(60*fps/70))
    best_lag = lags[np.argmax(ac[lags])]
    bpm_est = 60.0 * fps / best_lag
    print(f"Estimated BPM ({label}): {bpm_est:.2f} (lag={best_lag} frames)")

# Save per-frame audio features for our renderer!
audio_features = {
    'fps': fps,
    'duration': dur,
    'n_frames': n_video_frames,
    'rms': [round(x, 4) for x in rms_arr.tolist()],
    'low': [round(x, 4) for x in low_arr],
    'mid': [round(x, 4) for x in mid_arr],
    'high': [round(x, 4) for x in high_arr],
    'onset': [round(x, 4) for x in onset.tolist()],
}
with open('/home/antigravity/sfb_deltarune/analysis/audio_features.json', 'w') as f:
    json.dump(audio_features, f)

# Print 5-second energy profile
print("\n--- Energy Profile (per 5s) ---")
for t in range(0, int(dur), 5):
    e = np.mean(rms_arr[t*fps:(t+5)*fps])
    lo_e = np.mean(low_arr[t*fps:(t+5)*fps])
    bar = '#' * int(e * 80)
    print(f"{t//60:02d}:{t%60:02d} ({t:3d}s) rms={e:.3f} bass={lo_e:.3f} | {bar}")

# 2. Exact video frame analysis (downscaled 160x90 RGB stream via ffmpeg)
cmd = [
    'ffmpeg', '-v', 'error',
    '-i', '/home/antigravity/sfb_deltarune/raw/skies_forever_blue.mp4',
    '-vf', 'scale=160:90',
    '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'
]
raw_vid = subprocess.check_output(cmd)
frames = np.frombuffer(raw_vid, dtype=np.uint8).reshape(-1, 90, 160, 3)
print(f"\nVideo frames read: {len(frames)}")

# Detect cuts, pure white flashes, pure black segments, and 1:1 pillarbox vs 16:9 widescreen!
diffs = np.mean(np.abs(frames[1:].astype(np.float32) - frames[:-1].astype(np.float32)), axis=(1,2,3))
means = np.mean(frames, axis=(1,2,3))
# Left/right pillarbox columns (x < 30 and x > 130 in 160x90)
border_means = 0.5 * (np.mean(frames[:, :, :28, :], axis=(1,2,3)) + np.mean(frames[:, :, 132:, :], axis=(1,2,3)))

cuts = []
prev_aspect = None
for i in range(len(frames)):
    t = i / fps
    is_black = means[i] < 4.0
    is_white = means[i] > 240.0 or (np.mean(frames[i, :, 35:125, :]) > 245.0)
    is_wide = border_means[i] > 12.0
    if i > 0 and diffs[i-1] > 18.0:
        cuts.append((i, t, float(diffs[i-1]), float(means[i]), is_wide, is_black, is_white))

print("\n--- Major Visual Transitions / Cuts ---")
last_t = -99
for idx, t, d, m, wide, blk, wht in cuts:
    if t - last_t < 0.35 and d < 40:
        continue
    tag = []
    if wide: tag.append("16:9")
    else: tag.append("1:1/BLK")
    if blk: tag.append("BLACK")
    if wht: tag.append("WHITE")
    print(f"f={idx:4d}  {int(t//60):02d}:{t%60:05.2f} ({t:6.2f}s)  diff={d:5.1f}  luma={m:5.1f}  {' '.join(tag)}")
    last_t = t

# Save full transition table
with open('/home/antigravity/sfb_deltarune/analysis/mv_cuts.json', 'w') as f:
    json.dump([{'frame': c[0], 'time': round(c[1], 3), 'diff': round(c[2], 2), 'luma': round(c[3], 1), 'wide': bool(c[4]), 'black': bool(c[5]), 'white': bool(c[6])} for c in cuts], f, indent=2)
