# Fox Platformer — Chapter 1: Neon Alley

A single-room, low-poly, third-person platformer prototype. One file (`index.html`) plus a vendored Three.js build in `vendor/`. No build step, no CDN.

**Run it:** open it from a web server (a bare `file://` page can't load the local ES module). Any static host works, e.g. `python3 -m http.server` in this folder, GitHub Pages, or a raw-preview host.

- Engine: Three.js **r160** (`vendor/three.module.min.js`, MIT, license in `vendor/LICENSE-three.txt`), wired in with an import map (`"three": "./vendor/three.module.min.js"`).
- Tested at phone size (390x844, touch) in headless Chrome; targets mobile Safari 16.4+ / Chrome.

## Premise

The fox (russet fur, bushy tail, tactical vest, goggles) has to get through a locked security door at the end of a neon alley / bunker room. The door is watched by a **recalled smart-toy teddy bear** that rewired itself. It runs on building power, which is the whole trick of the level.

## Room layout

Top-down, +x is east (toward the door), the fox starts at the west end.

```
 north (back wall: server racks, neon signs, BREAKER nook at x=-11)
 +-----------------------------------------------------------+
 |  [crate]  [BREAKER]  [crate]        server racks           |
 |      (nook, ground level, beacon light)       ____________ |
 |                                              | tall wall  |
 |   barrels                       lane mouth -> BEAR  <--> DOOR
 |                                              | low rail   |
 | FOX start        crates (jump on them)       '------------'|
 |  catwalk ledge (spare grenades)                            |
 +-----------------------------------------------------------+
 south
```

- **Start:** west end, open floor with a neon grid, puddles and barrels.
- **Breaker nook:** back wall, west of center (x=-11), ground level between two crates. A yellow light beam marks it. Cutting it is a "USE" press within about 2.5 units.
- **Crates / ledge:** a few 0.8-1.0 high crates and a 2.0 high catwalk in the south-west. The catwalk holds a pineapple pickup (+2 grenades). Jump is ~1.5 high, so crates are reachable from the floor and the catwalk from a crate.
- **Security lane:** an east-west corridor (x 8 to 20) with a tall north wall (blocks sight) and a low south rail (does not). The bear patrols it. The door is at the east end.
- **Door:** east wall, z=0. Red lock light = locked, green = unlocked.

## Controls

Everything is multi-touch (pointers tracked by id), so you can hold the stick and tap buttons at once.

- **Left thumb stick:** move (relative to the camera).
- **JUMP** (right): jump with a short buffer and coyote time.
- **THROW 🍍** (right): throw a pineapple grenade. Auto-aims at the bear if he is within ~16 units and roughly in front of you; otherwise lobs ~7 units ahead.
- **USE** (right): only appears near the breaker or the door.
- Keyboard (testing): WASD / arrows, Space, F, E, R (restart), P / Esc (pause).

Movement is momentum-based (acceleration + friction, reduced air control). The camera follows behind the fox; it swings behind the fox's heading when running forward and holds still when strafing. **Auto-recenter:** there is no manual look control (the camera is only ever moved automatically). After **0.6 s** with no change in stick input, or with the stick released, the camera eases back behind the fox's facing along the shortest arc (damped lerp, capped angular speed), including when the fox has turned around or is running toward the camera. Stick released: rate 5/s, cap 4 rad/s, about 1.7 s from release to settled (0.6 s of that is the delay). Stick held pointing more than about 20 degrees away from the camera: slower (2.5/s, cap 2 rad/s), and the stick-to-world mapping is frozen while the camera swings so steering does not chase the camera. The freeze ends when the stick is released or clearly changed, and the mapping then eases back to the camera. Small offsets while held are left to the forward-follow above. Its arm is raycast-clipped against the room shell and all solids, so it never ends up inside a wall or crate.

## HUD

3 health pips, grenade count (starts at 3), and an objective line that updates (for example *Get through the security door* -> *Power's out - door unlocked, go!* -> *Door unlocked - go!*).

## The bear (guard)

Built from spheres and cylinders: round body and head, round ears, **one glowing eye** (the other is a stitched button), patched fur, exposed wires, scrappy green security jacket and cap, a stun baton.

**Sight.** A visible cone on the floor. Powered: 9 units long, 38 degree half-angle. Power off and bear awake: **short, 3.4 units, 30 degree half-angle**. The tall lane wall blocks line of sight. The fox must be in the cone for 0.4 s to be "seen".

**Being seen:** costs 1 pip, knocks the fox back, then gives about 1.8 s of invulnerability (the fox blinks). The bear pauses to look at the fox ("!"). At 0 pips the room **restarts instantly** (no fail screen).

**States**

| State | What happens |
|---|---|
| patrol | Walks between x=11 and x=16.5 on the lane, pausing 0.9 s at each end. Full sight cone. |
| alert | After spotting the fox: stops and faces him for 1.1 s, then returns to what he was doing. |
| flee | Hit by the outer part of a blast (2.8-5.2 units): runs away along the lane, cowers 3.5 s, then goes back to patrol. He keeps his keycard. |
| ko | Hit by the core of a blast (under 2.8 units): knocked out for good and **drops a keycard**. |
| sleep | Power cut: slumps asleep **for 15 s** wherever he stands. No sight. Eye goes dark. A "Z" floats over him. |
| wake | 1.4 s of grumpy getting up. No sight yet. |
| check | Power still off: walks to the breaker along a fixed route that avoids crates (about 10 s). **Short sight cone.** |
| reset | At the breaker he flips the switch (1.3 s) and **power comes back on**: lights return, door relocks, full sight restored. |
| return | Walks back to the lane and resumes patrol. The player can cut power again at any time. |

**Timing (fairness).** From the breaker, the door is about 30 units away, roughly 5-6 s of running. The bear needs about 15 + 1.4 + 10 + 1.3 = **~28 s** to get power back on, so a straight sneak has a lot of slack. The objective line counts the sleep down. If the player opens the door and gets through before the power returns, they win. If power returns while the door is open and the fox is not standing in the doorway, the door closes again.

## Two solution paths

1. **Loud: pineapple grenade -> keycard.** Throw from outside the lane (the arc clears the tall wall). A direct hit knocks the bear out and he drops a glowing keycard. Walk over it to pick it up, press USE at the door, walk through. The player's own grenade hurts too: stay out of 2.4 units of the blast. Grenades: 3 to start, +2 on the catwalk.
2. **Stealth: breaker -> sneak.** Reach the breaker nook, press USE. Lights, neon and security cameras go dark, the door **unlocks while the power is out**, and the bear falls asleep for ~15 s. Run to the door, press USE, walk through.

The room is always winnable with 0 grenades (the breaker path never needs one).

Finishing the door shows **Level Complete** (route used, time, grenades thrown, times spotted) and a Restart button.

## Known limitations

- Security cameras on the lane wall are scenery: they swivel while powered and go dark with the power, but do not detect the fox. Only the bear spots you.
- No sound. Primitive shapes only, no real models or animation rigs.
- Collision is simple boxes. No slopes, no ledge grabbing.
- The bear walks a fixed route to the breaker and does not path around the fox.
- Camera auto-follow is intentionally gentle while the stick is held; full recenter happens after a short idle (see Controls). No manual camera orbit yet.
- Needs a web server to load the vendored module (not `file://`).
- `window.__fox` is a small debug hook used by the test harness to read state.

## Chapter 2 idea: the war-briefing room

Setting: a **cyberpunk server bunker** briefing room. A big holographic map board in the middle, banks of humming server racks, a long steel table, rows of blinking status lights.

Enemies: a **squad of recalled smart-toy teddy bears** that rewired themselves. Patched fur, one glowing eye each, exposed wires, glitchy cheerful voice boxes that glitch mid-threat ("I love you... I love you... TARGET ACQUIRED"), scrappy green security uniforms. One squad leader stands at the map board.

Same rules as Chapter 1: they run on building power, so **cutting a breaker puts them to sleep until it comes back on**. Every level has a breaker that matters.

Mission: get the plan off the map board (hack the console) and out the far door.

Ideas on top of the same mechanics:
- Several bears on staggered patrols, so one sleeping bear is not enough: the breaker puts the whole squad to sleep, but they wake in a staggered order and walk to check it.
- A bear on the map board is "reading": ignores things behind him but spots the hologram flicker if you step in front of it.
- Grenade noise wakes sleeping bears nearby (keeps the loud route from being free).
- A second, smaller breaker cuts only the briefing table lights (to blind the squad leader) without opening the exit.
- Voice boxes give a hearing cue: a glitching voice means a bear has noticed something.
