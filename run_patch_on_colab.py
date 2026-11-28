import json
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

def ensure_nvidia_egl_vulkan_icds():
    """Ensure GLVND EGL & Vulkan ICD manifests point directly to Colab's NVIDIA driver libs."""
    egl_candidates = [
        "/usr/lib/x86_64-linux-gnu/libEGL_nvidia.so.0",
        "/usr/lib64/libEGL_nvidia.so.0",
    ]
    egl_lib = next((p for p in egl_candidates if os.path.exists(p)), None)
    if egl_lib:
        os.makedirs("/usr/share/glvnd/egl_vendor.d", exist_ok=True)
        egl_json = "/usr/share/glvnd/egl_vendor.d/10_nvidia.json"
        if not os.path.exists(egl_json):
            with open(egl_json, "w") as f:
                json.dump({"file_format_version": "1.0.0", "ICD": {"library_path": egl_lib}}, f)
            print(f"[GPU SETUP] Created {egl_json} -> {egl_lib}", flush=True)
        else:
            print(f"[GPU SETUP] Found existing {egl_json}", flush=True)
    else:
        print("[GPU SETUP] libEGL_nvidia.so.0 not found via standard path; checking ldconfig...", flush=True)
        run("ldconfig -p | grep -iE 'EGL_nvidia|GLX_nvidia|vulkan' || true", check=False)

    vk_candidates = [
        "/usr/lib/x86_64-linux-gnu/libGLX_nvidia.so.0",
        "/usr/lib64/libGLX_nvidia.so.0",
    ]
    vk_lib = next((p for p in vk_candidates if os.path.exists(p)), None)
    if vk_lib:
        os.makedirs("/usr/share/vulkan/icd.d", exist_ok=True)
        vk_json = "/usr/share/vulkan/icd.d/nvidia_icd.json"
        if not os.path.exists(vk_json):
            with open(vk_json, "w") as f:
                json.dump({
                    "file_format_version": "1.0.0",
                    "ICD": {"library_path": vk_lib, "api_version": "1.3.260"},
                }, f)
            print(f"[GPU SETUP] Created {vk_json} -> {vk_lib}", flush=True)
        else:
            print(f"[GPU SETUP] Found existing {vk_json}", flush=True)

os.makedirs("/content/patches", exist_ok=True)
try:
    t0 = time.time()
    cpus = os.cpu_count() or 2
    print(f"=== COLAB MACHINE: {cpus} vCPUs ===", flush=True)
    run("nvidia-smi --query-gpu=name,memory.total,driver_version --format=csv,noheader || true", check=False)

    print("=== STEP 1: Unpack v4 reflection-fix patch bundle ===", flush=True)
    run("rm -rf /content/sfb_deltarune /content/patches && mkdir -p /content/sfb_deltarune /content/patches && tar -xzf /content/sfb_patch_bundle.tar.gz -C /content/sfb_deltarune")

    print("=== STEP 2: Install Playwright + Full Chromium + NVIDIA EGL/Vulkan/Xvfb ===", flush=True)
    run("apt-get update -qq && apt-get install -y -qq libegl1 libgles2 libvulkan1 xvfb ffmpeg || true", check=False)
    ensure_nvidia_egl_vulkan_icds()
    run("npm install --no-audit --no-fund playwright-core", cwd="/content/sfb_deltarune/app")
    run("npx playwright-core install chromium --with-deps", cwd="/content/sfb_deltarune/app")

    print("=== STEP 3: Surgical v4 Patch Render (1,382 frames across 3 reflection spans with GPU acceleration!) ===", flush=True)
    env = os.environ.copy()
    env["SFB_ROOT"] = "/content/sfb_deltarune"
    workers = str(max(4, min(8, cpus)))
    ranges = "2349:2948,6495:6679,7094:7693"
    run(
        f"xvfb-run -a -s '-screen 0 1920x1080x24' node /content/sfb_deltarune/app/colab_render.mjs --patch 1920 1080 {workers} {ranges} /content/patches",
        cwd="/content/sfb_deltarune/app",
        env=env,
    )

    print("=== STEP 4: Verify Patch Frame Counts ===", flush=True)
    run("ls -lh /content/patches")
    for i in [1, 2, 3]:
        run(f"ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets,width,height,r_frame_rate,profile,time_base /content/patches/patch_{i}.mp4")

    elapsed = time.time() - t0
    print(f"=== SURGICAL v4 PATCH RENDER COMPLETE IN {elapsed:.1f}s ===", flush=True)
    with open("/content/patches/DONE", "w") as f:
        f.write(f"OK {elapsed:.1f}s\n")
except Exception as e:
    traceback.print_exc()
    with open("/content/patches/FAILED", "w") as f:
        f.write(str(e) + "\n")
    raise
