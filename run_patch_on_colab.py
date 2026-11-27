import os
import subprocess
import time
import traceback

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

os.makedirs("/content/patches", exist_ok=True)
try:
    t0 = time.time()
    cpus = os.cpu_count() or 2
    print(f"=== COLAB MACHINE: {cpus} vCPUs ===", flush=True)
    run("nvidia-smi --query-gpu=name,memory.total --format=csv,noheader || true", check=False)

    print("=== STEP 1: Unpack v3 patch bundle ===", flush=True)
    run("rm -rf /content/sfb_deltarune /content/patches && mkdir -p /content/sfb_deltarune /content/patches && tar -xzf /content/sfb_patch_bundle.tar.gz -C /content/sfb_deltarune")

    print("=== STEP 2: Install Playwright + Chromium + GPU libs ===", flush=True)
    run("npm install --no-audit --no-fund playwright-core", cwd="/content/sfb_deltarune/app")
    run("npx playwright-core install chromium --with-deps", cwd="/content/sfb_deltarune/app")
    run("apt-get update -qq && apt-get install -y -qq libegl1 libgles2 libvulkan1 ffmpeg || true", check=False)

    print("=== STEP 3: Surgical v3 Patch Render (ONLY 1,399 changed GOP-aligned frames!) ===", flush=True)
    env = os.environ.copy()
    env["SFB_ROOT"] = "/content/sfb_deltarune"
    workers = str(max(6, min(12, cpus)))
    ranges = "4646:5495,6495:7045"
    run(
        f"node /content/sfb_deltarune/app/colab_render.mjs --patch 1920 1080 {workers} {ranges} /content/patches",
        cwd="/content/sfb_deltarune/app",
        env=env,
    )

    print("=== STEP 4: Verify Patch Frame Counts ===", flush=True)
    run("ls -lh /content/patches")
    for i in [1, 2]:
        run(f"ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets,width,height,r_frame_rate /content/patches/patch_{i}.mp4")

    elapsed = time.time() - t0
    print(f"=== SURGICAL v3 PATCH RENDER COMPLETE IN {elapsed:.1f}s ===", flush=True)
    with open("/content/patches/DONE", "w") as f:
        f.write(f"OK {elapsed:.1f}s\n")
except Exception as e:
    traceback.print_exc()
    with open("/content/patches/FAILED", "w") as f:
        f.write(str(e) + "\n")
    raise
