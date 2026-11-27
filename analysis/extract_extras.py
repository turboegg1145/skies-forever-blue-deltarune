import os, zipfile
from PIL import Image, ImageDraw

zpath = '/home/antigravity/sfb_deltarune/raw/all_textures_ch1_5.zip'
out_dir = '/home/antigravity/sfb_deltarune/assets/extra'
os.makedirs(out_dir, exist_ok=True)

# Exact sprite folders/files we want to extract cleanly from Ch1-5 archive
targets = [
    # Hometown houses & exteriors
    'chapter1/sprites/bg_building_krishouse.png',
    'chapter5/sprites/bg_building_krishouse.png',
    'chapter4/sprites/bg_noellehouse_exterior_full.png',
    'chapter1/sprites/bg_towntiles.png',
    'chapter1/sprites/bg_beach.png',
    'chapter1/sprites/bg_beach_edge.png',
    # Kris LW & DW sprites
    'chapter2/sprites/spr_krisd/',
    'chapter2/sprites/spr_krisu/',
    'chapter2/sprites/spr_krisl/',
    'chapter2/sprites/spr_krisr/',
    'chapter2/sprites/spr_krisd_dark/',
    'chapter2/sprites/spr_krisu_dark/',
    'chapter2/sprites/spr_krisl_dark/',
    'chapter2/sprites/spr_krisr_dark/',
    'chapter2/sprites/spr_krisb_idle/',
    'chapter2/sprites/spr_krisb_attack/',
    'chapter2/sprites/spr_krisb_act/',
    'chapter2/sprites/spr_krisb_defend/',
    'chapter2/sprites/spr_krisb_hurt.png',
    # Ch3 Sword Route extras (HERO_SWORD, HERO_AXE, HERO_SCARF, Tenna, Shelter, Blue Bird, Board tiles)
    'chapter3/sprites/spr_board_kris_dead.png',
    'chapter3/sprites/spr_board_b2_bridgeoverlay.png',
    'chapter3/sprites/spr_board_b2_atlantis.png',
    'chapter3/sprites/spr_board_b2tree_left/',
    'chapter3/sprites/spr_board_b2tree_right/',
    'chapter3/sprites/spr_board_b2dungeontree.png',
    'chapter3/sprites/spr_bg_knight_gradient.png',
    'chapter3/sprites/spr_knight_crescentslash/',
    # Ch4 Church stained glass, piano, prophecy, cracks, Angel doll
    'chapter4/sprites/spr_dw_church_window_big.png',
    'chapter4/sprites/spr_dw_church_window_huge.png',
    'chapter4/sprites/spr_dw_church_window_glow.png',
    'chapter4/sprites/spr_dw_church_window_broken.png',
    'chapter4/sprites/spr_dw_church_window_shards.png',
    'chapter4/sprites/spr_dw_church_stained_glass_tile.png',
    'chapter4/sprites/spr_dw_church_piano.png',
    'chapter4/sprites/spr_dw_church_piano_w_kris/',
    'chapter4/sprites/spr_kris_piano_loop_1/',
    'chapter4/sprites/spr_gerson_musical_note.png',
    'chapter4/sprites/spr_gerson_musical_note2.png',
    'chapter4/sprites/spr_musical_notes/',
    'chapter4/sprites/spr_dw_church_prophecy_heroes1.png',
    'chapter4/sprites/spr_dw_church_prophecy_heroes2.png',
    'chapter4/sprites/spr_dw_church_prophecy_heroes3.png',
    'chapter4/sprites/spr_dw_church_prophecy_heroes4.png',
    'chapter4/sprites/spr_dw_church_prophecy_end1.png',
    'chapter4/sprites/spr_dw_church_prophecy_love_icon.png',
    'chapter4/sprites/spr_titan_crack/',
    'chapter4/sprites/spr_window_knight_big_oscillate/',
    # Ch5 Insert Chapter 7 Side B & Festival & Beach extras
    'chapter5/sprites/spr_chapter_insert_prompt_letters.png',
    'chapter5/sprites/spr_festival_ferris_base.png',
    'chapter5/sprites/spr_festival_ferris_car.png',
    'chapter5/sprites/spr_festival_ferris_middle.png',
    'chapter5/sprites/spr_festival_ferris_spokes.png',
    'chapter5/sprites/spr_festival_flowers_hydrangea/',
    'chapter5/sprites/spr_festival_flowers_daisies/',
    'chapter5/sprites/spr_festival_flowers_tulips/',
    # Save point & Heart & UI
    'chapter2/sprites/spr_savepoint/',
    'chapter4/sprites/spr_dw_church_prophecy_snowflakes.png',
]

# Also grab any Roaring Knight idle/float sprites and Board bird/shelter/susie/ralsei sprites
prefix = 'DELTARUNE_All_Textures_Sprites_Ch1-5/'
extracted = 0
with zipfile.ZipFile(zpath) as z:
    all_names = z.namelist()
    # Dynamic discovery for knight idle, board_bird, board_shelter, board_susie, board_ralsei, cybercity bg, CRT/tv
    dyn_prefixes = set()
    for n in all_names:
        low = n.lower()
        if '/chapter3/sprites/' in low:
            for k in ['spr_roaringknight', 'spr_roaring_knight', 'spr_knight_idle', 'spr_knight_float', 'spr_knight_roar', 'spr_knight_sword', 'spr_board_susie', 'spr_board_ralsei', 'spr_board_bird', 'spr_board_shelter', 'spr_board_hero', 'spr_board_b3', 'spr_board_city']:
                if k in low:
                    parts = n.split('/')
                    if len(parts) >= 4:
                        dyn_prefixes.add('/'.join(parts[1:4]) + ('/' if len(parts) > 4 else ''))
        if '/chapter2/sprites/' in low:
            for k in ['bg_cyber', 'spr_dw_city', 'bg_dw_city', 'spr_berdly_ice', 'spr_cyber']:
                if k in low and ('bg_' in low or 'city_road' in low or 'sky' in low or 'moon' in low or 'ferris' in low):
                    parts = n.split('/')
                    if len(parts) >= 4:
                        dyn_prefixes.add('/'.join(parts[1:4]) + ('/' if len(parts) > 4 else ''))
        if '/chapter5/sprites/' in low:
            for k in ['spr_lw20w', 'spr_ch5_lw20w', 'crt', 'sideb', 'side_b', 'chapter_insert', 'spr_beach_']:
                if k in low:
                    parts = n.split('/')
                    if len(parts) >= 4:
                        dyn_prefixes.add('/'.join(parts[1:4]) + ('/' if len(parts) > 4 else ''))
        if '/chapter0_launcher/sprites/' in low:
            parts = n.split('/')
            if len(parts) >= 4:
                dyn_prefixes.add('/'.join(parts[1:4]) + ('/' if len(parts) > 4 else ''))

    print("Dynamic discoveries:", sorted(dyn_prefixes)[:60])
    full_targets = [prefix + t for t in targets] + [prefix + t for t in dyn_prefixes]
    for n in all_names:
        if n.endswith('/'): continue
        for ft in full_targets:
            if (ft.endswith('/') and n.startswith(ft)) or n == ft:
                rel = n[len(prefix):]
                dst = os.path.join(out_dir, rel)
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                with z.open(n) as src, open(dst, 'wb') as out:
                    out.write(src.read())
                extracted += 1
                break
print(f"Extracted {extracted} files to {out_dir}")
