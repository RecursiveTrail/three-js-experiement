# Fish Tank — Requirements

Date: 2026-12-12
Repo: [RecursiveTrail/three-js-experiement](https://github.com/RecursiveTrail/three-js-experiement)
Status: Ready for p-dev
Off-ladder: toddler aquarium. Does not replace shader pond on the GPU ladder.

## Problem

The gym has three scenes. The next one is a home aquarium for a 2-year-old who loves watching fish and can only mash random keys. The tank has to stay fun with no instructions, and a parent or older sibling should still see a little cause and effect.

## Goals

- New experiment at `/fish-tank`, listed on `/`. Cat World, Dahi Handi, and Mushika Run stay as they are.
- A bright glass tank the camera looks into: water, sand, coral, plants, rocks, bubbles, and a lot of fish.
- Any key (and a click) always does something visible. Nothing to aim, read, or time.
- The tank is already worth watching if nobody presses anything.
- `npm test` passes, then push `main` so GitHub Pages deploys it. Live list: https://recursivetrail.com/three-js-experiement/

## Non-goals

- Replacing shader pond, or a refraction / transmission study (that is the glass-poke ladder item).
- Rapier, hunger, a timer, a miss, or any fail state. Fish never die and food never runs out.
- First-person swimming. The player sits outside the glass.
- Portrait-first layout. This is a landscape desktop tank, like Cat World.
- Shark or whale as members of the school. They visit rarely, one at a time. They are not the pet fish.
- Disney or other copyrighted fish names.
- The Left It Running reef kit (CC0 GLB, but AI-code-built). Human-authored CC0 only, matching the rest of this repo.
- Mute-on-a-key. Random keys must never silence the tank.

## Users and flows

**Toddler.** Sits at the keyboard and smashes keys, or clicks the page. Every press answers immediately. They can also just watch.

**Parent or older sibling.** Sees which press did what, can name the fish that swims up, and can mute from a button.

### Play loop

The tank is running as soon as the route opens. Fish cruise inside the water. A slow bubble column rises on its own. Coral and plants sit on the sand.

A keydown (ignore OS key-repeat) or a click, debounced about 400 ms, advances a cycle of four effects:

1. **Feed.** Flakes fall through the water. Nearby fish turn and swim to them, then go back to cruising.
2. **Bubbles.** An extra bubble column rises.
3. **Visitor.** One fish swims to the front glass, pauses, then rejoins the school. If it is a friend, a single huge word (its name) shows for about 2 seconds.
4. **Tint.** The water light shifts to a bright color (blue, green, or gold) for about 2 seconds, then returns. No red alarm, no blackout.

The first press may also start audio, because browsers block sound until a gesture.

**Rare giants.** The school stays the small fish. A shark, then a whale, then a shark, swims slowly along the back of the tank and leaves. One at a time. The first pass starts about 90 seconds after the page opens, then another about every 90 seconds. Key presses do not spawn them and do not speed this up. No lunge, no camera move, no extra sound. Scale them so they fit inside the glass and read as big guests, not a full-screen animal.

## Locked choices

| Topic | Choice |
|---|---|
| Route | `/fish-tank`, id `fish-tank`, title `Fish Tank` |
| Ladder | Off-ladder. Shader pond stays next. |
| Camera | Three views outside the glass. Each one still fills the screen, including a phone held sideways. The shell stays the visual viewport. See Views. |
| School | About 18 low-poly fish inside the water volume. Five are friends. Small fish only. |
| Giants | Shark and whale from the same CC0 pack. One at a time, a slow back-of-tank pass about every 90 seconds, alternating shark then whale. Not tied to keys. |
| Friends | Bub, Gold, Dot, Zip, Pip. Distinct bright colors. |
| Stars | A friend that eats flakes gains one star, cap 3. Stars only go up. In memory for this page load. Overlay is shapes, not a sentence. |
| Input | Any key or click. Debounce ~400 ms. Key repeat ignored. |
| Mute | Button only, corner of the HTML overlay. |
| Look | A second button, not a key. Skips to the next camera view. |
| Audio | Short synthesized blip on a press. No asset hunt. Quiet. No startle. |
| Stack | The repo stack only. No new npm dependencies. |
| Water | `MeshPhysicalMaterial` glass and a tinted water volume. See Tech. |
| Fish assets | Quaternius Animated Fish Pack, CC0. Commit GLB. Swim clip plays the whole time. |
| Decor assets | MiniPoly Coral Reef pieces badged CC0 only. |
| Code-built dressing | Sand, glass, water, bubbles, flakes, and simple plants if the coral set is thin. |

## Tech

Stay on Vite, React 19, React Three Fiber, drei, and Three r180. That is already how Cat World plays a skinned GLB. A new engine, a physics library, or a water package would be a second project.

| Job | Choice | Why |
|---|---|---|
| Canvas | Existing `ExperienceCanvas` | Same antialias and shadow setup as the other scenes. Pass a camera that sits outside the tank. |
| Fish files | GLB committed under `public/assets/fish-tank`. Convert the Quaternius FBX once, before commit. | `useGLTF` is the loader this repo already uses. Three's FBXLoader is not. |
| Fish on screen | `useGLTF` + `useAnimations`, then `SkeletonUtils.clone` per fish | Same path as the cat. Skinned meshes cannot be instanced. About 18 clones of a small swim clip is cheap. One shared scene would lock every fish to one skeleton. |
| Swim vs travel | Clip loops on the body (`LoopRepeat`). `useFrame` moves the group inside a box. | The wiggle is authored. The cruise, the dart to food, and the visit to the glass are code. No physics. |
| Glass and water | `MeshPhysicalMaterial`. Glass: transmission, low roughness, thickness, ior about 1.5. Water: a slightly smaller box, blue `attenuationColor`, short `attenuationDistance`. | Built into Three r180. Reads as a tank from outside the glass. |
| Reflections | `RoomEnvironment` + `PMREMGenerator` from `three/addons` | Transmission looks like dull plastic without an environment. This one is local and indoor. No HDRI download and no drei preset CDN. |
| Bubbles and flakes | One `InstancedMesh` of spheres each | They are identical and unskinned. A React mesh per bubble is the wrong cost. |
| Fish colors | `meshStandardMaterial` color on each clone | The pack is untextured. Friends get fixed colors. The school gets a few bright colors. |
| Presses and stars | A pure reducer plus a vitest, same shape as Dahi Handi's `reduce.ts` | The cycle has to be testable without a WebGL canvas. jsdom does not render the tank. |
| Overlay | HTML on top of the canvas. Name, star shapes, mute button. | Text and buttons do not belong in the 3D scene. |
| Blip | A fish-tank `AudioContext` oscillator, resumed on the first gesture. | `createAudioPlayer` is Cat World's file player and its sound-name type. A blip is not a file. |

Do not add these. Each one is a different experiment, or a runtime this scene does not need.

- Custom `ShaderMaterial` water. That is shader pond.
- drei `MeshTransmissionMaterial`. That is the heavier glass-poke path.
- Rapier, or any collider, for flakes and fish.
- `FBXLoader` in the app.
- drei `Environment preset="…"`. Those presets fetch a CDN.
- `@react-three/postprocessing`, zustand, or any other new dependency.
- The cat-world nudge bus. This input model is "any key advances a cycle," not "which letter family."

## Assets

Use only CC0 files. Record every file in `public/assets/fish-tank/ATTRIBUTION.md` the same way Cat World does. Attribution is not legally required for CC0; the file is so the source is remembered.

| Role | Source | License | Notes |
|---|---|---|---|
| Fish | [Quaternius Animated Fish Pack](https://quaternius.com/packs/animatedfish.html) ([itch mirror](https://quaternius.itch.io/lowpoly-animated-fish)) | CC0 | 7 species, swim animation, FBX / OBJ / Blend. Not GLB on the pack page. School uses the small fish. Also convert the shark and the whale for the rare pass. |
| Coral | [MiniPoly Coral Reef Set](https://poly.pizza/m/74GL45Fvdh) | CC0 | GLTF. The [bundle](https://poly.pizza/bundle/Coral-Reef-Kit-ghN8EmbYa6) mixes CC0 and CC-BY. Download CC0 items only. |
| One extra fish, only if the pack conversion blocks | [Kenney fish on Poly Pizza](https://poly.pizza/m/bJs4f0SFlO) | CC0 | Single static fish. Backup, not the school. |

Checked and not used:

- Kenney has no aquarium pack (boats and pirates only).
- Poly Haven has no low-poly fish or coral models. The Ushaka aquarium HDRI is a dim real tank, wrong mood.
- Khronos `BarramundiFish.glb` is one realistic static fish.
- [Left It Running reef kit](https://leftitrunning.itch.io/underwater-reef-shipwreck-kit) is CC0 GLB and has coral, kelp, and rocks, and it is AI-code-built. Out of this slice.

## Views

The toddler mashes keys and cannot drag. Keys stay on food, bubbles, visitor, and color. The 3D shows itself by moving the camera.

Three views, always outside the glass, always looking at the tank center, camera up is +y:

1. **Front.** The current view: on +z, looking along −z.
2. **Corner.** About 40 degrees around the tank, same height, so the side of the glass comes into view.
3. **High.** In front, raised so the look tilts down about 25 degrees and the waterline reads.

Each view uses the same cover-fit idea as `frame.ts`: the glass fills that window, including landscape phones. The camera eases from one view to the next. It holds about 12 seconds, then spends about 2.5 seconds moving. Order is front, corner, high, then front again.

A **Look** button, beside Mute, jumps to the next view and starts the hold again. Keys do not move the camera. No drag, no device tilt.

Extract the view index from elapsed time plus button skips as a pure function and unit-test it: at 0 seconds the view is front, just before 12 seconds it is still front, after the move it is corner, and one skip advances one view.

## Mixed school

The parent wants both styles, with more photo fish than cartoon fish on screen.

Cartoon fish that stay: the 5 named friends, plus 4 unnamed school fish. That is 9 cartoon fish. Cut the rest of the unnamed school. Do not remove the friends.

Photo fish: two of each of these seven smaller species, 14 fish. `madai` is already in the repo. Add `aji`, `katakuchi`, `isaki_young`, `kurodai`, `mebaru`, and `shibudai` from the same CC0 Fish Kit zip. Two swimmers share one GLB and one measured mount. Give the pair different start positions so they are not stacked.

Also one each of the fierce species the parent is fine with: `tachiuo`, `sawara`, `kamasu`, `buri`, `hiramasa`, `kihada`, `kasago`. That is 7 more, 21 photo fish in all, still more than the 9 cartoon fish. Scale a fierce fish a little longer than the small photo fish, about 0.45 along its length, and keep it inside the water.

Commit only those GLBs. Do not commit the zip or `fish-kit.js`. Record each file in `ATTRIBUTION.md`.

Each GLB has no clips. Cruise them and sway the body in code. Measure each species' nose axis. `madai` faces +X, which disagrees with the kit README's +Z, so do not reuse `madaiMountQuaternion` for the others without measuring. Mount the measured nose onto parent −Z. Scale each small species so its world length stays about the same as madai (roughly 0.28 to 0.38). Fierce species stay near 0.45 and inside the water. Do not recolor them. They are not friends.

If one file is missing from the zip, skip that species and say so. The photo count must still be higher than the cartoon count.

## Realism

The tank currently reads as flat color: a yellow sand box, one even blue volume, and a light from the corner. Make it read as an aquarium. Stay on the materials already locked. No new npm package. Do not undo fullscreen, the landscape visual-viewport shell, or the rare shark and whale.

| Cue | Do this |
|---|---|
| Hood light | The key light is a spotlight above the center of the tank, aimed down, slightly warm. Keep a soft fill so the toddler view stays bright. |
| Water surface | A plane on the waterline. Move its vertices in `useFrame` with a few sine waves. `MeshPhysicalMaterial`, not a `ShaderMaterial`. |
| Depth | Shorten `attenuationDistance` so the back of the tank is bluer than the glass. The front stays clear enough to see the fish. The tint effect still replaces the color. |
| Sand | A small canvas-generated grain texture on the sand mesh. No downloaded texture. |
| Fish | On each clone, roughness about 0.35 and metalness 0 so they catch the hood light. Friend colors stay. |

Leave these out. They are a different experiment, or they are too heavy for the phone landscape pass:

- A custom water shader. That is shader pond.
- drei `MeshTransmissionMaterial` and a caustics pass.
- Pulling the camera back to show a rim. The glass still covers the viewport.
- New asset downloads.

## Functional requirements

1. Copy `src/experiments/_template` to `src/experiments/fish-tank`. Register the route in `src/app/experiments.ts` and `src/app/App.tsx`.
2. Add a list assertion in `src/app/experiments.test.ts` for id `fish-tank` and path `/fish-tank`.
3. Add a Fish Tank blurb to `README.md`, and an off-ladder line to `docs/roadmap/README.md`. Shader pond stays the next GPU-ladder row.
4. Add `learningNotes/fish-tank.md`: one note on how the school is kept inside the water volume and why the camera stays outside the glass.
5. Fish are cloned skinned GLBs. The swim clip loops. Root motion stays inside the tank. A press must not let them escape the glass. Glass and water use `MeshPhysicalMaterial` with a local `RoomEnvironment`. Bubbles and flakes are instanced spheres. No new npm dependency.
6. Extract the press cycle (feed, bubbles, visitor, tint) as a pure function and unit-test it. Extract the giant schedule as a pure function and unit-test it: none before 90 seconds, shark at 90 seconds, whale at 180 seconds, and key presses do not change it. Visual behavior is checked by hand.
7. Stars cap at 3, never decrease, and reset on reload.
8. `npm test` passes. Commit and push `main`. The Pages workflow (`.github/workflows/deploy-pages.yml`) must succeed. Production base path is `/three-js-experiement/` when `GITHUB_ACTIONS` is set. Local `npm run dev` stays on `/`.

## Acceptance criteria

- [ ] `/` lists Fish Tank and links to `/fish-tank`.
- [ ] `/fish-tank` shows a glass tank with water, sand, coral or plants, rocks, bubbles, and many swimming fish.
- [ ] With no input, fish keep swimming and the tank stays bright.
- [ ] Any key and a click each trigger the next of the four effects, and key-repeat does not flood them.
- [ ] Feed makes flakes fall and fish swim to them. Visitor brings a fish to the glass. A friend shows one huge name. Tint changes the water color and then restores it.
- [ ] There is no game over, hunger, or countdown.
- [ ] Friend stars only increase, up to 3, and are gone after reload.
- [ ] Mute is a button. Mashing keys does not mute.
- [ ] The school is small fish only. A shark or a whale is not sitting in the tank at the start.
- [ ] The giant schedule is shark at about 90 seconds, whale at about 180 seconds, one at a time, and mashing keys does not spawn another.
- [ ] Light falls from above the tank. A waterline surface moves. The back of the water is deeper blue than the front. Sand is grained, not a flat color. Fish catch the light and keep their colors.
- [ ] Fullscreen framing and the mobile landscape visual-viewport shell are still in place.
- [ ] The view eases front, then corner, then high, about every 12 seconds, and stays outside the glass.
- [ ] A Look button skips to the next view. Keys do not move the camera.
- [ ] Nine cartoon fish remain: the five friends plus four unnamed school fish.
- [ ] Twenty-one photo fish swim with them: two each of madai, aji, katakuchi, isaki_young, kurodai, mebaru, and shibudai, plus one each of tachiuo, sawara, kamasu, buri, hiramasa, kihada, and kasago. Photo count is higher than cartoon count. Textures kept, not recolored, not friends. `fish-kit.js` is not in the repo.
- [ ] `public/assets/fish-tank/ATTRIBUTION.md` lists every third-party file and its CC0 source.
- [ ] `learningNotes/fish-tank.md` exists.
- [ ] `npm test` passes, including the new list assertion and the press-cycle unit test.
- [ ] Cat World, Dahi Handi, and Mushika Run still run.
- [ ] `main` is pushed with the HTTPS `gh` credential helper from `.cursor/rules/use-gh.mdc`. No SSH push, no force push, no git config change.
- [ ] The GitHub Actions "Deploy to GitHub Pages" workflow succeeded for that commit.
- [ ] https://recursivetrail.com/three-js-experiement/ lists Fish Tank and the tank route loads.

## Test plan sketch

- `npm test` for the route list, the press-cycle function, and the giant schedule (0s none, 90s shark, 180s whale, keys ignored).
- `npm run dev`, open `/fish-tank`.
- Watch without touching: swim loop, bubbles, fish inside the glass.
- Mash letters, Space, and click. Effects rotate. Holding a key does not spawn a storm.
- Feed until a friend earns stars. Reload. Stars are gone.
- Press the mute button, then mash keys. Sound stays off until unmute.
- Open `/`, `/cat-world`, `/dahi-handi`, `/mushika-run` and confirm those routes still load.
- After push, `gh run list` / `gh run watch` until the Pages workflow is green, then open the live Fish Tank URL.

## Handoff

Ready for **p-pm**. Requirements path: `docs/superpowers/specs/2026-12-12-fish-tank-requirements.md`.

p-dev implements this doc. Repo reads, asset conversion, scene code, and `npm test` should go through `agy --print` (Gemini 4 Hydrogen, low or medium effort) so this chat stays short. p-dev still has to follow this spec, `threejs-frame-conventions` for camera and fish facing, and the repo’s CC0 attribution pattern.

p-qa checks the acceptance list above, including the manual tank pass. This slice is not done on a code claim alone. After PASS, p-helper writes a short maintenance note: where the scene lives, which packs it uses, and how to add a fish.
