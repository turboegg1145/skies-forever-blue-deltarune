import os, glob, json
from PIL import Image

ROOT = '/home/antigravity/sfb_deltarune/assets'
SG = f'{ROOT}/snowgrave/DELTARUNE_Snowgrave_WeirdRoute_Assets'
EX = f'{ROOT}/extra'

def first_or_list(path):
    if os.path.isdir(path):
        files = sorted(glob.glob(os.path.join(path, '*.png')))
        assert files, f'Empty dir: {path}'
        im = Image.open(files[0])
        return {'type': 'anim', 'frames': [os.path.relpath(f, ROOT) for f in files], 'w': im.width, 'h': im.height}
    else:
        assert os.path.isfile(path), f'Missing file: {path}'
        im = Image.open(path)
        return {'type': 'single', 'src': os.path.relpath(path, ROOT), 'w': im.width, 'h': im.height}

specs = {
    # Ch2 Snowgrave
    'berdly_ice': f'{SG}/01_Chapter2_Snowgrave/sprites/berdly_ice_and_battle/spr_berdly_ice.png',
    'noelle_float_sb': f'{SG}/01_Chapter2_Snowgrave/sprites/noelle_sideb_and_battle/spr_noelleb_float_sideb',
    'noelle_idle_sb': f'{SG}/01_Chapter2_Snowgrave/sprites/noelle_sideb_and_battle/spr_noelleb_idle_sideb',
    'noelle_spell_sp': f'{SG}/01_Chapter2_Snowgrave/sprites/noelle_sideb_and_battle/spr_noelleb_spell_special',
    'noelle_pray': f'{SG}/01_Chapter2_Snowgrave/sprites/noelle_sideb_and_battle/spr_noelleb_pray',
    'noelle_walk_d_lw': f'{SG}/01_Chapter2_Snowgrave/sprites/noelle_sideb_and_battle/spr_noelle_walk_down_lw',
    'noelle_walk_u_lw': f'{SG}/01_Chapter2_Snowgrave/sprites/noelle_sideb_and_battle/spr_noelle_walk_up_lw',
    'noelle_walk_l_lw': f'{SG}/01_Chapter2_Snowgrave/sprites/noelle_sideb_and_battle/spr_noelle_walk_left_lw',
    'noelle_walk_r_lw': f'{SG}/01_Chapter2_Snowgrave/sprites/noelle_sideb_and_battle/spr_noelle_walk_right_lw',
    'noelle_walk_d_dw': f'{SG}/01_Chapter2_Snowgrave/sprites/noelle_sideb_and_battle/spr_noelle_walk_down_dw',
    'noelle_walk_r_dw': f'{SG}/01_Chapter2_Snowgrave/sprites/noelle_sideb_and_battle/spr_noelle_walk_right_dw',
    'noelle_walk_r_sad_dw': f'{SG}/01_Chapter2_Snowgrave/sprites/noelle_sideb_and_battle/spr_noelle_walk_right_sad_dw',
    'noelle_walk_r_blush_dw': f'{SG}/01_Chapter2_Snowgrave/sprites/noelle_sideb_and_battle/spr_noelle_walk_right_blush_dw',
    'noelle_walk_r_smile_dw': f'{SG}/01_Chapter2_Snowgrave/sprites/noelle_sideb_and_battle/spr_noelle_walk_right_smile_dw',
    'noelle_walk_l_dw': f'{SG}/01_Chapter2_Snowgrave/sprites/noelle_sideb_and_battle/spr_noelle_walk_left_dw',
    'noelle_walk_l_sad_dw': f'{SG}/01_Chapter2_Snowgrave/sprites/noelle_sideb_and_battle/spr_noelle_walk_left_sad_dw',
    'noelle_shocked_dw': f'{SG}/01_Chapter2_Snowgrave/sprites/noelle_sideb_and_battle/spr_noelle_shocked_dw.png',
    'noelle_shocked_lw': f'{SG}/01_Chapter2_Snowgrave/sprites/noelle_sideb_and_battle/spr_noelle_shocked_lw.png',
    'noelle_face_ch2': f'{SG}/01_Chapter2_Snowgrave/sprites/noelle_sideb_and_battle/spr_face_n_matome',
    'icespell_hex': f'{SG}/01_Chapter2_Snowgrave/sprites/spells_vfx_and_ui/spr_icespell_hexagon.png',
    'icespell_flake': f'{SG}/01_Chapter2_Snowgrave/sprites/spells_vfx_and_ui/spr_icespell_snowflake.png',
    'icespell_mist': f'{SG}/01_Chapter2_Snowgrave/sprites/spells_vfx_and_ui/spr_icespell_mist.png',
    'ring_p2': f'{SG}/01_Chapter2_Snowgrave/sprites/spells_vfx_and_ui/spr_ring_particle2',
    'weirdlight': f'{SG}/01_Chapter2_Snowgrave/sprites/spells_vfx_and_ui/spr_weirdlight',
    'snowfall': f'{SG}/01_Chapter2_Snowgrave/sprites/spells_vfx_and_ui/bg_snowfall.png',
    'heart': f'{SG}/01_Chapter2_Snowgrave/sprites/spells_vfx_and_ui/spr_heart',
    'heart_centered': f'{SG}/01_Chapter2_Snowgrave/sprites/spells_vfx_and_ui/spr_heart_centered.png',
    'heartbreak': f'{SG}/01_Chapter2_Snowgrave/sprites/spells_vfx_and_ui/spr_heartbreak.png',
    'fountain1': f'{SG}/01_Chapter2_Snowgrave/sprites/scenes_and_backgrounds/bg_fountain1.png',
    'ferris_dw': f'{SG}/01_Chapter2_Snowgrave/sprites/scenes_and_backgrounds/bg_dw_noelle_ferris_wheel.png',
    'kris_remove_soul': f'{SG}/01_Chapter2_Snowgrave/sprites/scenes_and_backgrounds/spr_cutscene_31_kris_remove_soul',
    'tv_static_smile': f'{SG}/01_Chapter2_Snowgrave/sprites/scenes_and_backgrounds/spr_cutscene_32_tv_static_smile',
    'sneo_body': f'{SG}/01_Chapter2_Snowgrave/sprites/spamton_neo_and_pipis/spr_sneo_body.png',
    'sneo_head': f'{SG}/01_Chapter2_Snowgrave/sprites/spamton_neo_and_pipis/spr_sneo_head',
    'sneo_wingl': f'{SG}/01_Chapter2_Snowgrave/sprites/spamton_neo_and_pipis/spr_sneo_wingl.png',
    'sneo_wingr': f'{SG}/01_Chapter2_Snowgrave/sprites/spamton_neo_and_pipis/spr_sneo_wingr.png',

    # Ch3 Sword Route
    'board_kris_d': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/swordroute_ice_and_deer/spr_board_kris_walk_down',
    'board_kris_u': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/swordroute_ice_and_deer/spr_board_kris_walk_up',
    'board_kris_l': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/swordroute_ice_and_deer/spr_board_kris_walk_left',
    'board_kris_r': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/swordroute_ice_and_deer/spr_board_kris_walk_right',
    'board_deer_d': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/swordroute_ice_and_deer/spr_board_deer_downsprite',
    'board_deer_u': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/swordroute_ice_and_deer/spr_board_deer_upsprite',
    'board_deer_l': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/swordroute_ice_and_deer/spr_board_deer_leftsprite',
    'board_deer_r': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/swordroute_ice_and_deer/spr_board_deer_rightsprite',
    'board_sword': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/swordroute_ice_and_deer/spr_board_ui_sword.png',
    'board_title_sword': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/swordroute_ice_and_deer/spr_board_game_title_sword.png',
    'board_icekey': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/swordroute_ice_and_deer/spr_board_ui_icekey',
    'board_icedoor': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/swordroute_ice_and_deer/spr_board_b2s_icedoor',
    'board_iceblock': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/swordroute_ice_and_deer/spr_board_pushableblock_ice',
    'board_flake': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/swordroute_ice_and_deer/spr_board_snowflake',
    'board_tree_withered': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/swordroute_ice_and_deer/spr_board_tree_withered.png',
    'swordroute_bg': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/swordroute_ice_and_deer/spr_gameshow_swordroutebg.png',
    'swordroute_tvglow': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/swordroute_ice_and_deer/spr_gameshow_swordroute_tvglow.png',
    'console_room_dark': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/swordroute_ice_and_deer/bg_console_room_dark.png',
    'tv_frozen': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/swordroute_ice_and_deer/spr_dw_teevie_tv_shows_frozen',
    'mantle_idle': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/shadow_mantle/spr_shadow_mantle_idle',
    'mantle_laugh': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/shadow_mantle/spr_shadow_mantle_laugh',
    'mantle_fire': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/shadow_mantle/spr_shadow_mantle_onfire',
    'mantle_item': f'{SG}/02_Chapter3_SwordRoute_Echo/sprites/shadow_mantle/spr_shadow_mantle.png',

    # Ch4 Holiday House Side B
    'noelle_room': f'{SG}/03_Chapter4_HolidayHouse_SideB/sprites/backgrounds_and_props/bg_noellehouse_noelle.png',
    'noelle_house_ext': f'{SG}/03_Chapter4_HolidayHouse_SideB/sprites/backgrounds_and_props/bg_noellehouse_exterior_full.png',
    'noelle_snowflakes': f'{SG}/03_Chapter4_HolidayHouse_SideB/sprites/backgrounds_and_props/spr_noellehouse_noelle_snowflakes',
    'hospital_berdly': f'{SG}/03_Chapter4_HolidayHouse_SideB/sprites/backgrounds_and_props/bg_hospital_room2_ch4_berdly_sideb.png',
    'ch4_sit': f'{SG}/03_Chapter4_HolidayHouse_SideB/sprites/noelle_room_sideb_cutscene/spr_kris_noelle_sit_side_b.png',
    'ch4_reach': f'{SG}/03_Chapter4_HolidayHouse_SideB/sprites/noelle_room_sideb_cutscene/spr_kris_noelle_sit_reach_side_b',
    'ch4_hand_on_hand': f'{SG}/03_Chapter4_HolidayHouse_SideB/sprites/noelle_room_sideb_cutscene/spr_kris_noelle_sit_hand_on_hand_side_b',
    'ch4_shaking_hand': f'{SG}/03_Chapter4_HolidayHouse_SideB/sprites/noelle_room_sideb_cutscene/spr_kris_noelle_sit_shaking_hand_side_b',
    'ch4_hair_both': f'{SG}/03_Chapter4_HolidayHouse_SideB/sprites/noelle_room_sideb_cutscene/spr_kris_noelle_hair_both_loop_side_b',
    'ch4_trash_kick': f'{SG}/03_Chapter4_HolidayHouse_SideB/sprites/noelle_room_sideb_cutscene/spr_kris_trashcan_kick_side_b',
    'ch4_trash_dmg': f'{SG}/03_Chapter4_HolidayHouse_SideB/sprites/noelle_room_sideb_cutscene/spr_trashcan_damage_side_b',
    'ch4_rose': f'{SG}/03_Chapter4_HolidayHouse_SideB/sprites/noelle_room_sideb_cutscene/spr_rose',
    'ch4_sleepless_red': f'{SG}/03_Chapter4_HolidayHouse_SideB/sprites/kris_sleepless_and_actions/spr_kris_sleepless_cover_red.png',
    'ch4_eyeflash': f'{SG}/03_Chapter4_HolidayHouse_SideB/sprites/kris_sleepless_and_actions/spr_kris_eyeflash',

    # Ch5 Weird Route
    'beach_sunset': f'{SG}/04_Chapter5_WeirdRoute/sprites/backgrounds_and_props/spr_lw_beach_bg_sunset.png',
    'beach_tree_overlay': f'{SG}/04_Chapter5_WeirdRoute/sprites/backgrounds_and_props/spr_lw_beach_bg_tree_overlay.png',
    'beach_shine': f'{SG}/04_Chapter5_WeirdRoute/sprites/backgrounds_and_props/spr_lw_beach_bg_shine.png',
    'lake_lines_1': f'{SG}/04_Chapter5_WeirdRoute/sprites/backgrounds_and_props/spr_dw_lake_lines_1',
    'face_water': f'{SG}/04_Chapter5_WeirdRoute/sprites/faces_thorns_and_symbols/spr_face_n_matome_water',
    'face_beach': f'{SG}/04_Chapter5_WeirdRoute/sprites/faces_thorns_and_symbols/spr_face_n_matome_beach',
    'face_ext': f'{SG}/04_Chapter5_WeirdRoute/sprites/faces_thorns_and_symbols/spr_face_n_matome_extended',
    'rosering': f'{SG}/04_Chapter5_WeirdRoute/sprites/faces_thorns_and_symbols/spr_dw_rosering.png',
    'thorns_a': f'{SG}/04_Chapter5_WeirdRoute/sprites/faces_thorns_and_symbols/spr_rising_thorns_a',
    'kris_noelle_beach': f'{SG}/04_Chapter5_WeirdRoute/sprites/noelle_kris_silo_and_beach/spr_kris_noelle_beach',
    'noelle_kris_take_hands': f'{SG}/04_Chapter5_WeirdRoute/sprites/noelle_kris_silo_and_beach/spr_noelle_kris_take_hands',
    'noelle_kris_take_silo': f'{SG}/04_Chapter5_WeirdRoute/sprites/noelle_kris_silo_and_beach/spr_noelle_kris_take_hands_silo',
    'noelle_kris_hang_laugh': f'{SG}/04_Chapter5_WeirdRoute/sprites/noelle_kris_silo_and_beach/spr_noelle_kris_hang_down_laugh',
    'noelle_kris_pull_start': f'{SG}/04_Chapter5_WeirdRoute/sprites/noelle_kris_silo_and_beach/spr_noelle_kris_pull_walk_water_start',
    'noelle_kris_pull_01': f'{SG}/04_Chapter5_WeirdRoute/sprites/noelle_kris_silo_and_beach/spr_noelle_kris_pull_walk_water_01',
    'noelle_kris_pull_03': f'{SG}/04_Chapter5_WeirdRoute/sprites/noelle_kris_silo_and_beach/spr_noelle_kris_pull_walk_water_03',
    'noelle_kris_pull_05': f'{SG}/04_Chapter5_WeirdRoute/sprites/noelle_kris_silo_and_beach/spr_noelle_kris_pull_walk_water_05',
    'noelle_kris_pull_06': f'{SG}/04_Chapter5_WeirdRoute/sprites/noelle_kris_silo_and_beach/spr_noelle_kris_pull_walk_water_06',
    'noelle_silo_lookback': f'{SG}/04_Chapter5_WeirdRoute/sprites/noelle_kris_silo_and_beach/spr_noelle_silo_look_back',
    'noelle_silo_chest': f'{SG}/04_Chapter5_WeirdRoute/sprites/noelle_kris_silo_and_beach/spr_noelle_silo_hands_to_chest',
    'noelle_silo_wind': f'{SG}/04_Chapter5_WeirdRoute/sprites/noelle_kris_silo_and_beach/spr_noelle_silo_wind_kneel',
    'noelle_silo_right': f'{SG}/04_Chapter5_WeirdRoute/sprites/noelle_kris_silo_and_beach/spr_noelle_silo_right',
    'kris_silo_r': f'{SG}/04_Chapter5_WeirdRoute/sprites/noelle_kris_silo_and_beach/spr_kris_silo_walk_right',

    # Extras from Ch1-5 archive
    'kris_house': f'{EX}/chapter1/sprites/bg_building_krishouse.png',
    'kris_lw_d': f'{EX}/chapter2/sprites/spr_krisd',
    'kris_lw_u': f'{EX}/chapter2/sprites/spr_krisu',
    'kris_lw_l': f'{EX}/chapter2/sprites/spr_krisl',
    'kris_lw_r': f'{EX}/chapter2/sprites/spr_krisr',
    'kris_dw_d': f'{EX}/chapter2/sprites/spr_krisd_dark',
    'kris_dw_u': f'{EX}/chapter2/sprites/spr_krisu_dark',
    'kris_dw_l': f'{EX}/chapter2/sprites/spr_krisl_dark',
    'kris_dw_r': f'{EX}/chapter2/sprites/spr_krisr_dark',
    'kris_battle': f'{EX}/chapter2/sprites/spr_krisb_idle',
    'cyber_city': f'{EX}/chapter2/sprites/spr_cyber_coaster_bg_cityscape.png',
    'cyber_sky': f'{EX}/chapter2/sprites/spr_cyber_starry_sky.png',
    'cyber_tree_glow': f'{EX}/chapter2/sprites/spr_cyber_tree_glow',
    'savepoint': f'{EX}/chapter2/sprites/spr_savepoint',
    'knight_pose': f'{EX}/chapter3/sprites/spr_roaringknight_pose_ol',
    'knight_roar': f'{EX}/chapter3/sprites/spr_roaringknight_front_roar',
    'knight_slash': f'{EX}/chapter3/sprites/spr_roaringknight_slash_red',
    'knight_hurt': f'{EX}/chapter3/sprites/spr_roaringknight_hurt',
    'board_shelter': f'{EX}/chapter3/sprites/spr_board_shelterdoors',
    'church_win': f'{EX}/chapter4/sprites/spr_dw_church_window_huge.png',
    'church_win_brk': f'{EX}/chapter4/sprites/spr_dw_church_window_broken.png',
    'church_piano_kris': f'{EX}/chapter4/sprites/spr_dw_church_piano_w_kris',
    'gerson_note': f'{EX}/chapter4/sprites/spr_gerson_musical_note.png',
    'gerson_note2': f'{EX}/chapter4/sprites/spr_gerson_musical_note2.png',
    'prophecy_h1': f'{EX}/chapter4/sprites/spr_dw_church_prophecy_heroes1.png',
    'prophecy_h2': f'{EX}/chapter4/sprites/spr_dw_church_prophecy_heroes2.png',
    'prophecy_end': f'{EX}/chapter4/sprites/spr_dw_church_prophecy_end1.png',
    'titan_crack': f'{EX}/chapter4/sprites/spr_titan_crack',
    'ch7_prompt': f'{EX}/chapter5/sprites/spr_chapter_insert_prompt_letters.png',
    'flowers_tulips': f'{EX}/chapter5/sprites/spr_festival_flowers_tulips',
    'flowers_daisies': f'{EX}/chapter5/sprites/spr_festival_flowers_daisies',
    'flowers_hydrangea': f'{EX}/chapter5/sprites/spr_festival_flowers_hydrangea',
}

# Add selected stages of LW20W_downing (1, 5, 10, 15, 20, 25, 30, 35, 40, 45, 48, 50)
for step in [1, 5, 10, 15, 20, 25, 30, 35, 40, 45, 48, 50]:
    specs[f'downing_{step}'] = f'{SG}/04_Chapter5_WeirdRoute/sprites/lw20w_downing_sequence/spr_ch5_LW20W_downing_{step}'

manifest = {}
for k, p in specs.items():
    manifest[k] = first_or_list(p)

os.makedirs('/home/antigravity/sfb_deltarune/app/src', exist_ok=True)
with open('/home/antigravity/sfb_deltarune/app/src/assetManifest.json', 'w') as f:
    json.dump(manifest, f, indent=2)

print(f'Verified and wrote {len(manifest)} sprite assets cleanly!')
