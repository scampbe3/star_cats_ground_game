# Kestrel water skimmer

The vehicle is unplaced. `Kestrel.glb` is the static model with separate bow lights, a pivoting steering jet and two exhaust sockets named `Exhaust_L` and `Exhaust_R`. Their local +Z axes point aft. The playable asset in `listening-array/work/array/foil.js` builds its own meshes from `foil-model.js` and adds animated exhaust and wake.

## Riding

Use W for throttle, S for reverse, A and D to steer, Space to brake and either Shift key for a burst. Steering needs water flow. Allow space for the stern to swing in reverse and for the hull to drift outward in a fast turn.

Press F to draw or sheathe the katana. Left click for a foreswing, left click twice to follow through with a backswing, or right click for a backswing alone. Rose steers with her left hand throughout. In the water trial, drag with the middle button to orbit while the blade is drawn. M toggles audio.

The twin bows rise about 5 cm onto plane between 4.6 and 9.15 m/s. Both black hulls stay in the water as the craft banks. Cruise is 16.5 m/s. Burst tops out at 19.8 m/s and recharges in 12 seconds. The exhaust puffs rise at idle, trail back under throttle and lengthen during a burst.

## Integration

* The saddle origin uses metres with +Y up and +Z forward. The static model measures 3.85 m long and 2.07 m across. The waterline in model space moves from +0.46 m at rest to +0.408 m at speed.
* For a future launch, pass `{x,z,yaw,water:foilWater(ground,waterAt,nearby),audio}` to `makeKestrel`. The coast adapter requires 0.30 m of depth and checks the headroom of each hull section. A custom water query can also enforce local boundaries. Invalid starting positions throw a RangeError. Omitting the query selects a flat, open test surface at Y = 0.
* Keep `root` at identity beside Rose. The controller moves `body` and keeps the wake in world space. Call `update(keys,dt,player,g)` once per frame with seconds elapsed. Omit the player for an unmanned craft. `state` exposes speed, lift, bank as `roll`, steering, drift as `slip`, contact and burst cooldown.
* Seat the rider with an initial zero-time update before forwarding presses to `control(code)`. Send `ShiftLeft`, `ShiftRight`, `KeyF`, `Mouse0` and `Mouse2` once per press. As on the bike, use the same game state each frame, advance its clock once and call the host's `bladeCombat` tick after the pose update for hit detection and the trail. Without a game state the controller can still animate the sword.
* The host handles mounting, exit placement, camera and HUD. Call `release()` to restore the rider pose before setting the exit transform. `reset()` returns to the launch point and `dispose()` releases the vehicle, exhaust and wake.

Run `node array/foil-drive-test.cjs` from `listening-array/work` after installing the project dependencies. The tests use simulated water and obstacles without loading the map.
