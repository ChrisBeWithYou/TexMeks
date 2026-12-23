## Optional Godot 4 helper. Load a single unit as pre-rendered 2.5D billboards.
## Attach to an AnimatedSprite3D, then call load_unit("res://.../animation/ranch-walker").
extends AnimatedSprite3D

var atlas: Dictionary
var rows: Array
var current_key := ""

func load_unit(folder: String) -> void:
    atlas = JSON.parse_string(FileAccess.get_file_as_string(folder.path_join("atlas.json")))
    rows = atlas["rows"]
    var size := Vector2(atlas.frame[0], atlas.frame[1])
    var frames := SpriteFrames.new()
    frames.remove_animation(&"default")
    for action in atlas.actions:
        var spec: Dictionary = atlas.actions[action]
        var sheet := load(folder.path_join(spec.file)) as Texture2D
        for r in range(rows.size()):
            var clip := StringName(action + "_" + rows[r])
            frames.add_animation(clip)
            frames.set_animation_loop(clip, spec.loop)
            frames.set_animation_speed(clip, 1000.0 * spec.columns / spec.durationMs)
            for k in range(int(spec.columns)):
                var part := AtlasTexture.new()
                part.atlas = sheet
                part.region = Rect2(Vector2(k, r) * size, size)
                part.filter_clip = true
                frames.add_frame(clip, part)
    sprite_frames = frames
    centered = true
    offset = Vector2(atlas.anchor[0], atlas.anchor[1]) - size / 2.0
    offset.x = -offset.x
    billboard = BaseMaterial3D.BILLBOARD_ENABLED
    texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
    shaded = false
    current_key = ""
    perform("idle", "SE")

func perform(action: String, facing: String) -> void:
    var clip := StringName(action + "_" + facing)
    if not sprite_frames.has_animation(clip):
        push_warning("Missing animation: " + clip)
        return
    var keep_phase := action == current_key and is_playing()
    var old_frame := frame
    var old_progress := frame_progress
    if not keep_phase:
        stop()
    play(clip)
    if keep_phase:
        set_frame_and_progress(old_frame, old_progress)
    current_key = action
