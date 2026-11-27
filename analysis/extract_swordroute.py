import zipfile, os, glob, json
from PIL import Image, ImageDraw

zpath = '/home/antigravity/sfb_deltarune/raw/all_textures_ch1_5.zip'
out_dir = '/home/antigravity/sfb_deltarune/assets/extra'
prefix = 'DELTARUNE_All_Textures_Sprites_Ch1-5/'

wanted = [
    'chapter3/sprites/spr_board_kris_strike_down/',
    'chapter3/sprites/spr_board_kris_strike_left/',
    'chapter3/sprites/spr_board_kris_strike_right/',
    'chapter3/sprites/spr_board_kris_strike_up/',
    'chapter3/sprites/spr_board_kris_itemget.png',
    'chapter3/sprites/spr_board_kris_hurt/',
    'chapter3/sprites/spr_board_kris_dead.png',
    'chapter3/sprites/spr_board_susie_dead.png',
    'chapter3/sprites/spr_board_ralsei_dead.png',
    'chapter3/sprites/spr_board_npc_tenna/',
    'chapter3/sprites/spr_board_blue_bird/',
    'chapter3/sprites/spr_board_blue_bird_hurt/',
    'chapter3/sprites/spr_board_blue_bird_waddle/',
    'chapter3/sprites/spr_board_raft.png',
    'chapter3/sprites/spr_board_waterfall/',
    'chapter3/sprites/spr_board_cactus_cold/',
    'chapter3/sprites/spr_board_tree_dead/',
    'chapter3/sprites/spr_board_key/',
    'chapter3/sprites/spr_board_bigdoor_glow/',
    'chapter3/sprites/spr_board_heart.png',
    'chapter3/sprites/spr_krisu_holdcontroller.png',
    'chapter3/sprites/spr_krisu_holdcontroller_hurt.png',
    'chapter3/sprites/spr_krisu_holdcontroller_lookright.png',
    'chapter3/sprites/spr_ch3_controller.png',
    'chapter3/sprites/spr_ch3_controller_laydown.png',
    'chapter3/sprites/spr_gameshow_console.png',
    'chapter3/sprites/spr_gameshow_screen_controller.png',
    'chapter3/sprites/spr_dw_console_room_dark_glow.png',
    'chapter3/sprites/spr_npc_ramb_half_stone.png',
    'chapter3/sprites/spr_npc_ramb_body_full_stone.png',
    'chapter3/sprites/spr_shelter.png',
    'chapter3/sprites/spr_shelter_open.png',
    'chapter3/sprites/spr_shelter_open_door/',
    'chapter3/sprites/spr_board_b3manhole.png',
    'chapter3/sprites/spr_board_b2tree_left/',
    'chapter3/sprites/spr_board_b2tree_right/',
    'chapter3/sprites/spr_board_b2dungeontree.png',
]

extracted = 0
with zipfile.ZipFile(zpath) as z:
    for n in z.namelist():
        if n.endswith('/'): continue
        for w in wanted:
            ft = prefix + w
            if (ft.endswith('/') and n.startswith(ft)) or n == ft:
                rel = n[len(prefix):]
                dst = os.path.join(out_dir, rel)
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                with z.open(n) as src, open(dst, 'wb') as out:
                    out.write(src.read())
                extracted += 1
                break

print(f'Extracted {extracted} Sword Route files!')

# Update manifest
ROOT = '/home/antigravity/sfb_deltarune/assets'
EX = f'{ROOT}/extra'
mpath = '/home/antigravity/sfb_deltarune/app/src/assetManifest.json'
manifest = json.load(open(mpath))

def load_entry(path):
    if os.path.isdir(path):
        files = sorted(glob.glob(os.path.join(path, '*.png')))
        assert files, f'Empty: {path}'
        im = Image.open(files[0])
        return {'type': 'anim', 'frames': [os.path.relpath(f, ROOT) for f in files], 'w': im.width, 'h': im.height}
    else:
        assert os.path.isfile(path), f'Missing: {path}'
        im = Image.open(path)
        return {'type': 'single', 'src': os.path.relpath(path, ROOT), 'w': im.width, 'h': im.height}

new_specs = {
    'board_kris_strike_u': f'{EX}/chapter3/sprites/spr_board_kris_strike_up',
    'board_kris_strike_d': f'{EX}/chapter3/sprites/spr_board_kris_strike_down',
    'board_kris_strike_r': f'{EX}/chapter3/sprites/spr_board_kris_strike_right',
    'board_kris_strike_l': f'{EX}/chapter3/sprites/spr_board_kris_strike_left',
    'board_kris_itemget': f'{EX}/chapter3/sprites/spr_board_kris_itemget.png',
    'board_kris_dead': f'{EX}/chapter3/sprites/spr_board_kris_dead.png',
    'board_susie_dead': f'{EX}/chapter3/sprites/spr_board_susie_dead.png',
    'board_ralsei_dead': f'{EX}/chapter3/sprites/spr_board_ralsei_dead.png',
    'board_tenna': f'{EX}/chapter3/sprites/spr_board_npc_tenna',
    'board_blue_bird': f'{EX}/chapter3/sprites/spr_board_blue_bird',
    'board_blue_bird_hurt': f'{EX}/chapter3/sprites/spr_board_blue_bird_hurt',
    'board_raft': f'{EX}/chapter3/sprites/spr_board_raft.png',
    'board_waterfall': f'{EX}/chapter3/sprites/spr_board_waterfall',
    'board_cactus_cold': f'{EX}/chapter3/sprites/spr_board_cactus_cold',
    'board_tree_dead': f'{EX}/chapter3/sprites/spr_board_tree_dead',
    'board_key': f'{EX}/chapter3/sprites/spr_board_key',
    'board_bigdoor_glow': f'{EX}/chapter3/sprites/spr_board_bigdoor_glow',
    'board_heart': f'{EX}/chapter3/sprites/spr_board_heart.png',
    'kris_holdctrl': f'{EX}/chapter3/sprites/spr_krisu_holdcontroller.png',
    'kris_holdctrl_hurt': f'{EX}/chapter3/sprites/spr_krisu_holdcontroller_hurt.png',
    'kris_holdctrl_lookr': f'{EX}/chapter3/sprites/spr_krisu_holdcontroller_lookright.png',
    'ch3_controller': f'{EX}/chapter3/sprites/spr_ch3_controller.png',
    'ch3_controller_lay': f'{EX}/chapter3/sprites/spr_ch3_controller_laydown.png',
    'gameshow_console': f'{EX}/chapter3/sprites/spr_gameshow_console.png',
    'console_dark_glow': f'{EX}/chapter3/sprites/spr_dw_console_room_dark_glow.png',
    'ramb_half_stone': f'{EX}/chapter3/sprites/spr_npc_ramb_half_stone.png',
    'shelter': f'{EX}/chapter3/sprites/spr_shelter.png',
    'shelter_open': f'{EX}/chapter3/sprites/spr_shelter_open.png',
    'board_manhole': f'{EX}/chapter3/sprites/spr_board_b3manhole.png',
    'board_b2tree_l': f'{EX}/chapter3/sprites/spr_board_b2tree_left',
    'board_b2tree_r': f'{EX}/chapter3/sprites/spr_board_b2tree_right',
}
for k, p in new_specs.items():
    manifest[k] = load_entry(p)

with open(mpath, 'w') as f:
    json.dump(manifest, f, indent=2)
print(f'Updated manifest -> {len(manifest)} total sprites!')

# Visual contact sheet of new Sword Route sprites
items = []
for k, v in new_specs.items():
    entry = manifest[k]
    p = os.path.join(ROOT, entry['frames'][0] if entry['type']=='anim' else entry['src'])
    items.append((k, p))

cols, cw, ch = 7, 175, 130
rows = (len(items) + cols - 1) // cols
canvas = Image.new('RGB', (cols*cw, rows*ch), (18, 20, 30))
draw = ImageDraw.Draw(canvas)
for i, (lab, p) in enumerate(items):
    r, c = divmod(i, cols)
    x0, y0 = c*cw, r*ch
    draw.rectangle([x0+1, y0+1, x0+cw-2, y0+ch-2], outline=(50,55,75))
    im = Image.open(p).convert('RGBA')
    sc = min((cw-14)/max(1,im.width), (ch-26)/max(1,im.height))
    if sc >= 1: sc = int(sc)
    nw, nh = max(1, int(im.width*sc)), max(1, int(im.height*sc))
    im_r = im.resize((nw, nh), Image.NEAREST)
    canvas.paste(im_r, (x0+(cw-nw)//2, y0+20+(ch-22-nh)//2), im_r)
    draw.text((x0+4, y0+3), f'{lab[:18]} ({im.width}x{im.height})', fill=(220,225,245))
canvas.save('/home/antigravity/sfb_deltarune/analysis/preview_swordroute.png')
print('Saved preview_swordroute.png')
