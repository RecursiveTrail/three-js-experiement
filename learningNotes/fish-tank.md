# Fish Tank

The school stays in the water because travel is code, not the swim clip. Each frame adds velocity, then `stepCruise` flips any axis that crossed `DEFAULT_WATER_BOUNDS` and clamps the point. Those bounds sit inside the glass box, so a feed dart or a visit to the front cannot put a fish outside the tank. The Quaternius clip only wiggles the skeleton. Its armature position track does not walk the root, and the group position is the clamped sim, not the clip.

The camera stays outside the glass. This is a tank you watch, not a swim. `MeshPhysicalMaterial` transmission on the glass and the water is meant to be seen from the dry side. A local `RoomEnvironment` fed through `PMREMGenerator` is what makes that transmission read as glass. There is no underwater camera and no first-person loop.

The fish files face +Z (the Face bone sits ahead of the Tail bone on the bind pose; the whale uses Head ahead of Tail the same way). An inner group turns that front onto the parent's local −Z with `setFromUnitVectors`. The outer group's `rotation.y` is `yawToFace` of the travel direction, so one heading drives the body. A visitor who pauses at the glass uses `yawToFace(0, 1)` and looks toward the camera, which sits on +Z.

The camera eases through three poses outside the glass: front (on +z, looking −z), then about 40 degrees around at the same height, then in front tilted down about 25 degrees. Each pose cover-fits the glass the way the front view does, including a phone held sideways, and camera up stays +y. It holds about 12 seconds and eases about 2.5 seconds. Look, beside Mute, jumps one view and starts that hold again. Keys still only cycle the tank effects.

The photo sea bream is `madai.glb` from Fish Kit. Its positions are longest on X: the dense head is at +X and the thin tail at −X, so the mount turns +X onto the parent's −Z. Travel yaw is only the outer group's `yawToFace`. A child group sways the body because the file has no clips. It is scaled to the small fish, cruises inside the water, keeps the photo texture, and is not a friend.

Shark and whale are not in that school. `giantAt` takes elapsed milliseconds only, so a key cannot spawn them. The first pass is a shark at 90 seconds, then a whale at 180 seconds, one at a time, swimming +X along the back (z = −0.22) and leaving past the side glass. Their group position is that path, not the clip.
