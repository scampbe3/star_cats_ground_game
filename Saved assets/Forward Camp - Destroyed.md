# Forward Camp before the rebuild

[Forward Camp - Destroyed.zip](<Forward Camp - Destroyed.zip>) preserves the destroyed Dusty Plains trench, including the collapsed shelters, wreckage, fallen soldiers, fire effects, terrain, collisions and movement tests. The game does not load the archive.

## Restoring the scene

1. Start from a separate working copy or save the current `listening-array/work/array/field-camp/` and `camp-test.cjs` together.
2. Replace that folder and test file with the copies from the archive. The archive root corresponds to `listening-array/work/array/`.
3. From that directory run `node build.cjs` and then `node camp-test.cjs`.
4. Open the resulting game in `listening-array/outputs/` and select **Forward Camp** in Explore.

The archive is a scene snapshot. It uses the surrounding game's shared terrain, renderer and movement code.
