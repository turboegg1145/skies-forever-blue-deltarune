import os
import subprocess
import sys
import time

def run(cmd, cwd=None, check=True, env=None):
    print(f"\n>>> {cmd}", flush=True)
    p = subprocess.Popen(
        cmd,
        shell=True,
        cwd=cwd,
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
    )
    assert p.stdout is not None
    for line in p.stdout:
        print(line, end="", flush=True)
    rc = p.wait()
    if check and rc != 0:
        raise RuntimeError(f"Command failed ({rc}): {cmd}")
    return rc

t0 = time.time()
print("=== STEP 1: Unpack bundle (if needed) ===", flush=True)
if not os.path.exists("/content/sfb_deltarune/app/colab_render.mjs"):
    run("mkdir -p /content/sfb_deltarune && tar -xzf /content/sfb_colab_bundle.tar.gz -C /content/sfb_deltarune")
else:
    print("Already unpacked!", flush=True)

print("=== STEP 2: Verify Playwright + Chromium + GPU libs ===", flush=True)
if not os.path.exists("/content/sfb_deltarune/app/node_modules/playwright-core"):
    run("npm install --no-audit --no-fund playwright-core", cwd="/content/sfb_deltarune/app")

run("npx playwright-core install chromium --with-deps", cwd="/content/sfb_deltarune/app")
run("apt-get update -qq && apt-get install -y -qq libegl1 libgles2 libvulkan1 ffmpeg || true", check=False)

print("=== STEP 3: Launch Full 1920x1080 30fps Multi-Worker Master Render ===", flush=True)
out_mp4 = "/content/Skies_Forever_Blue_DELTARUNE_SideB_1080p.mp4"
env = os.environ.copy()
env["SFB_ROOT"] = "/content/sfb_deltarune"
workers = str(max(4, min(8, os.cpu_count() or 4)))
print(f"Launching colab_render.mjs with {workers} workers on {os.cpu_count()} vCPUs...", flush=True)
run(
    f"node /content/sfb_deltarune/app/colab_render.mjs --full 1920 1080 {workers} {out_mp4}",
    cwd="/content/sfb_deltarune/app",
    env=env,
)

print("=== STEP 4: FFprobe Verification ===", flush=True)
run(f"ffprobe -v error -show_entries format=duration,size,bit_rate -show_entries stream=codec_name,width,height,r_frame_rate {out_mp4}")
print(f"=== ALL COLAB WORK DONE IN {time.time() - t0:.1f}s ===", flush=True)
