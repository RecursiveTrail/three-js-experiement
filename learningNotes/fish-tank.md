# Fish Tank

The school stays in the water because travel is code, not the swim clip. Each frame adds velocity, then `stepCruise` flips any axis that crossed `DEFAULT_WATER_BOUNDS` and clamps the point. Those bounds sit inside the glass box, so a feed dart or a visit to the front cannot put a fish outside the tank. The Quaternius clip only wiggles the skeleton. Its armature position track does not walk the root, and the group position is the clamped sim, not the clip.

The camera stays outside the glass. This is a tank you watch, not a swim. `MeshPhysicalMaterial` transmission on the glass and the water is meant to be seen from the dry side. A local `RoomEnvironment` fed through `PMREMGenerator` is what makes that transmission read as glass. There is no underwater camera and no first-person loop.

The fish files face +Z (the Face bone sits ahead of the Tail bone on the bind pose). An inner group turns that front onto the parent's local −Z with `setFromUnitVectors`. The outer group's `rotation.y` is `yawToFace` of the travel direction, so one heading drives the body. A visitor who pauses at the glass uses `yawToFace(0, 1)` and looks toward the camera, which sits on +Z.
